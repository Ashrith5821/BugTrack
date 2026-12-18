
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:5000/api/bugs";

function App() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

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
      setBugs(response.data);
    } catch (err) {
      setError("Unable to load bugs. Check whether your backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBugs();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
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
      fetchBugs();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save bug.");
    }
  };

  const handleEdit = (bug) => {
    setEditingId(bug._id);
    setForm({
      title: bug.title,
      description: bug.description,
      priority: bug.priority,
      status: bug.status,
      assignedTo: bug.assignedTo || ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this bug?"
    );

    if (!confirmDelete) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      fetchBugs();
    } catch (err) {
      setError("Unable to delete bug.");
    }
  };

  const filteredBugs = bugs.filter((bug) =>
    bug.title.toLowerCase().includes(search.toLowerCase())
  );

  const totalBugs = bugs.length;
  const openBugs = bugs.filter((bug) => bug.status === "Open").length;
  const progressBugs = bugs.filter(
    (bug) => bug.status === "In Progress"
  ).length;
  const fixedBugs = bugs.filter((bug) => bug.status === "Fixed").length;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">B</div>
          <span>BugTrack</span>
        </div>

        <p className="menu-heading">WORKSPACE</p>
        <div className="menu-item active">▦ &nbsp; Dashboard</div>
        <div className="menu-item">▤ &nbsp; All Bugs</div>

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
            <p className="breadcrumb">Workspace / Dashboard</p>
            <h1>Dashboard</h1>
            <p className="subtitle">
              Track, manage and resolve your software bugs.
            </p>
          </div>
          <div className="topbar-label">
            <span className="online-dot"></span>
            System Online
          </div>
        </header>

        {error && <div className="error-message">{error}</div>}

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

        <section className="bugs-section">
          <div className="section-heading bugs-heading">
            <div>
              <h2>Reported Bugs</h2>
              <p>Manage and track all reported issues.</p>
            </div>

            <input
              className="search-input"
              type="text"
              placeholder="⌕  Search bugs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <div className="empty-state">Loading bugs...</div>
          ) : filteredBugs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <h3>No bugs found</h3>
              <p>
                {search
                  ? "Try another search term."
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
                        <span
                          className={`priority ${bug.priority.toLowerCase()}`}
                        >
                          {bug.priority}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`status ${bug.status
                            .toLowerCase()
                            .replace(" ", "-")}`}
                        >
                          {bug.status}
                        </span>
                      </td>

                      <td>{bug.assignedTo || "Unassigned"}</td>

                      <td>
                        <div className="actions">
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

        <footer className="footer">
          BugTrack © 2026 · Software Bug Tracking System
        </footer>
      </main>
    </div>
  );
}

export default App;
