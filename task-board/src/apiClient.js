import { supabase } from './supabaseClient';

export async function request(path, options = {})
{
    const {
        data: { session },
    } = await supabase.auth.getSession();
    if (!session)
    {
        throw new Error('Not signed in');
    }

    const response = await fetch(path, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${session.access_token}`,
        },
    });

    if (response.status === 204)
    {
        return null;
    }

    const body = await response.json().catch(() => null);
    if (!response.ok)
    {
        throw new Error(body?.error ?? `Request failed (${response.status})`);
    }
    return body;
}