export class HttpError extends Error
{
    constructor(status, message)
    {
        super(message);
        this.status = status;
    }
}

export function json(data, status = 200)
{
    return Response.json(data, { status });
}

export function noContent()
{
    return new Response(null, { status: 204 });
}

export async function readJson(request)
{
    try
    {
        return await request.json();
    }
    catch
    {
        throw new HttpError(400, 'Request body must be valid JSON');
    }
}

function describeError(err)
{
    if (err instanceof HttpError)
    {
        return [err.status, err.message];
    }

    const code = err?.code ?? '';
    const message = err?.message ?? '';

    if (code.startsWith('PGRST30') || /jwt/i.test(message))
    {
        return [401, 'Invalid or expired session'];
    }
    if (code === '42501')
    {
        return [403, 'Not allowed'];
    }
    if (code === 'PGRST116')
    {
        return [404, 'Not found'];
    }
    if (['22P02', '22007', '22008', '23502', '23503', '23514'].includes(code))
    {
        return [400, message];
    }

    console.error('Unexpected error:', err);
    return [500, 'Internal server error'];
}

export function toErrorResponse(err)
{
    const [status, message] = describeError(err);
    return json({ error: message }, status);
}