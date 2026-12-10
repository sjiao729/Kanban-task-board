import { request } from './apiClient';

export function fetchMembers()
{
    return request('/api/team-members');
}

export function createMember({ name, color })
{
    return request('/api/team-members', {
        method: 'POST',
        body: JSON.stringify({ name, color }),
    });
}

export function deleteMember(id)
{
    return request(`/api/team-members/${id}`, { method: 'DELETE' });
}