import { supabase } from './supabaseClient';

let sessionPromise = null;

export function ensureGuestSession()
{
    if( !sessionPromise )
    {
        sessionPromise = ( async () =>
        {
            const {
                data: {session},
                error: sessionError,
            } = await supabase.auth.getSession();

            if( sessionError ) throw sessionError;
            if( session ) return session.user;

            const { data, error: signInError } = 
                await supabase.auth.signInAnonymously();

            if( signInError ) throw signInError;
            return data.user;
        })();

        sessionPromise.catch( () =>
        {
            sessionPromise = null;
        });
    }

    return sessionPromise;
}