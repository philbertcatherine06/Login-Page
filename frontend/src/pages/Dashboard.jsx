import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { asset } from "../asset.js";

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: asset("images/icon-home.svg") },
  { id: "tasks", label: "My Tasks", icon: asset("images/icon-tasks.svg") },
  { id: "analytics", label: "Analytics", icon: asset("images/icon-analytics.svg") },
  { id: "settings", label: "Settings", icon: asset("images/icon-settings.svg") },
];

const STARTER_TASKS = [
  { id: 1, title: "Plan this week’s goals", done: true, due: "Today" },
  { id: 2, title: "Review portfolio layout", done: false, due: "Today" },
  { id: 3, title: "Practice React forms", done: false, due: "Tomorrow" },
  { id: 4, title: "Update DreamBoard notes", done: false, due: "Wed" },
  { id: 5, title: "Read UI checklist", done: true, due: "Done" },
];

const GOALS = [
  { name: "Finish personal website", pct: 72 },
  { name: "Learn dashboard layouts", pct: 54 },
  { name: "Ship login + signup flow", pct: 90 },
];

const ACTIVITY = [
  { text: "Completed “Plan this week’s goals”", time: "2h ago" },
  { text: "Added “Practice React forms”", time: "Yesterday" },
  { text: "Progress on personal website hit 72%", time: "Yesterday" },
];

const WEEK = [
  { day: "Mon", value: 40 },
  { day: "Tue", value: 65 },
  { day: "Wed", value: 50 },
  { day: "Thu", value: 80 },
  { day: "Fri", value: 70 },
  { day: "Sat", value: 35 },
  { day: "Sun", value: 20 },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const stored = sessionStorage.getItem("dreamboard-user");
  const user = stored ? JSON.parse(stored) : { name: "Guest", email: "" };
  const firstName = user.name.split(" ")[0];
  const [active, setActive] = useState("dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [tasks, setTasks] = useState(STARTER_TASKS);
  const [taskFilter, setTaskFilter] = useState("all");
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  const doneCount = tasks.filter((task) => task.done).length;
  const openCount = tasks.length - doneCount;
  const progress = tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesQuery = !needle || task.title.toLowerCase().includes(needle);
      const matchesFilter =
        taskFilter === "all" ||
        (taskFilter === "open" && !task.done) ||
        (taskFilter === "done" && task.done);
      return matchesQuery && matchesFilter;
    });
  }, [tasks, query, taskFilter]);

  function handleLogout() {
    sessionStorage.removeItem("dreamboard-user");
    navigate("/");
  }

  function go(id) {
    setActive(id);
    setMenuOpen(false);
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
    );
  }

  function addTask() {
    setTasks((current) => [
      {
        id: Date.now(),
        title: `New dummy task ${current.length + 1}`,
        done: false,
        due: "Today",
      },
      ...current,
    ]);
  }

  const taskList = (
    <ul className="task-list">
      {visibleTasks.length === 0 ? (
        <li className="empty-note">No tasks match this view.</li>
      ) : (
        visibleTasks.map((task) => (
          <li key={task.id}>
            <label className={`task-row ${task.done ? "done" : ""}`}>
              <input
                type="checkbox"
                checked={task.done}
                onChange={() => toggleTask(task.id)}
              />
              <span>{task.title}</span>
              <small>{task.due}</small>
            </label>
          </li>
        ))
      )}
    </ul>
  );

  return (
    <div className="dash">
      <header className="navbar">
        <button
          className="nav-menu-btn"
          type="button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        >
          <img src={asset("images/icon-menu.svg")} alt="" />
        </button>

        <Link className="nav-brand" to="/dashboard" onClick={() => go("dashboard")}>
          <img src={asset("images/logo.png")} alt="" />
          <span className="nav-title">DreamBoard</span>
        </Link>

        <label className="search-wrap">
          <img src={asset("images/icon-search.svg")} alt="" />
          <input
            className="search"
            type="search"
            placeholder="Search tasks"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <div className="nav-end">
          <button className="chip chip-notify" type="button" aria-label="0 notifications">
            <img src={asset("images/icon-bell.svg")} alt="" />
            <span className="notify-badge">0</span>
          </button>
          <div className="chip chip-avatar" title={user.name}>
            {firstName.slice(0, 2).toUpperCase()}
          </div>
        </div>
      </header>

      <button
        className={`sidebar-overlay ${menuOpen ? "open" : ""}`}
        type="button"
        aria-label="Close menu"
        onClick={() => setMenuOpen(false)}
      />

      <div className="dash-body">
        <aside className={`sidebar ${menuOpen ? "open" : ""}`}>
          <p className="side-nav-label">Menu</p>
          <nav className="side-nav" aria-label="Dashboard">
            {NAV.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`side-link ${active === item.id ? "active" : ""}`}
                onClick={() => go(item.id)}
              >
                <img src={item.icon} alt="" />
                {item.label}
              </button>
            ))}
          </nav>
          <button className="logout" type="button" onClick={handleLogout}>
            <img src={asset("images/icon-logout.svg")} alt="" />
            Logout
          </button>
        </aside>

        <section className="main">
          {active === "dashboard" ? (
            <>
              <div className="hero">
                <div>
                  <h1>Welcome back, {firstName}! 👋</h1>
                  <p>Dummy workspace overview — track goals, tasks, and weekly progress.</p>
                </div>
                <button className="hero-btn" type="button" onClick={addTask}>
                  + Add Task
                </button>
              </div>

              <div className="stats stats-4">
                <article className="stat">
                  <span>Open tasks</span>
                  <b>{openCount}</b>
                  <small>{doneCount} completed</small>
                </article>
                <article className="stat">
                  <span>Upcoming</span>
                  <b>3</b>
                  <small>This week</small>
                </article>
                <article className="stat">
                  <span>Progress</span>
                  <b>{progress}%</b>
                  <small>Of dummy tasks</small>
                </article>
                <article className="stat">
                  <span>Streak</span>
                  <b>5</b>
                  <small>Days in a row</small>
                </article>
              </div>

              <div className="dash-grid">
                <article className="panel">
                  <div className="panel-head">
                    <h2>Today’s tasks</h2>
                    <button className="text-btn" type="button" onClick={() => go("tasks")}>
                      View all
                    </button>
                  </div>
                  {taskList}
                </article>

                <article className="panel">
                  <h2>Goal progress</h2>
                  {GOALS.map((goal) => (
                    <div className="goal" key={goal.name}>
                      <div className="goal-top">
                        <span>{goal.name}</span>
                        <b>{goal.pct}%</b>
                      </div>
                      <div className="bar">
                        <span style={{ width: `${goal.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </article>
              </div>

              <div className="dash-grid">
                <article className="panel">
                  <h2>Recent activity</h2>
                  <ul className="activity">
                    {ACTIVITY.map((item) => (
                      <li key={item.text}>
                        <span>{item.text}</span>
                        <small>{item.time}</small>
                      </li>
                    ))}
                  </ul>
                </article>

                <article className="panel">
                  <h2>Quick actions</h2>
                  <div className="action-row">
                    <button className="action" type="button" onClick={addTask}>
                      + Add Task
                    </button>
                    <button className="action" type="button" onClick={() => go("analytics")}>
                      View Analytics
                    </button>
                    <button className="action" type="button" onClick={() => go("settings")}>
                      Open Settings
                    </button>
                  </div>
                </article>
              </div>
            </>
          ) : null}

          {active === "tasks" ? (
            <article className="panel">
              <div className="panel-head">
                <h2>My Tasks</h2>
                <button className="hero-btn" type="button" onClick={addTask}>
                  + Add Task
                </button>
              </div>
              <div className="filters">
                {["all", "open", "done"].map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`filter ${taskFilter === id ? "on" : ""}`}
                    onClick={() => setTaskFilter(id)}
                  >
                    {id === "all" ? "All" : id === "open" ? "Open" : "Done"}
                  </button>
                ))}
              </div>
              {taskList}
            </article>
          ) : null}

          {active === "analytics" ? (
            <div className="analytics">
              <div className="stats stats-4">
                <article className="stat">
                  <span>Completed</span>
                  <b>{doneCount}</b>
                  <small>Dummy tasks</small>
                </article>
                <article className="stat">
                  <span>Open</span>
                  <b>{openCount}</b>
                  <small>Still in progress</small>
                </article>
                <article className="stat">
                  <span>Completion</span>
                  <b>{progress}%</b>
                  <small>This board</small>
                </article>
                <article className="stat">
                  <span>Focus hours</span>
                  <b>6.5</b>
                  <small>Demo metric</small>
                </article>
              </div>
              <article className="panel">
                <h2>Weekly activity</h2>
                <div className="week">
                  {WEEK.map((item) => (
                    <div className="week-col" key={item.day}>
                      <div className="week-track">
                        <span style={{ height: `${item.value}%` }} />
                      </div>
                      <small>{item.day}</small>
                    </div>
                  ))}
                </div>
              </article>
            </div>
          ) : null}

          {active === "settings" ? (
            <article className="panel">
              <h2>Settings</h2>
              <p className="settings-copy">
                Signed in as <b>{user.name}</b>
                {user.email ? ` (${user.email})` : ""}.
              </p>
              <label className="setting-row">
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(event) => setEmailAlerts(event.target.checked)}
                />
                Email reminders for open tasks
              </label>
              <label className="setting-row">
                <input
                  type="checkbox"
                  checked={weeklyDigest}
                  onChange={(event) => setWeeklyDigest(event.target.checked)}
                />
                Weekly progress digest
              </label>
            </article>
          ) : null}
        </section>
      </div>
    </div>
  );
}
