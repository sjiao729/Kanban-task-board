import { PRIORITIES } from '../constants';

function FilterBar({
    filters,
    members,
    hasActiveFilters,
    refreshing,
    matchCount,
    onChange,
    onClear,
})
{
    let status = '';
    if (refreshing)
    {
        status = 'Updating...';
    }
    else if (hasActiveFilters)
    {
        status = `${matchCount} matching ${matchCount === 1 ? 'task' : 'tasks'}`;
    }

    return (
        <div role="search">
            <label>
                Search{' '}
                <input
                    type="search"
                    value={filters.search}
                    onChange={(e) => onChange({ search: e.target.value })}
                    placeholder="Search by title"
                    maxLength={100}
                />
            </label>{' '}
            <label>
                Priority{' '}
                <select
                    value={filters.priority}
                    onChange={(e) => onChange({ priority: e.target.value })}
                >
                    <option value="">All priorities</option>
                    {PRIORITIES.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.label}
                        </option>
                    ))}
                </select>
            </label>{' '}
            <label>
                Assignee{' '}
                <select
                    value={filters.assignee}
                    onChange={(e) => onChange({ assignee: e.target.value })}
                >
                    <option value="">Anyone</option>
                    <option value="unassigned">Unassigned</option>
                    {members.map((member) => (
                        <option key={member.id} value={member.id}>
                            {member.name}
                        </option>
                    ))}
                </select>
            </label>{' '}
            {hasActiveFilters && (
                <button type="button" onClick={onClear}>
                    Clear filters
                </button>
            )}{' '}
            <span aria-live="polite">{status}</span>
        </div>
    );
}

export default FilterBar;