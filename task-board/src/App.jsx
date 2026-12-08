import { useState } from 'react';
import Board from './components/Board';
import NewTaskForm from './components/NewTaskForm';

function App()
{
  const [tasks, setTasks] = useState([]);

  // Create task with random ID and To Do status
  const addTask = (title) =>
  {
    const newTask =
    {
      id: crypto.randomUUID(),
      title,
      status: 'todo',
    };

      setTasks( (prev) => [...prev, newTask] );

  };

  // Moves task with given ID to corresponding status
  const moveTask = (taskId, newStatus) =>
  {
    setTasks( (prev) => 
      prev.map( (task) =>
        task.id === taskId? {...task, status: newStatus} : task )
   );
  };

  return (
    <div>
      <h1>Task Board</h1>
      <NewTaskForm onAddTask={addTask} />
      <Board tasks={tasks} onMoveTask={moveTask} />
    </div>
  );
}

export default App;