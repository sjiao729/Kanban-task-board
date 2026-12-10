import TaskCard from './TaskCard';

function Column({ column, tasks, members, onMoveTask, onChangeAssignees })
{
    const handleDragOver = (e) =>
    {
        e.preventDefault();
    };

    const handleDrop = (e) =>
    {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('text/plain');
        if (taskId)
        {
            onMoveTask(taskId, column.id);
        }
    };

    return (
        <div className="column" onDragOver={handleDragOver} onDrop={handleDrop}>
            <h2>
                {column.title} ({tasks.length})
            </h2>
            {tasks.map((task) => (
                <TaskCard
                    key={task.id}
                    task={task}
                    members={members}
                    onChangeAssignees={onChangeAssignees}
                />
            ))}
        </div>
    );
}

export default Column;