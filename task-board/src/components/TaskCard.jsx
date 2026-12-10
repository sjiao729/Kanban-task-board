function TaskCard({ task, members, onChangeAssignees })
{
    const handleDragStart = (e) =>
    {
        e.dataTransfer.setData('text/plain', task.id);
    };

    const assignees = members.filter((m) => task.assignee_ids.includes(m.id));

    const toggleAssignee = (memberId) =>
    {
        const next = task.assignee_ids.includes(memberId)
            ? task.assignee_ids.filter((id) => id !== memberId)
            : [...task.assignee_ids, memberId];
        onChangeAssignees(task.id, next);
    };

    return (
        <div className="task-card" draggable onDragStart={handleDragStart}>
            <div>{task.title}</div>
            {task.description && <div>{task.description}</div>}
            <div>Priority: {task.priority}</div>
            {task.due_date && <div>Due: {task.due_date}</div>}
            <div>
                Assigned:{' '}
                {assignees.length > 0
                    ? assignees.map((m) => m.name).join(', ')
                    : 'Unassigned'}
            </div>
            {members.length > 0 && (
                <details>
                    <summary>Assign</summary>
                    {members.map((member) => (
                        <label key={member.id}>
                            <input
                                type="checkbox"
                                checked={task.assignee_ids.includes(member.id)}
                                onChange={() => toggleAssignee(member.id)}
                            />{' '}
                            {member.name}{' '}
                        </label>
                    ))}
                </details>
            )}
        </div>
    );
}

export default TaskCard;