import {
    listTasks,
    createTask,
    updateTask,
    setTaskAssignees,
} from '../lib/tasksRoutes.js';
import {
    listMembers,
    createMember,
    deleteMember,
} from '../lib/membersRoutes.js';
import { HttpError, toErrorResponse } from '../lib/http.js';

const ROUTES = [
    { method: 'GET', pattern: /^\/api\/tasks\/?$/, handler: listTasks },
    { method: 'POST', pattern: /^\/api\/tasks\/?$/, handler: createTask },
    {
        method: 'PATCH',
        pattern: /^\/api\/tasks\/([^/]+)\/?$/,
        handler: updateTask,
    },
    {
        method: 'PUT',
        pattern: /^\/api\/tasks\/([^/]+)\/assignees\/?$/,
        handler: setTaskAssignees,
    },
    {
        method: 'GET',
        pattern: /^\/api\/team-members\/?$/,
        handler: listMembers,
    },
    {
        method: 'POST',
        pattern: /^\/api\/team-members\/?$/,
        handler: createMember,
    },
    {
        method: 'DELETE',
        pattern: /^\/api\/team-members\/([^/]+)\/?$/,
        handler: deleteMember,
    },
];

export default {
    async fetch(request)
    {
        try
        {
            const { pathname } = new URL(request.url);

            const pathMatches = ROUTES.filter((r) => r.pattern.test(pathname));
            if (pathMatches.length === 0)
            {
                throw new HttpError(404, 'Not found');
            }

            const route = pathMatches.find((r) => r.method === request.method);
            if (!route)
            {
                throw new HttpError(405, 'Method not allowed');
            }

            const params = pathname.match(route.pattern).slice(1);
            return await route.handler(request, ...params);
        }
        catch (err)
        {
            return toErrorResponse(err);
        }
    },
};