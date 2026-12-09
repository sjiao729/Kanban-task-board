import { supabase } from './supabaseClient';

async function request(path, options = {}) 
{
    const {
        data: { session },
    } = await supabase.auth.getSession();
    if (!session) throw new Error('Not signed in');

    const response = await fetch(path, {
        ...options,
        headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
        },
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) 
    {
        throw new Error(body?.error ?? `Request failed (${response.status})`);
    }
    return body;
}

export function fetchTasks() 
{
    return request('/api/tasks');
}

export function createTask({ title, description, priority, dueDate }) 
{
    return request('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
        title,
        description: description || null,
        priority,
        due_date: dueDate || null,
        }),
    });
}

export function updateTaskStatus(id, status) 
{
    return request(`/api/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });
}