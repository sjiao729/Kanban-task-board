import { getUserClient } from './supabase.js';
import { HttpError, json, readJson } from './http.js';

const STATUSES = ['todo', 'in_progress', 'in_review', 'done'];
const PRIORITIES = ['low', 'normal', 'high'];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const UUID_RE =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseTaskFields(body, { partial }) 
{
    if ( !body || typeof body !== 'object' || Array.isArray(body) ) 
    {
        throw new HttpError(400, 'Request body must be a JSON object');
    }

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
            throw new HttpError(400, `status must be one of: ${STATUSES.join(', ')}`);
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
        const valid = body.due_date === null ||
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
    const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: true });
    if (error) throw error;
    return json(data);
}

export async function createTask(request) 
{
    const supabase = getUserClient(request);
    const fields = parseTaskFields(await readJson(request), { partial: false });
    const { data, error } = await supabase
        .from('tasks')
        .insert(fields)
        .select()
        .single();
    if (error) throw error;
    return json(data, 201);
}

export async function updateTask(request, id) 
{
    const supabase = getUserClient(request);
    if (!UUID_RE.test(id)) throw new HttpError(400, 'Invalid task ID');
    const fields = parseTaskFields(await readJson(request), { partial: true });
    const { data, error } = await supabase
        .from('tasks')
        .update(fields)
        .eq('id', id)
        .select()
        .single();
    if (error) throw error;
    return json(data);
}