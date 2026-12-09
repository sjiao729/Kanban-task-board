function TaskCard({ task }) {
  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', task.id);
  };

  return (
    <div className="task-card" draggable onDragStart={handleDragStart}>
      <div>{task.title}</div>
      {task.description && <div>{task.description}</div>}
      <div>Priority: {task.priority}</div>
      {task.due_date && <div>Due: {task.due_date}</div>}
    </div>
  );
}

export default TaskCard;