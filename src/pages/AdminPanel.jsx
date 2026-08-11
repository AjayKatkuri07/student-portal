import { useState, useMemo } from "react";
import useUsers from "../hooks/useUsers";
import useFetch from "../hooks/useFetch";
import AddUserForm from "../components/AddUserForm";

function AdminPanel() {
  const [tab, setTab] = useState("student");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  // Filters are sent straight to the server (GET /api/users?role=&search=)
  const filters = useMemo(() => ({ role: tab, search: search.trim() }), [tab, search]);
  const { users, loading, error, addUser, deleteUser } = useUsers(filters);

  const { data: courses } = useFetch("/data/courses.json");

  async function handleAdd(record) {
    await addUser(record);
    setShowForm(false);
  }

  async function handleDelete(id) {
    setDeletingId(id);
    try {
      await deleteUser(id);
    } finally {
      setDeletingId(null);
      setConfirmId(null);
    }
  }

  return (
    <div className="admin-page">
      <div className="page-header">
        <div>
          <h1>Admin Panel</h1>
          <p className="subtitle">Restricted area, visible only to the "admin" role.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm((prev) => !prev)}>
          {showForm ? "Cancel" : "Add Student / Faculty"}
        </button>
      </div>

      {showForm && <AddUserForm onAdd={handleAdd} onCancel={() => setShowForm(false)} />}

      <div className="stats-grid">
        <div className="stat-card" style={{ borderTopColor: "#6366f1" }}>
          <div className="stat-value">{tab === "student" ? users.length : "—"}</div>
          <div className="stat-label">Students Shown</div>
        </div>
        <div className="stat-card" style={{ borderTopColor: "#f59e0b" }}>
          <div className="stat-value">{tab === "faculty" ? users.length : "—"}</div>
          <div className="stat-label">Faculty Shown</div>
        </div>
        <div className="stat-card" style={{ borderTopColor: "#22c55e" }}>
          <div className="stat-value">{courses?.length ?? 0}</div>
          <div className="stat-label">Total Courses</div>
        </div>
      </div>

      <div className="panel">
        <div className="admin-toolbar">
          <div className="chip-row">
            <button
              className={`chip ${tab === "student" ? "chip-active" : ""}`}
              onClick={() => setTab("student")}
            >
              Students
            </button>
            <button
              className={`chip ${tab === "faculty" ? "chip-active" : ""}`}
              onClick={() => setTab("faculty")}
            >
              Faculty
            </button>
          </div>

          <input
            type="text"
            className="admin-search"
            placeholder={tab === "student" ? "Search by name, email, roll no..." : "Search by name, email, employee ID..."}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {error && <p className="alert alert-error">{error}</p>}

        {loading ? (
          <p>Loading...</p>
        ) : tab === "student" ? (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No.</th>
                <th>Branch</th>
                <th>Semester</th>
                <th>CGPA</th>
                <th>Attendance</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.rollNo}</td>
                  <td>{s.branch}</td>
                  <td>{s.semester ?? "—"}</td>
                  <td>{s.cgpa ?? "—"}</td>
                  <td>{s.attendance != null ? `${s.attendance}%` : "—"}</td>
                  <td>
                    {confirmId === s.id ? (
                      <span className="confirm-row">
                        <button
                          className="btn btn-mini btn-danger"
                          disabled={deletingId === s.id}
                          onClick={() => handleDelete(s.id)}
                        >
                          {deletingId === s.id ? "Removing..." : "Confirm"}
                        </button>
                        <button className="btn btn-mini" onClick={() => setConfirmId(null)}>
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button className="btn btn-mini btn-danger-outline" onClick={() => setConfirmId(s.id)}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan="7" className="muted">No matching students.</td></tr>
              )}
            </tbody>
          </table>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Employee ID</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Email</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((f) => (
                <tr key={f.id}>
                  <td>{f.name}</td>
                  <td>{f.employeeId}</td>
                  <td>{f.department}</td>
                  <td>{f.designation}</td>
                  <td>{f.email}</td>
                  <td>
                    {confirmId === f.id ? (
                      <span className="confirm-row">
                        <button
                          className="btn btn-mini btn-danger"
                          disabled={deletingId === f.id}
                          onClick={() => handleDelete(f.id)}
                        >
                          {deletingId === f.id ? "Removing..." : "Confirm"}
                        </button>
                        <button className="btn btn-mini" onClick={() => setConfirmId(null)}>
                          Cancel
                        </button>
                      </span>
                    ) : (
                      <button className="btn btn-mini btn-danger-outline" onClick={() => setConfirmId(f.id)}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan="6" className="muted">No matching faculty.</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default AdminPanel;
