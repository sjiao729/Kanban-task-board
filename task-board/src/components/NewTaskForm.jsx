import { useState } from 'react';

function NewTaskForm( {onAddTask} )
{
    const [title, setTitle] = useState('');

    const handleSubmit = (e) =>
    {
        e.preventDefault();
        const trimmed = title.trim();
        if ( !trimmed ) return;
        onAddTask( trimmed );
        setTitle('');
    };
    

    return (
        <form onSubmit={handleSubmit}>
            <input
                type="text"
                value={title}
                onChange={ (e) => setTitle(e.target.value) }
                placeholder="New task title"
            />
            <button type="submit">Add Task</button>
        </form>
    );
}

export default NewTaskForm;