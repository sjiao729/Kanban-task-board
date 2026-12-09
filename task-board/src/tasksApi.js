import { supabase } from './supabaseClient';

export async function fetchTasks()
{
    const { data, error } = await supabase
        .from( 'tasks' )
        .select( '*' )
        .order( 'create_at', { ascending: true } );
    if (error) throw error;
    return data;
}

export async function createTask({ title, description, priority, dueDate })
{
    const { data, error } = await supabase
    .from('tasks')
    .insert({
      title,
      description: description || null,
      priority,
      due_date: dueDate || null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateTaskStatus( id, status )
{
    const { data, error } = await supabase
        .from( 'tasks' )
        .update({status})
        .eq( 'id', id )
        .select()
        .single();
    if (error) throw error;
    return data;
}