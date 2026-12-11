import { useEffect, useState } from 'react';
import Board from './components/Board';
import FilterBar from './components/FilterBar';
import NewTaskForm from './components/NewTaskForm';
import TeamPanel from './components/TeamPanel';
import { ensureGuestSession } from './guestSession';
import { useDebouncedValue } from './hooks/useDebouncedValue';
import {
    fetchTasks,
    createTask,
    updateTaskStatus,
    setTaskAssignees,
} from './tasksApi';
import { fetchMembers, createMember, deleteMember } from './membersApi';

const EMPTY_FILTERS = { search: '', priority: '', assignee: '' };

function App()
{
    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [membersReady, setMembersReady] = useState(false);
    const [tasksReady, setTasksReady] = useState(false);
    const [refreshing, setRefreshing] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);

    const debouncedSearch = useDebouncedValue(filters.search, 300);
    const hasActiveFilters =
        filters.search.trim() !== '' ||
        filters.priority !== '' ||
        filters.assignee !== '';
    const loading = !membersReady || !tasksReady;

    useEffect(() =>
    {
        let cancelled = false;

        async function loadMembers()
        {
            try
            {
                await ensureGuestSession();
                const data = await fetchMembers();
                if (!cancelled)
                {
                    setMembers(data);
                }
            }
            catch (err)
            {
                if (!cancelled)
                {
                    setError(err.message);
                }
            }
            finally
            {
                if (!cancelled)
                {
                    setMembersReady(true);
                }
            }
        }

        loadMembers();
        return () =>
        {
            cancelled = true;
        };
    }, []);

    useEffect(() =>
    {
        let cancelled = false;

        async function loadTasks()
        {
            setRefreshing(true);
            try
            {
                await ensureGuestSession();
                const data = await fetchTasks({
                    search: debouncedSearch,
                    priority: filters.priority,
                    assignee: filters.assignee,
                });
                if (!cancelled)
                {
                    setTasks(data);
                }
            }
            catch (err)
            {
                if (!cancelled)
                {
                    setError(err.message);
                }
            }
            finally
            {
                if (!cancelled)
                {
                    setRefreshing(false);
                    setTasksReady(true);
                }
            }
        }

        loadTasks();
        return () =>
        {
            cancelled = true;
        };
    }, [debouncedSearch, filters.priority, filters.assignee, refreshKey]);

    const updateFilters = (changes) =>
    {
        setFilters((prev) => ({ ...prev, ...changes }));
    };

    const clearFilters = () =>
    {
        setFilters(EMPTY_FILTERS);
    };

    const refreshTasks = () =>
    {
        setRefreshKey((key) => key + 1);
    };

    const addTask = async (fields) =>
    {
        setError(null);
        try
        {
            const created = await createTask(fields);
            if (hasActiveFilters)
            {
                refreshTasks();
            }
            else
            {
                setTasks((prev) => [...prev, created]);
            }
            return true;
        }
        catch (err)
        {
            setError(`Could not add task: ${err.message}`);
            return false;
        }
    };

    const moveTask = async (taskId, newStatus) =>
    {
        const task = tasks.find((t) => t.id === taskId);
        if (!task || task.status === newStatus)
        {
            return;
        }

        const previousStatus = task.status;
        setError(null);

        setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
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

    const changeAssignees = async (taskId, memberIds) =>
    {
        const task = tasks.find((t) => t.id === taskId);
        if (!task)
        {
            return;
        }

        const previousIds = task.assignee_ids;
        setError(null);

        setTasks((prev) =>
            prev.map((t) =>
                t.id === taskId ? { ...t, assignee_ids: memberIds } : t
            )
        );

        try
        {
            await setTaskAssignees(taskId, memberIds);
            if (filters.assignee)
            {
                refreshTasks();
            }
        }
        catch (err)
        {
            setTasks((prev) =>
                prev.map((t) =>
                    t.id === taskId ? { ...t, assignee_ids: previousIds } : t
                )
            );
            setError(`Could not update assignees: ${err.message}`);
        }
    };

    const addMember = async (fields) =>
    {
        setError(null);
        try
        {
            const created = await createMember(fields);
            setMembers((prev) => [...prev, created]);
            return true;
        }
        catch (err)
        {
            setError(`Could not add team member: ${err.message}`);
            return false;
        }
    };

    const removeMember = async (memberId) =>
    {
        setError(null);
        try
        {
            await deleteMember(memberId);
            setMembers((prev) => prev.filter((m) => m.id !== memberId));
            setTasks((prev) =>
                prev.map((t) => ({
                    ...t,
                    assignee_ids: t.assignee_ids.filter((id) => id !== memberId),
                }))
            );
            if (filters.assignee === memberId)
            {
                updateFilters({ assignee: '' });
            }
        }
        catch (err)
        {
            setError(`Could not remove team member: ${err.message}`);
        }
    };

    return (
        <div>
            <h1>Task Board</h1>
            {error && <p role="alert">Error: {error}</p>}
            <TeamPanel
                members={members}
                onAddMember={addMember}
                onRemoveMember={removeMember}
            />
            <NewTaskForm members={members} onAddTask={addTask} />
            <FilterBar
                filters={filters}
                members={members}
                hasActiveFilters={hasActiveFilters}
                refreshing={refreshing}
                matchCount={tasks.length}
                onChange={updateFilters}
                onClear={clearFilters}
            />
            {loading ? (
                <p>Loading your board...</p>
            ) : (
                <>
                    {hasActiveFilters && !refreshing && tasks.length === 0 && (
                        <p>No tasks match your filters.</p>
                    )}
                    <Board
                        tasks={tasks}
                        members={members}
                        onMoveTask={moveTask}
                        onChangeAssignees={changeAssignees}
                    />
                </>
            )}
        </div>
    );
}

export default App;