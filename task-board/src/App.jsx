import { useEffect, useState } from 'react';
import Board from './components/Board';
import NewTaskForm from './components/NewTaskForm';
import TeamPanel from './components/TeamPanel';
import { ensureGuestSession } from './guestSession';
import {
    fetchTasks,
    createTask,
    updateTaskStatus,
    setTaskAssignees,
} from './tasksApi';
import { fetchMembers, createMember, deleteMember } from './membersApi';

function App()
{
    const [tasks, setTasks] = useState([]);
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() =>
    {
        let cancelled = false;

        async function load()
        {
            try
            {
                await ensureGuestSession();
                const [taskData, memberData] = await Promise.all([
                    fetchTasks(),
                    fetchMembers(),
                ]);
                if (!cancelled)
                {
                    setTasks(taskData);
                    setMembers(memberData);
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
                    setLoading(false);
                }
            }
        }

        load();
        return () =>
        {
            cancelled = true;
        };
    }, []);

    const addTask = async (fields) =>
    {
        setError(null);
        try
        {
            const created = await createTask(fields);
            setTasks((prev) => [...prev, created]);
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
            {loading ? (
                <p>Loading your board...</p>
            ) : (
                <Board
                    tasks={tasks}
                    members={members}
                    onMoveTask={moveTask}
                    onChangeAssignees={changeAssignees}
                />
            )}
        </div>
    );
}

export default App;