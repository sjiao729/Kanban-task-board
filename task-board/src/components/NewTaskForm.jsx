import { useState } from 'react';
import { PRIORITIES } from '../constants';

function NewTaskForm({ members, onAddTask })
{
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState('normal');
    const [dueDate, setDueDate] = useState('');
    const [assigneeIds, setAssigneeIds] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const toggleAssignee = (memberId) =>
    {
        setAssigneeIds((prev) =>
            prev.includes(memberId)
                ? prev.filter((id) => id !== memberId)
                : [...prev, memberId]
        );
    };

    const handleSubmit = async (e) =>
    {
        e.preventDefault();
        const trimmedTitle = title.trim();
        if (!trimmedTitle)
        {
            return;
        }

        const validAssigneeIds = assigneeIds.filter((id) =>
            members.some((m) => m.id === id)
        );

        setSubmitting(true);
        const success = await onAddTask({
            title: trimmedTitle,
            description: description.trim(),
            priority,
            dueDate,
            assigneeIds: validAssigneeIds,
        });
        setSubmitting(false);

        if (success)
        {
            setTitle('');
            setDescription('');
            setPriority('normal');
            setDueDate('');
            setAssigneeIds([]);
        }
    };

    return (
        <form onSubmit={handleSubmit}>
            <div>
                <label>
                    Title{' '}
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="New task title"
                    />
                </label>
            </div>
            <div>
                <label>
                    Description{' '}
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Optional description"
                    />
                </label>
            </div>
            <div>
                <label>
                    Priority{' '}
                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                    >
                        {PRIORITIES.map((p) => (
                            <option key={p.id} value={p.id}>
                                {p.label}
                            </option>
                        ))}
                    </select>
                </label>
            </div>
            <div>
                <label>
                    Due date{' '}
                    <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                    />
                </label>
            </div>
            {members.length > 0 && (
                <fieldset>
                    <legend>Assign to</legend>
                    {members.map((member) => (
                        <label key={member.id}>
                            <input
                                type="checkbox"
                                checked={assigneeIds.includes(member.id)}
                                onChange={() => toggleAssignee(member.id)}
                            />{' '}
                            {member.name}{' '}
                        </label>
                    ))}
                </fieldset>
            )}
            <button type="submit" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Task'}
            </button>
        </form>
    );
}

export default NewTaskForm;