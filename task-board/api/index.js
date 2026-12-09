import { listTasks, createTask, updateTask } from '../lib/tasksRoutes.js';
import { HttpError, toErrorResponse } from '../lib/http.js';

const TASK_ID_PATH = /^\/api\/tasks\/([^/]+)\/?$/;

export default 
{
    async fetch(request) 
    {
        try 
        {
            const { pathname } = new URL(request.url);

            if (pathname.replace(/\/$/, '') === '/api/tasks') 
            {
                if (request.method === 'GET') return await listTasks(request);
                if (request.method === 'POST') return await createTask(request);
                throw new HttpError(405, 'Method not allowed');
            }

            const match = pathname.match(TASK_ID_PATH);
            if (match) 
            {
                if (request.method === 'PATCH') 
                {
                    return await updateTask(request, match[1]);
                }

                throw new HttpError(405, 'Method not allowed');
            }

            throw new HttpError(404, 'Not found');
        } 
        catch (err) 
        {
            return toErrorResponse(err);
        }
    },
};