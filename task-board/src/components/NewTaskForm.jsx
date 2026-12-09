import { useState } from 'react';
import { PRIORITIES } from '../constants';

function NewTaskForm({ onAddTask }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('normal');
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    setSubmitting(true);
    const success = await onAddTask({
      title: trimmedTitle,
      description: description.trim(),
      priority,
      dueDate,
    });
    setSubmitting(false);

    if (success) {
      setTitle('');
      setDescription('');
      setPriority('normal');
      setDueDate('');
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
      <button type="submit" disabled={submitting}>
        {submitting ? 'Adding...' : 'Add Task'}
      </button>
    </form>
  );
}

export default NewTaskForm;