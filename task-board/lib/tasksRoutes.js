import { getUserClient } from './supabase.js';
import { HttpError, json, readJson } from './http.js';
import { isUuid } from './validation.js';

const STATUSES = ['todo', 'in_progress', 'in_review', 'done'];
const PRIORITIES = ['low', 'normal', 'high'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TASK_SELECT = '*, task_assignees(member_id)';
const MAX_SEARCH_LENGTH = 100;

function parseTaskFilters(searchParams)
{
    const filters = {};

    const search = (searchParams.get('search') ?? '').trim();
    if (search)
    {
        if (search.length > MAX_SEARCH_LENGTH)
        {
            throw new HttpError(
                400,
                `search must be ${MAX_SEARCH_LENGTH} characters or fewer`
            );
        }
        filters.search = search;
    }

    const priority = searchParams.get('priority');
    if (priority)
    {
        if (!PRIORITIES.includes(priority))
        {
            throw new HttpError(
                400,
                `priority must be one of: ${PRIORITIES.join(', ')}`
            );
        }
        filters.priority = priority;
    }

    const assignee = searchParams.get('assignee');
    if (assignee)
    {
        if (assignee !== 'unassigned' && !isUuid(assignee))
        {
            throw new HttpError(
                400,
                'assignee must be a member id or "unassigned"'
            );
        }
        filters.assignee = assignee;
    }

    return filters;
}

function escapeLike(text)
{
    return text.replace(/[\\%_]/g, '\\$&');
}

async function findAssignedTaskIds(supabase, memberId)
{
    let query = supabase.from('task_assignees').select('task_id');
    if (memberId)
    {
        query = query.eq('member_id', memberId);
    }
    const { data, error } = await query;
    if (error)
    {
        throw error;
    }
    return [...new Set(data.map((row) => row.task_id))];
}

function shapeTask(row)
{
    const { task_assignees: assignments, ...task } = row;
    return {
        ...task,
        assignee_ids: (assignments ?? []).map((a) => a.member_id),
    };
}

function requireObject(body)
{
    if (!body || typeof body !== 'object' || Array.isArray(body))
    {
        throw new HttpError(400, 'Request body must be a JSON object');
    }
}

function parseMemberIds(value)
{
    if (!Array.isArray(value) || value.length > 50)
    {
        throw new HttpError(
            400,
            'member_ids must be an array of at most 50 ids'
        );
    }
    if (!value.every(isUuid))
    {
        throw new HttpError(400, 'member_ids must contain valid ids');
    }
    return [...new Set(value)];
}

function parseTaskFields(body, { partial })
{
    requireObject(body);

    const fields = {};

    if ('title' in body || !partial)
    {
        if (typeof body.title !== 'string' || !body.title.trim())
        {
            throw new HttpError(400, 'title is required');
        }
        fields.title = body.title.trim();
    }

    if ('description' in body)
    {
        if (body.description !== null && typeof body.description !== 'string')
        {
            throw new HttpError(400, 'description must be a string or null');
        }
        fields.description = body.description?.trim() || null;
    }

    if ('status' in body)
    {
        if (!STATUSES.includes(body.status))
        {
            throw new HttpError(
                400,
                `status must be one of: ${STATUSES.join(', ')}`
            );
        }
        fields.status = body.status;
    }

    if ('priority' in body)
    {
        if (!PRIORITIES.includes(body.priority))
        {
            throw new HttpError(
                400,
                `priority must be one of: ${PRIORITIES.join(', ')}`
            );
        }
        fields.priority = body.priority;
    }

    if ('due_date' in body)
    {
        const valid =
            body.due_date === null ||
            (typeof body.due_date === 'string' && DATE_RE.test(body.due_date));
        if (!valid)
        {
            throw new HttpError(400, 'due_date must be YYYY-MM-DD or null');
        }
        fields.due_date = body.due_date;
    }

    if (partial && Object.keys(fields).length === 0)
    {
        throw new HttpError(400, 'No updatable fields provided');
    }

    return fields;
}

export async function listTasks(request)
{
    const supabase = getUserClient(request);
    const filters = parseTaskFilters(new URL(request.url).searchParams);

    let query = supabase
        .from('tasks')
        .select(TASK_SELECT)
        .order('created_at', { ascending: true });

    if (filters.search)
    {
        query = query.ilike('title', `%${escapeLike(filters.search)}%`);
    }

    if (filters.priority)
    {
        query = query.eq('priority', filters.priority);
    }

    if (filters.assignee === 'unassigned')
    {
        const assignedIds = await findAssignedTaskIds(supabase);
        if (assignedIds.length > 0)
        {
            query = query.not('id', 'in', `(${assignedIds.join(',')})`);
        }
    }
    else if (filters.assignee)
    {
        const taskIds = await findAssignedTaskIds(supabase, filters.assignee);
        if (taskIds.length === 0)
        {
            return json([]);
        }
        query = query.in('id', taskIds);
    }

    const { data, error } = await query;
    if (error)
    {
        throw error;
    }
    return json(data.map(shapeTask));
}

export async function createTask(request)
{
    const supabase = getUserClient(request);
    const body = await readJson(request);
    const fields = parseTaskFields(body, { partial: false });
    const assigneeIds = parseMemberIds(body.assignee_ids ?? []);

    const { data: created, error } = await supabase
        .from('tasks')
        .insert(fields)
        .select()
        .single();
    if (error)
    {
        throw error;
    }

    if (assigneeIds.length > 0)
    {
        const rows = assigneeIds.map((memberId) => ({
            task_id: created.id,
            member_id: memberId,
        }));
        const { error: assignError } = await supabase
            .from('task_assignees')
            .insert(rows);
        if (assignError)
        {
            await supabase.from('tasks').delete().eq('id', created.id);
            throw assignError;
        }
    }

    return json({ ...created, assignee_ids: assigneeIds }, 201);
}

export async function updateTask(request, id)
{
    const supabase = getUserClient(request);
    if (!isUuid(id))
    {
        throw new HttpError(400, 'Invalid task id');
    }
    const fields = parseTaskFields(await readJson(request), { partial: true });
    const { data, error } = await supabase
        .from('tasks')
        .update(fields)
        .eq('id', id)
        .select(TASK_SELECT)
        .single();
    if (error)
    {
        throw error;
    }
    return json(shapeTask(data));
}

export async function setTaskAssignees(request, taskId)
{
    const supabase = getUserClient(request);
    if (!isUuid(taskId))
    {
        throw new HttpError(400, 'Invalid task id');
    }
    const body = await readJson(request);
    requireObject(body);
    const requested = parseMemberIds(body.member_ids);

    const { error: taskError } = await supabase
        .from('tasks')
        .select('id')
        .eq('id', taskId)
        .single();
    if (taskError)
    {
        throw taskError;
    }

    const { data: current, error: currentError } = await supabase
        .from('task_assignees')
        .select('member_id')
        .eq('task_id', taskId);
    if (currentError)
    {
        throw currentError;
    }

    const currentIds = current.map((row) => row.member_id);
    const toAdd = requested.filter((id) => !currentIds.includes(id));
    const toRemove = currentIds.filter((id) => !requested.includes(id));

    if (toAdd.length > 0)
    {
        const rows = toAdd.map((memberId) => ({
            task_id: taskId,
            member_id: memberId,
        }));
        const { error } = await supabase.from('task_assignees').insert(rows);
        if (error)
        {
            throw error;
        }
    }

    if (toRemove.length > 0)
    {
        const { error } = await supabase
            .from('task_assignees')
            .delete()
            .eq('task_id', taskId)
            .in('member_id', toRemove);
        if (error)
        {
            throw error;
        }
    }

    return json({ assignee_ids: requested });
}