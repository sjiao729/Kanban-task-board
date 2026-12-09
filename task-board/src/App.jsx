import { useEffect, useState } from 'react';
import Board from './components/Board';
import NewTaskForm from './components/NewTaskForm';

import { ensureGuestSession } from './guestSession';
import { fetchTasks, createTask, updateTaskStatus } from './tasksApi';

function App()
{
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState( null );

  useEffect( () =>
  {
    let cancelled = false;

    async function load()
    {
      try
      {
        await ensureGuestSession();
        const data = await fetchTasks();
        if( !cancelled ) setTasks( data );
      }
      catch (err)
      {
        if( !cancelled ) setError( err.message );
      }
      finally
      {
        if( !cancelled ) setLoading( false );
      }
    }

    load();
    return() =>
    {
      cancelled = true;
    };
  }, []);

  // Create task with random ID and To Do status
  const addTask = async (fields) =>
  {
    setError(null);
  try {
    const created = await createTask(fields);
    setTasks((prev) => [...prev, created]);
    return true;
  } catch (err) {
    setError(`Could not add task: ${err.message}`);
    return false;
  }

  };

  // Moves task with given ID to corresponding status
  const moveTask = async (taskId, newStatus) => 
  {
    const task = tasks.find((t) => t.id === taskId);
    if( !task || task.status === newStatus ) return;

    const previousStatus = task.status;
    setError(null);

    setTasks((prev) =>
      prev.map((t) => ( t.id === taskId ? { ...t, status: newStatus } : t ))
    );

    try 
    {
      await updateTaskStatus(taskId, newStatus);
    } 
    catch (err) 
    {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, status: previousStatus } : t
        )
      );

      setError(`Could not move task: ${err.message}`);
    }
  };

  return (
    <div>
      <h1>Task Board</h1>
      {error && <p role="alert">Error: {error}</p>}
      <NewTaskForm onAddTask={addTask} />
      {loading ? (
        <p>Loading task board...</p>
      ) : (
        <Board tasks={tasks} onMoveTask={moveTask} />
      )}
    </div>
  );
}

export default App;