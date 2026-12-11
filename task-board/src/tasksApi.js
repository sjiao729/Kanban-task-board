import { request } from './apiClient';

export function fetchTasks({ search = '', priority = '', assignee = '' } = {})
{
    const params = new URLSearchParams();
    if (search.trim())
    {
        params.set('search', search.trim());
    }
    if (priority)
    {
        params.set('priority', priority);
    }
    if (assignee)
    {
        params.set('assignee', assignee);
    }

    const query = params.toString();
    return request(query ? `/api/tasks?${query}` : '/api/tasks');
}

export function createTask({
    title,
    description,
    priority,
    dueDate,
    assigneeIds,
})
{
    return request('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
            title,
            description: description || null,
            priority,
            due_date: dueDate || null,
            assignee_ids: assigneeIds,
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

export function setTaskAssignees(id, memberIds)
{
    return request(`/api/tasks/${id}/assignees`, {
        method: 'PUT',
        body: JSON.stringify({ member_ids: memberIds }),
    });
}