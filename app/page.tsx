"use client";

import { FormEvent, useEffect, useState } from "react";

type Status = "todo" | "progress" | "done";
type Priority = "Low" | "Medium" | "High";
type Task = { id: string; title: string; description: string; status: Status; priority: Priority; assignee: string; date: string };

const seedTasks: Task[] = [
  { id: "1", title: "Define dashboard layout", description: "Create a clear layout and information hierarchy for the analytics dashboard.", status: "todo", priority: "High", assignee: "RD", date: "Dec 12" },
  { id: "2", title: "Write API documentation", description: "Document endpoints, authentication, request formats, and common errors.", status: "todo", priority: "Medium", assignee: "JM", date: "Dec 14" },
  { id: "3", title: "Build authentication flow", description: "Implement sign in, sign up, password reset, and protected routes.", status: "progress", priority: "High", assignee: "AS", date: "Dec 10" },
  { id: "4", title: "Create component library", description: "Establish reusable buttons, inputs, cards, and typography styles.", status: "progress", priority: "Medium", assignee: "RD", date: "Dec 13" },
  { id: "5", title: "Set up project repository", description: "Create the repository and add linting, formatting, and build scripts.", status: "done", priority: "Low", assignee: "JM", date: "Dec 7" },
];

const columns: { id: Status; title: string }[] = [
  { id: "todo", title: "To do" },
  { id: "progress", title: "In progress" },
  { id: "done", title: "Done" },
];

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"All" | Priority>("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("kanso-tasks");
    if (saved) {
      try { setTasks(JSON.parse(saved)); } catch { setTasks(seedTasks); }
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem("kanso-tasks", JSON.stringify(tasks));
  }, [tasks, loaded]);

  function openNew(status: Status = "todo") {
    setEditing({ id: "", title: "", description: "", status, priority: "Medium", assignee: "", date: "" });
    setModalOpen(true);
  }

  function saveTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    if (!editing.title.trim()) return;

    if (editing.id) {
      setTasks((current) => current.map((task) => task.id === editing.id ? editing : task));
    } else {
      setTasks((current) => [...current, { ...editing, id: crypto.randomUUID(), assignee: editing.assignee.trim() || "ME", date: editing.date.trim() || "Today" }]);
    }
    setModalOpen(false);
  }

  function deleteTask(id: string) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  function moveTask(status: Status) {
    if (!draggingId) return;
    setTasks((current) => current.map((task) => task.id === draggingId ? { ...task, status } : task));
    setDraggingId(null);
  }

  const visibleTasks = tasks.filter((task) => {
    const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (filter === "All" || task.priority === filter);
  });

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark">K</span><strong>Kanso</strong></div>
        <nav aria-label="Main navigation">
          <button className="nav-item active"><span>▦</span> Board</button>
          <button className="nav-item"><span>◷</span> Timeline</button>
          <button className="nav-item"><span>▱</span> Files</button>
          <button className="nav-item"><span>◯</span> Reports</button>
        </nav>
        <div className="sidebar-bottom"><span className="avatar">OR</span><div><strong>Ozoeze</strong><small>Personal workspace</small></div></div>
      </aside>

      <section className="board-area">
        <header className="topbar">
          <div><p className="breadcrumb">WORKSPACE / PROJECTS</p><h1>Website redesign</h1></div>
          <button className="primary-button" onClick={() => openNew()}>＋ Add task</button>
        </header>

        <div className="toolbar">
          <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search tasks..." /></label>
          <select aria-label="Filter by priority" value={filter} onChange={(event) => setFilter(event.target.value as "All" | Priority)}>
            <option>All</option><option>High</option><option>Medium</option><option>Low</option>
          </select>
          <div className="avatars"><span>RD</span><span>JM</span><span>AS</span><button>+</button></div>
        </div>

        <div className="columns">
          {columns.map((column) => {
            const columnTasks = visibleTasks.filter((task) => task.status === column.id);
            return (
              <section className="column" key={column.id} onDragOver={(event) => event.preventDefault()} onDrop={() => moveTask(column.id)}>
                <div className="column-heading"><div><span className={`status-dot ${column.id}`} /> <h2>{column.title}</h2><span className="count">{columnTasks.length}</span></div><button onClick={() => openNew(column.id)} aria-label={`Add task to ${column.title}`}>＋</button></div>
                <div className="task-list">
                  {columnTasks.map((task) => (
                    <article className="task-card" draggable key={task.id} onDragStart={() => setDraggingId(task.id)} onDragEnd={() => setDraggingId(null)}>
                      <div className="task-top"><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><button className="more-button" onClick={() => setEditing(task)} aria-label={`Edit ${task.title}`}>•••</button></div>
                      <h3>{task.title}</h3><p>{task.description}</p>
                      <div className="task-footer"><span className="assignee">{task.assignee}</span><span className="date">◷ {task.date}</span></div>
                    </article>
                  ))}
                  {!columnTasks.length && <button className="empty-column" onClick={() => openNew(column.id)}>＋ Add a task</button>}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      {modalOpen && editing && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
          <form className="task-modal" onSubmit={saveTask}>
            <div className="modal-heading"><div><span>Task details</span><h2>{editing.id ? "Edit task" : "Create task"}</h2></div><button type="button" onClick={() => setModalOpen(false)}>×</button></div>
            <label>Title<input required value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} placeholder="What needs to be done?" /></label>
            <label>Description<textarea value={editing.description} onChange={(event) => setEditing({ ...editing, description: event.target.value })} placeholder="Add a short description" /></label>
            <div className="form-grid">
              <label>Status<select value={editing.status} onChange={(event) => setEditing({ ...editing, status: event.target.value as Status })}><option value="todo">To do</option><option value="progress">In progress</option><option value="done">Done</option></select></label>
              <label>Priority<select value={editing.priority} onChange={(event) => setEditing({ ...editing, priority: event.target.value as Priority })}><option>Low</option><option>Medium</option><option>High</option></select></label>
              <label>Assignee<input value={editing.assignee} onChange={(event) => setEditing({ ...editing, assignee: event.target.value })} placeholder="Initials" /></label>
              <label>Due date<input value={editing.date} onChange={(event) => setEditing({ ...editing, date: event.target.value })} placeholder="Dec 20" /></label>
            </div>
            <div className="modal-actions">{editing.id && <button type="button" className="danger-button" onClick={() => { deleteTask(editing.id); setModalOpen(false); }}>Delete</button>}<button type="button" className="cancel-button" onClick={() => setModalOpen(false)}>Cancel</button><button type="submit" className="primary-button">Save task</button></div>
          </form>
        </div>
      )}
    </main>
  );
}
