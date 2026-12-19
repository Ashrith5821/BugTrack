
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/bugs";

function App() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [editingId, setEditingId] = useState(null);
  const [selectedBug, setSelectedBug] = useState(null);
  const [activePage, setActivePage] = useState("Dashboard");
  const [darkMode, setDarkMode] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "Medium",
    status: "Open",
    assignedTo: ""
  });

  const fetchBugs = async () => {
    try {
      setError("");
      const response = await axios.get(API_URL);
      setBugs(Array.isArray(response.data) ? response.data : []);
    } catch {
      setError("Unable to load bugs. Check whether your backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadInitialBugs = async () => {
      try {
        const response = await axios.get(API_URL);
        if (active) {
          setError("");
          setBugs(Array.isArray(response.data) ? response.data : []);
        }
      } catch {
        if (active) {
          setError("Unable to load bugs. Check whether your backend is running.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadInitialBugs();

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      priority: "Medium",
      status: "Open",
      assignedTo: ""
    });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError("");

      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, form);
      } else {
        await axios.post(API_URL, form);
      }

      resetForm();
      await fetchBugs();
      setActivePage("All Bugs");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save bug.");
    }
  };

  const handleEdit = (bug) => {
    setEditingId(bug._id);
    setForm({
      title: bug.title || "",
      description: bug.description || "",
      priority: bug.priority || "Medium",
      status: bug.status || "Open",
      assignedTo: bug.assignedTo || ""
    });

    setActivePage("Dashboard");
    setSelectedBug(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this bug?")) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/${id}`);
      setSelectedBug(null);
      await fetchBugs();
    } catch {
      setError("Unable to delete bug.");
    }
  };

  const handleQuickStatus = async (bug, newStatus) => {
    try {
      setError("");

      await axios.put(`${API_URL}/${bug._id}`, {
        title: bug.title,
        description: bug.description,
        priority: bug.priority,
        status: newStatus,
        assignedTo: bug.assignedTo || ""
      });

      await fetchBugs();
    } catch {
      setError("Unable to update bug status.");
    }
  };

  const totalBugs = bugs.length;
  const openBugs = bugs.filter((b) => b.status === "Open").length;
  const progressBugs = bugs.filter((b) => b.status === "In Progress").length;
  const fixedBugs = bugs.filter((b) => b.status === "Fixed").length;
  const criticalBugs = bugs.filter((b) => b.priority === "Critical").length;
  const highBugs = bugs.filter((b) => b.priority === "High").length;
  const activeBugs = openBugs + progressBugs;
  const unassignedBugs = bugs.filter((bug) => {
    const assignee = bug.assignedTo?.trim();
    return !assignee || assignee.toLowerCase() === "unassigned";
  }).length;
  const resolutionRate = totalBugs
    ? Math.round((fixedBugs / totalBugs) * 100)
    : 0;

  const priorityCounts = {
    Low: bugs.filter((b) => b.priority === "Low").length,
    Medium: bugs.filter((b) => b.priority === "Medium").length,
    High: highBugs,
    Critical: criticalBugs
  };

  const statusCounts = {
    Open: openBugs,
    "In Progress": progressBugs,
    Fixed: fixedBugs
  };

  const developerStats = useMemo(() => {
    const result = {};

    bugs.forEach((bug) => {
      const name = bug.assignedTo?.trim() || "Unassigned";

      if (!result[name]) {
        result[name] = { total: 0, open: 0, progress: 0, fixed: 0 };
      }

      result[name].total += 1;

      if (bug.status === "Open") result[name].open += 1;
      if (bug.status === "In Progress") result[name].progress += 1;
      if (bug.status === "Fixed") result[name].fixed += 1;
    });

    return Object.entries(result)
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.total - a.total);
  }, [bugs]);
  const activeDevelopers = developerStats.filter(
    (developer) => developer.name.toLowerCase() !== "unassigned"
  ).length;

  const filteredBugs = useMemo(() => {
    const result = bugs.filter((bug) => {
      const text = [
        bug.title,
        bug.description,
        bug.assignedTo
      ].join(" ").toLowerCase();

      const matchesSearch = text.includes(search.toLowerCase());
      const matchesStatus =
        statusFilter === "All" || bug.status === statusFilter;
      const matchesPriority =
        priorityFilter === "All" || bug.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });

    return [...result].sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }

      if (sortBy === "oldest") {
        return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      }

      const priorityOrder = {
        Critical: 4,
        High: 3,
        Medium: 2,
        Low: 1
      };

      if (sortBy === "priority") {
        return (priorityOrder[b.priority] || 0) -
          (priorityOrder[a.priority] || 0);
      }

      return a.title.localeCompare(b.title);
    });
  }, [bugs, search, statusFilter, priorityFilter, sortBy]);

  const recentBugs = useMemo(() => {
    return [...bugs]
      .sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.createdAt || 0);
        const dateB = new Date(b.updatedAt || b.createdAt || 0);
        return dateB - dateA;
      })
      .slice(0, 5);
  }, [bugs]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Date unavailable";

    return parsed.toLocaleString();
  };

  const exportCSV = () => {
    if (bugs.length === 0) {
      alert("There are no bugs to export.");
      return;
    }

    const headers = [
      "Bug ID",
      "Title",
      "Description",
      "Priority",
      "Status",
      "Assigned To",
      "Created At"
    ];

    const escapeCSV = (value) =>
      `"${String(value ?? "").replace(/"/g, '""')}"`;

    const rows = bugs.map((bug) => [
      bug._id,
      bug.title,
      bug.description,
      bug.priority,
      bug.status,
      bug.assignedTo || "Unassigned",
      bug.createdAt || ""
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "BugTrack_Report.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const navigateToPage = (page) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const printReport = () => {
    window.print();
  };

  const statusClass = (status) =>
    status?.toLowerCase().replace(/\s+/g, "-") || "open";

  const priorityClass = (priority) =>
    priority?.toLowerCase() || "medium";

  return (
    <div className={`app ${darkMode ? "dark-mode" : ""}`}>
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">B</div>
          <span>BugTrack</span>
        </div>

        <p className="menu-heading">WORKSPACE</p>

        <button
          type="button"
          className={`menu-item ${activePage === "Dashboard" ? "active" : ""}`}
          onClick={() => navigateToPage("Dashboard")}
          aria-current={activePage === "Dashboard" ? "page" : undefined}
        >
          <span className="menu-icon">▦</span><span className="menu-label">Dashboard</span>
        </button>

        <button
          type="button"
          className={`menu-item ${activePage === "Workspace" ? "active" : ""}`}
          onClick={() => navigateToPage("Workspace")}
          aria-current={activePage === "Workspace" ? "page" : undefined}
        >
          <span className="menu-icon">◫</span><span className="menu-label">Workspace</span>
        </button>

        <button
          type="button"
          className={`menu-item ${activePage === "All Bugs" ? "active" : ""}`}
          onClick={() => navigateToPage("All Bugs")}
          aria-current={activePage === "All Bugs" ? "page" : undefined}
        >
          <span className="menu-icon">▤</span><span className="menu-label">All Bugs</span>
        </button>

        <button
          type="button"
          className={`menu-item ${activePage === "Reports" ? "active" : ""}`}
          onClick={() => navigateToPage("Reports")}
          aria-current={activePage === "Reports" ? "page" : undefined}
        >
          <span className="menu-icon">▥</span><span className="menu-label">Reports</span>
        </button>

        <div className="sidebar-bottom">
          <div className="profile-circle">BT</div>
          <div>
            <strong>BugTrack</strong>
            <small>Project workspace</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / {activePage}</p>
            <h1>{activePage}</h1>
            <p className="subtitle">
              Track, manage and resolve your software bugs.
            </p>
          </div>

          <div className="topbar-actions">
            <button
              className="theme-button"
              onClick={() => setDarkMode(!darkMode)}
              title="Switch theme"
            >
              {darkMode ? "☀ Light Mode" : "☾ Dark Mode"}
            </button>

            <div className="topbar-label">
              <span className="online-dot"></span>
              System Online
            </div>
          </div>
        </header>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="empty-state">Loading your BugTrack dashboard...</div>
        ) : (
          <>
            <div className="page-content dashboard-page" hidden={activePage !== "Dashboard"}>
            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon purple">▦</div>
                <p>Total Bugs</p>
                <h2>{totalBugs}</h2>
                <small>All reported issues</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon orange">◷</div>
                <p>Open Bugs</p>
                <h2>{openBugs}</h2>
                <small>Waiting to be fixed</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon blue">⚙</div>
                <p>In Progress</p>
                <h2>{progressBugs}</h2>
                <small>Currently being worked on</small>
              </div>

              <div className="stat-card">
                <div className="stat-icon green">✓</div>
                <p>Fixed Bugs</p>
                <h2>{fixedBugs}</h2>
                <small>Successfully resolved</small>
              </div>
            </section>

            <section className="analytics-grid">
              <div className="analytics-card">
                <div className="section-heading">
                  <div>
                    <h2>Bug Status Overview</h2>
                    <p>Distribution of reported issues</p>
                  </div>
                  <span className="analytics-symbol">◉</span>
                </div>

                {Object.entries(statusCounts).map(([name, count]) => (
                  <div className="chart-row" key={name}>
                    <div className="chart-label">
                      <span>{name}</span>
                      <strong>{count}</strong>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${statusClass(name)}`}
                        style={{
                          width: `${totalBugs ? (count / totalBugs) * 100 : 0}%`
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="analytics-card">
                <div className="section-heading">
                  <div>
                    <h2>Priority Analysis</h2>
                    <p>Issues grouped by severity</p>
                  </div>
                  <span className="analytics-symbol">⚑</span>
                </div>

                {Object.entries(priorityCounts).map(([name, count]) => (
                  <div className="chart-row" key={name}>
                    <div className="chart-label">
                      <span>{name}</span>
                      <strong>{count}</strong>
                    </div>
                    <div className="bar-track">
                      <div
                        className={`bar-fill ${priorityClass(name)}`}
                        style={{
                          width: `${totalBugs ? (count / totalBugs) * 100 : 0}%`
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="analytics-grid secondary-analytics">
              <div className="analytics-card resolution-card">
                <div className="section-heading">
                  <div>
                    <h2>Resolution Performance</h2>
                    <p>Percentage of bugs successfully resolved</p>
                  </div>
                  <span className="analytics-symbol">✓</span>
                </div>

                <div className="resolution-number">{resolutionRate}%</div>
                <div className="bar-track resolution-track">
                  <div
                    className="bar-fill fixed"
                    style={{ width: `${resolutionRate}%` }}
                  ></div>
                </div>
                <p className="analytics-note">
                  {fixedBugs} resolved out of {totalBugs} total reported bugs.
                </p>
              </div>

              <div className="analytics-card">
                <div className="section-heading">
                  <div>
                    <h2>Issue Summary</h2>
                    <p>Important project indicators</p>
                  </div>
                  <span className="analytics-symbol">✦</span>
                </div>

                <div className="summary-list">
                  <div>
                    <span>Critical priority</span>
                    <strong className="critical-text">{criticalBugs}</strong>
                  </div>
                  <div>
                    <span>High priority</span>
                    <strong>{highBugs}</strong>
                  </div>
                  <div>
                    <span>Unassigned issues</span>
                    <strong>{unassignedBugs}</strong>
                  </div>
                  <div>
                    <span>Active developers</span>
                    <strong>{activeDevelopers}</strong>
                  </div>
                </div>
              </div>
            </section>

            <section className="analytics-card developer-card">
              <div className="section-heading">
                <div>
                  <h2>Developer Workload</h2>
                  <p>Bug assignments and progress by developer</p>
                </div>
              </div>

              {developerStats.length === 0 ? (
                <div className="empty-state">
                  No developer assignments available yet.
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>DEVELOPER</th>
                        <th>TOTAL BUGS</th>
                        <th>OPEN</th>
                        <th>IN PROGRESS</th>
                        <th>FIXED</th>
                      </tr>
                    </thead>
                    <tbody>
                      {developerStats.map((developer) => (
                        <tr key={developer.name}>
                          <td><strong>{developer.name}</strong></td>
                          <td>{developer.total}</td>
                          <td>{developer.open}</td>
                          <td>{developer.progress}</td>
                          <td>{developer.fixed}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="form-card">
              <div className="section-heading">
                <div>
                  <h2>{editingId ? "Update Bug" : "Report a New Bug"}</h2>
                  <p>
                    {editingId
                      ? "Edit the details of this issue."
                      : "Enter the details of the issue you discovered."}
                  </p>
                </div>

                {editingId && (
                  <button className="cancel-button" onClick={resetForm}>
                    Cancel Edit
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <div className="field full-width">
                    <label>Bug Title *</label>
                    <input
                      type="text"
                      name="title"
                      placeholder="Example: Login button is not working"
                      value={form.title}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="field full-width">
                    <label>Description *</label>
                    <textarea
                      name="description"
                      placeholder="Describe the bug and how to reproduce it..."
                      value={form.description}
                      onChange={handleChange}
                      required
                      rows="3"
                    />
                  </div>

                  <div className="field">
                    <label>Priority</label>
                    <select
                      name="priority"
                      value={form.priority}
                      onChange={handleChange}
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Critical</option>
                    </select>
                  </div>

                  <div className="field">
                    <label>Status</label>
                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option>Open</option>
                      <option>In Progress</option>
                      <option>Fixed</option>
                    </select>
                  </div>

                  <div className="field full-width">
                    <label>Assigned To</label>
                    <input
                      type="text"
                      name="assignedTo"
                      placeholder="Enter developer name"
                      value={form.assignedTo}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <button type="submit" className="submit-button">
                  {editingId ? "Save Changes" : "+ Report Bug"}
                </button>
              </form>
            </section>
            </div>

            {activePage === "Workspace" && (
              <div className="page-content workspace-page">
                <section className="workspace-intro panel-card">
                  <div>
                    <p className="eyebrow">PROJECT OVERVIEW</p>
                    <h2>BugTrack Workspace</h2>
                    <p className="section-copy">
                      A live overview of reported issues, current work, and assignments.
                    </p>
                  </div>
                  <div className="workspace-actions">
                    <button className="secondary-button" onClick={() => navigateToPage("Dashboard")}>
                      View Dashboard
                    </button>
                    <button className="primary-button" onClick={() => navigateToPage("All Bugs")}>
                      Manage All Bugs
                    </button>
                  </div>
                </section>

                <section className="stats-grid workspace-stats">
                  <div className="stat-card">
                    <div className="stat-icon purple">▦</div>
                    <p>Total Issues</p>
                    <h2>{totalBugs}</h2>
                    <small>All reported bugs</small>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon orange">◷</div>
                    <p>Current Active Issues</p>
                    <h2>{activeBugs}</h2>
                    <small>Open or in progress</small>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon green">✓</div>
                    <p>Completed Issues</p>
                    <h2>{fixedBugs}</h2>
                    <small>Marked fixed</small>
                  </div>
                  <div className="stat-card">
                    <div className="stat-icon blue">♙</div>
                    <p>Developer Assignments</p>
                    <h2>{activeDevelopers}</h2>
                    <small>Developers with assigned bugs</small>
                  </div>
                </section>

                <section className="workspace-grid">
                  <div className="analytics-card">
                    <div className="section-heading">
                      <div>
                        <h2>Project Bug Statistics</h2>
                        <p>Status distribution from current bug data</p>
                      </div>
                    </div>
                    {Object.entries(statusCounts).map(([name, count]) => (
                      <div className="chart-row" key={name}>
                        <div className="chart-label">
                          <span>{name}</span><strong>{count}</strong>
                        </div>
                        <div className="bar-track">
                          <div className={`bar-fill ${statusClass(name)}`} style={{
                            width: `${totalBugs ? (count / totalBugs) * 100 : 0}%`
                          }} />
                        </div>
                      </div>
                    ))}
                    <div className="workspace-stat-foot">
                      <span>Resolution rate</span><strong>{resolutionRate}%</strong>
                    </div>
                  </div>

                  <section className="analytics-card developer-card">
                    <div className="section-heading">
                      <div>
                        <h2>Developer Assignments</h2>
                        <p>Workload and progress by assignee</p>
                      </div>
                    </div>
                    {developerStats.length === 0 ? (
                      <div className="empty-state">No bug assignments available yet.</div>
                    ) : (
                      <div className="table-wrapper">
                        <table>
                          <thead>
                            <tr><th>DEVELOPER</th><th>TOTAL</th><th>OPEN</th><th>IN PROGRESS</th><th>FIXED</th></tr>
                          </thead>
                          <tbody>
                            {developerStats.map((developer) => (
                              <tr key={developer.name}>
                                <td><strong>{developer.name}</strong></td>
                                <td>{developer.total}</td>
                                <td>{developer.open}</td>
                                <td>{developer.progress}</td>
                                <td>{developer.fixed}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </section>
                </section>

                <section className="analytics-card recent-card">
                  <div className="section-heading">
                    <div><h2>Project Activity</h2><p>Most recently updated bug records</p></div>
                  </div>
                  {recentBugs.length === 0 ? (
                    <div className="empty-state">No project activity available.</div>
                  ) : (
                    <div className="activity-list">
                      {recentBugs.map((bug) => (
                        <div className="activity-item" key={bug._id}>
                          <div className="activity-dot"></div>
                          <div className="activity-content">
                            <strong>{bug.title}</strong>
                            <p>{bug.status} · {bug.priority} priority · {bug.assignedTo || "Unassigned"}</p>
                            <small>{formatDate(bug.updatedAt || bug.createdAt)}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <section className="analytics-card recent-card">
                  <div className="section-heading">
                    <div><h2>Recent Bug Activity</h2><p>Latest updated records</p></div>
                  </div>
                  {recentBugs.length === 0 ? (
                    <div className="empty-state">No recent activity available.</div>
                  ) : (
                    <div className="activity-list">
                      {recentBugs.map((bug) => (
                        <div className="activity-item" key={bug._id}>
                          <div className="activity-dot"></div>
                          <div className="activity-content">
                            <strong>{bug.title}</strong>
                            <p>{bug.status} · {bug.priority} priority · {bug.assignedTo || "Unassigned"}</p>
                            <small>{formatDate(bug.updatedAt || bug.createdAt)}</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}

            {activePage === "Reports" && (
              <div className="page-content reports-page">
                <section className="report-heading panel-card">
                  <div>
                    <p className="eyebrow">BUGTRACK ANALYTICS</p>
                    <h2>Bug Reports</h2>
                    <p className="section-copy">A detailed report generated from the current MongoDB bug records.</p>
                  </div>
                  <div className="report-actions">
                    <button className="secondary-button" onClick={printReport}>Print Report</button>
                    <button className="primary-button" onClick={exportCSV}>Export CSV</button>
                  </div>
                </section>

                <section className="stats-grid report-stats">
                  <div className="stat-card"><p>Total Bugs</p><h2>{totalBugs}</h2><small>All reported issues</small></div>
                  <div className="stat-card"><p>Open Bugs</p><h2>{openBugs}</h2><small>Awaiting work</small></div>
                  <div className="stat-card"><p>In Progress</p><h2>{progressBugs}</h2><small>Currently active</small></div>
                  <div className="stat-card"><p>Fixed Bugs</p><h2>{fixedBugs}</h2><small>Completed issues</small></div>
                </section>

                <section className="analytics-grid">
                  <div className="analytics-card">
                    <div className="section-heading"><div><h2>Status Distribution</h2><p>Bug count and share of all issues</p></div></div>
                    {Object.entries(statusCounts).map(([name, count]) => (
                      <div className="chart-row" key={name}>
                        <div className="chart-label"><span>{name}</span><strong>{count} · {totalBugs ? Math.round(count / totalBugs * 100) : 0}%</strong></div>
                        <div className="bar-track"><div className={`bar-fill ${statusClass(name)}`} style={{ width: `${totalBugs ? count / totalBugs * 100 : 0}%` }} /></div>
                      </div>
                    ))}
                  </div>
                  <div className="analytics-card">
                    <div className="section-heading"><div><h2>Priority Breakdown</h2><p>Issues grouped by severity</p></div></div>
                    {Object.entries(priorityCounts).map(([name, count]) => (
                      <div className="chart-row" key={name}>
                        <div className="chart-label"><span>{name}</span><strong>{count} · {totalBugs ? Math.round(count / totalBugs * 100) : 0}%</strong></div>
                        <div className="bar-track"><div className={`bar-fill ${priorityClass(name)}`} style={{ width: `${totalBugs ? count / totalBugs * 100 : 0}%` }} /></div>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="analytics-grid secondary-analytics">
                  <div className="analytics-card resolution-card">
                    <div className="section-heading"><div><h2>Resolution Rate</h2><p>Share of reported bugs marked fixed</p></div></div>
                    <div className="resolution-number">{resolutionRate}%</div>
                    <div className="bar-track resolution-track"><div className="bar-fill fixed" style={{ width: `${resolutionRate}%` }} /></div>
                    <p className="analytics-note">{fixedBugs} fixed out of {totalBugs} total bugs.</p>
                  </div>
                  <div className="analytics-card">
                    <div className="section-heading"><div><h2>Priority Summary</h2><p>High-impact and unassigned issues</p></div></div>
                    <div className="summary-list">
                      <div><span>Critical priority</span><strong className="critical-text">{criticalBugs}</strong></div>
                      <div><span>High priority</span><strong>{highBugs}</strong></div>
                      <div><span>Unassigned bugs</span><strong>{unassignedBugs}</strong></div>
                      <div><span>Active developers</span><strong>{activeDevelopers}</strong></div>
                    </div>
                  </div>
                </section>

                <section className="analytics-card developer-card">
                  <div className="section-heading"><div><h2>Developer Workload</h2><p>Assignments and status breakdown by developer</p></div></div>
                  {developerStats.length === 0 ? (
                    <div className="empty-state">No developer assignments available yet.</div>
                  ) : (
                    <div className="table-wrapper">
                      <table>
                        <thead><tr><th>DEVELOPER</th><th>TOTAL BUGS</th><th>OPEN</th><th>IN PROGRESS</th><th>FIXED</th></tr></thead>
                        <tbody>{developerStats.map((developer) => (
                          <tr key={developer.name}><td><strong>{developer.name}</strong></td><td>{developer.total}</td><td>{developer.open}</td><td>{developer.progress}</td><td>{developer.fixed}</td></tr>
                        ))}</tbody>
                      </table>
                    </div>
                  )}
                </section>
              </div>
            )}

            {activePage === "Dashboard" && (
                <section className="analytics-card recent-card">
                  <div className="section-heading"><div><h2>Recent Bug Activity</h2><p>Latest updated records</p></div></div>
                  {recentBugs.length === 0 ? (
                    <div className="empty-state">No recent activity available.</div>
                  ) : (
                    <div className="activity-list">{recentBugs.map((bug) => (
                      <div className="activity-item" key={bug._id}>
                        <div className="activity-dot"></div>
                        <div className="activity-content"><strong>{bug.title}</strong><p>{bug.status} · {bug.priority} priority · {bug.assignedTo || "Unassigned"}</p><small>{formatDate(bug.updatedAt || bug.createdAt)}</small></div>
                      </div>
                    ))}</div>
                  )}
                </section>
            )}

            {activePage === "All Bugs" && (
            <section className="bugs-section">
              <div className="section-heading bugs-heading">
                <div>
                  <h2>Reported Bugs</h2>
                  <p>
                    Showing {filteredBugs.length} of {totalBugs} reported issues.
                  </p>
                </div>

                <button className="export-button" onClick={exportCSV}>
                  ⇩ Export CSV
                </button>
              </div>

              <div className="filter-bar">
                <input
                  className="search-input"
                  type="text"
                  placeholder="Search title, description or developer..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Fixed">Fixed</option>
                </select>

                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="All">All Priorities</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="priority">Highest Priority</option>
                  <option value="title">Title A-Z</option>
                </select>
              </div>

              {filteredBugs.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">▤</div>
                  <h3>No bugs found</h3>
                  <p>
                    {search || statusFilter !== "All" || priorityFilter !== "All"
                      ? "Try changing your search or filters."
                      : "Report your first bug using the form above."}
                  </p>
                </div>
              ) : (
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>BUG DETAILS</th>
                        <th>PRIORITY</th>
                        <th>STATUS</th>
                        <th>ASSIGNED TO</th>
                        <th>REPORTED</th>
                        <th>ACTIONS</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredBugs.map((bug) => (
                        <tr key={bug._id}>
                          <td>
                            <strong className="bug-title">{bug.title}</strong>
                            <small className="bug-description">
                              {bug.description}
                            </small>
                          </td>

                          <td>
                            <span className={`priority ${priorityClass(bug.priority)}`}>
                              {bug.priority}
                            </span>
                          </td>

                          <td>
                            <select
                              className={`quick-status ${statusClass(bug.status)}`}
                              value={bug.status}
                              onChange={(e) =>
                                handleQuickStatus(bug, e.target.value)
                              }
                              aria-label={`Change status for ${bug.title}`}
                            >
                              <option>Open</option>
                              <option>In Progress</option>
                              <option>Fixed</option>
                            </select>
                          </td>

                          <td>{bug.assignedTo || "Unassigned"}</td>
                          <td>{bug.createdAt
                            ? new Date(bug.createdAt).toLocaleDateString()
                            : "—"}</td>

                          <td>
                            <div className="actions">
                              <button
                                className="view-button"
                                onClick={() => setSelectedBug(bug)}
                              >
                                View
                              </button>
                              <button
                                className="edit-button"
                                onClick={() => handleEdit(bug)}
                              >
                                Edit
                              </button>
                              <button
                                className="delete-button"
                                onClick={() => handleDelete(bug._id)}
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            )}

          </>
        )}

        <footer className="footer">
          BugTrack © 2026 · Software Bug Tracking System
        </footer>
      </main>

      {selectedBug && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedBug(null)}
        >
          <div
            className="bug-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="section-heading">
              <div>
                <h2>Bug Details</h2>
                <p>Complete information about this issue</p>
              </div>
              <button
                className="cancel-button"
                onClick={() => setSelectedBug(null)}
              >
                Close
              </button>
            </div>

            <h3>{selectedBug.title}</h3>
            <p className="modal-description">{selectedBug.description}</p>

            <div className="modal-details">
              <div>
                <span>Priority</span>
                <strong>{selectedBug.priority}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{selectedBug.status}</strong>
              </div>
              <div>
                <span>Assigned To</span>
                <strong>{selectedBug.assignedTo || "Unassigned"}</strong>
              </div>
              <div>
                <span>Created</span>
                <strong>{formatDate(selectedBug.createdAt)}</strong>
              </div>
              <div>
                <span>Last Updated</span>
                <strong>{formatDate(selectedBug.updatedAt)}</strong>
              </div>
              <div>
                <span>Bug ID</span>
                <strong className="id-value">{selectedBug._id}</strong>
              </div>
            </div>

            <div className="modal-actions">
              <button
                className="edit-button"
                onClick={() => handleEdit(selectedBug)}
              >
                Edit Bug
              </button>
              <button
                className="delete-button"
                onClick={() => handleDelete(selectedBug._id)}
              >
                Delete Bug
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
