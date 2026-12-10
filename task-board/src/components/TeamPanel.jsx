import { useState } from 'react';
import { MEMBER_COLORS } from '../constants';

function TeamPanel({ members, onAddMember, onRemoveMember })
{
    const [name, setName] = useState('');
    const [color, setColor] = useState(MEMBER_COLORS[0].id);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) =>
    {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed)
        {
            return;
        }

        setSubmitting(true);
        const success = await onAddMember({ name: trimmed, color });
        setSubmitting(false);

        if (success)
        {
            setName('');
        }
    };

    const handleRemove = (member) =>
    {
        const confirmed = window.confirm(
            `Remove ${member.name} from the team? They will be unassigned from all tasks.`
        );
        if (confirmed)
        {
            onRemoveMember(member.id);
        }
    };

    return (
        <section>
            <h2>Team</h2>
            {members.length === 0 ? (
                <p>No team members yet. Add someone to start assigning tasks.</p>
            ) : (
                <ul>
                    {members.map((member) => (
                        <li key={member.id}>
                            {member.name} ({member.color ?? 'no color'}){' '}
                            <button
                                type="button"
                                onClick={() => handleRemove(member)}
                            >
                                Remove
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <form onSubmit={handleSubmit}>
                <label>
                    Name{' '}
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Team member name"
                        maxLength={50}
                    />
                </label>{' '}
                <label>
                    Color{' '}
                    <select
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                    >
                        {MEMBER_COLORS.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.label}
                            </option>
                        ))}
                    </select>
                </label>{' '}
                <button type="submit" disabled={submitting}>
                    {submitting ? 'Adding...' : 'Add member'}
                </button>
            </form>
        </section>
    );
}

export default TeamPanel;