import { existsSync } from 'node:fs';

const CANDIDATE_FILES = [
    '.env.local',
    new URL('../.env.local', import.meta.url),
];

export function loadLocalEnv()
{
    if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY)
    {
        return;
    }

    for (const file of CANDIDATE_FILES)
    {
        if (existsSync(file))
        {
            process.loadEnvFile(file);
            return;
        }
    }
}