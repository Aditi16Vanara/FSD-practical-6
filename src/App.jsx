import React, { useState, useEffect } from 'react';
import './Todo.css';

function TodoItem({ task, onToggle, onDelete, onEdit }) {
  return (
    <div className={`todo-item ${task.completed ? 'done' : ''}`}>
      <div className="todo-text" onClick={() => onToggle(task.id)}>
        {task.text}
      </div>
      <div className="todo-actions">
        <button className="btn small" onClick={() => onEdit(task.id)}>✎</button>
        <button className="btn small danger" onClick={() => onDelete(task.id)}>🗑</button>
      </div>
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem('todo_tasks');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem('todo_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    if (editingId) {
      setTasks(prev => prev.map(t => t.id === editingId ? { ...t, text } : t));
      setEditingId(null);
    } else {
      setTasks(prev => [{ id: Date.now(), text, completed: false }, ...prev]);
    }
    setInput('');
  };

  const handleDelete = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleToggle = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleEdit = (id) => {
    const t = tasks.find(x => x.id === id);
    if (!t) return;
    setInput(t.text);
    setEditingId(id);
    // focus input after state change:
    setTimeout(() => {
      const el = document.getElementById('task-input');
      if (el) el.focus();
    }, 0);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter') addTask();
    if (e.key === 'Escape') {
      setInput('');
      setEditingId(null);
    }
  };

  const clearAll = () => {
    if (tasks.length === 0) return;
    if (confirm('Delete all tasks?')) setTasks([]);
  };

  return (
    <div className="todo-app-root">
      <div className="todo-card">
        <h1 className="title">Get Things Done !</h1>

        <div className="input-row">
          <input
            id="task-input"
            placeholder="What is the task today?"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
          />
          <button className="btn add" onClick={addTask}>
            {editingId ? 'Update' : 'Add Task'}
          </button>
        </div>

        <div className="tasks-list">
          {tasks.length === 0 ? (
            <div className="empty">No tasks yet — add one ✨</div>
          ) : (
            tasks.map(task => (
              <TodoItem
                key={task.id}
                task={task}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onEdit={handleEdit}
              />
            ))
          )}
        </div>

        <div className="card-footer">
          <div>{tasks.length} task{tasks.length !== 1 ? 's' : ''}</div>
          <div>
            <button className="btn small" onClick={() => {
              // sort by newest first
              setTasks(prev => [...prev].sort((a,b) => b.id - a.id));
            }}>Sort</button>
            <button className="btn small danger" onClick={clearAll}>Clear All</button>
          </div>
        </div>
      </div>
    </div>
  );
}
