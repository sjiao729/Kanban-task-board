import { createClient } from '@supabase/supabase-js';
import { HttpError } from './http.js';
import { loadLocalEnv } from './loadLocalEnv.js';


export function getUserClient(request) 
{
    loadLocalEnv();

    const header = request.headers.get('authorization') ?? '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) 
    {
        throw new HttpError(401, 'Missing or malformed Authorization header');
    }

    const url = process.env.SUPABASE_URL;
    const anonKey = process.env.SUPABASE_ANON_KEY;

    if (!url || !anonKey) 
    {
        throw new HttpError(500, 'Server is missing Supabase configuration');
    }

    return createClient(url, anonKey, {
        global: { headers: { Authorization: `Bearer ${token}` } },
        auth: 
        {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
        },
    });
}