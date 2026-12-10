import { getUserClient } from './supabase.js';
import { HttpError, json, noContent, readJson } from './http.js';
import { isUuid } from './validation.js';

const MEMBER_COLORS = ['sage', 'clay', 'sand', 'slate', 'rose', 'sky'];

function parseMemberFields(body)
{
    if (!body || typeof body !== 'object' || Array.isArray(body))
    {
        throw new HttpError(400, 'Request body must be a JSON object');
    }

    if (typeof body.name !== 'string' || !body.name.trim())
    {
        throw new HttpError(400, 'name is required');
    }
    const name = body.name.trim();
    if (name.length > 50)
    {
        throw new HttpError(400, 'name must be 50 characters or fewer');
    }

    const color = body.color ?? null;
    if (color !== null && !MEMBER_COLORS.includes(color))
    {
        throw new HttpError(
            400,
            `color must be one of: ${MEMBER_COLORS.join(', ')}`
        );
    }

    return { name, color };
}

export async function listMembers(request)
{
    const supabase = getUserClient(request);
    const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('created_at', { ascending: true });
    if (error)
    {
        throw error;
    }
    return json(data);
}

export async function createMember(request)
{
    const supabase = getUserClient(request);
    const fields = parseMemberFields(await readJson(request));
    const { data, error } = await supabase
        .from('team_members')
        .insert(fields)
        .select()
        .single();
    if (error)
    {
        throw error;
    }
    return json(data, 201);
}

export async function deleteMember(request, id)
{
    const supabase = getUserClient(request);
    if (!isUuid(id))
    {
        throw new HttpError(400, 'Invalid member id');
    }
    const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', id)
        .select()
        .single();
    if (error)
    {
        throw error;
    }
    return noContent();
}