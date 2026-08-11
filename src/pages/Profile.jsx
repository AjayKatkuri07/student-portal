import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { updateUser } from "../utils/userStore";

function Profile() {
  const { user, updateSession } = useAuth();
  const isFaculty = user.role === "faculty";

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    name: user.name,
    branch: user.branch || "",
    semester: user.semester ?? "",
    cgpa: user.cgpa ?? "",
    attendance: user.attendance ?? "",
    department: user.department || "",
    designation: user.designation || "",
    employeeId: user.employeeId || "",
  });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function startEditing() {
    setError("");
    setSuccess(false);
    setForm({
      name: user.name,
      branch: user.branch || "",
      semester: user.semester ?? "",
      cgpa: user.cgpa ?? "",
      attendance: user.attendance ?? "",
      department: user.department || "",
      designation: user.designation || "",
      employeeId: user.employeeId || "",
    });
    setEditing(true);
  }

  function validate() {
    if (!form.name.trim()) return "Name is required";
    if (!isFaculty) {
      if (form.semester && (form.semester < 1 || form.semester > 8)) {
        return "Semester must be between 1 and 8";
      }
      if (form.cgpa !== "" && (form.cgpa < 0 || form.cgpa > 10)) {
        return "CGPA must be between 0 and 10";
      }
      if (form.attendance !== "" && (form.attendance < 0 || form.attendance > 100)) {
        return "Attendance must be between 0 and 100";
      }
    }
    return "";
  }

  async function handleSave(e) {
    e.preventDefault();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setSaving(true);
    try {
      const patch = isFaculty
        ? {
            name: form.name.trim(),
            department: form.department.trim(),
            designation: form.designation.trim(),
            employeeId: form.employeeId.trim(),
          }
        : {
            name: form.name.trim(),
            branch: form.branch.trim(),
            semester: form.semester === "" ? null : Number(form.semester),
            cgpa: form.cgpa === "" ? null : Number(form.cgpa),
            attendance: form.attendance === "" ? null : Number(form.attendance),
          };

      // Persist to the server, then sync the change into the
      // logged-in session so the Dashboard/Navbar reflect it too.
      const updated = await updateUser(user.id, patch);
      updateSession(updated);

      setSuccess(true);
      setEditing(false);
    } catch (err) {
      setError(err.message || "Failed to save changes");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="profile-page">
      <div className="page-header">
        <h1>My Profile</h1>
        {!editing && (
          <button className="btn btn-primary" onClick={startEditing}>
            Edit Profile
          </button>
        )}
      </div>

      {success && !editing && (
        <div className="alert alert-success">Your profile was updated.</div>
      )}

      <div className="profile-card">
        <div className="profile-avatar">{user.name.charAt(0)}</div>
        <div className="profile-details">
          {!editing ? (
            <>
              <h2>{user.name}</h2>
              <p className="muted">
                <span className={`role-badge role-${user.role}`}>{user.role.toUpperCase()}</span>
              </p>

              <div className="profile-grid">
                <div><span className="label">Email</span><span>{user.email}</span></div>

                {isFaculty ? (
                  <>
                    <div><span className="label">Employee ID</span><span>{user.employeeId || "—"}</span></div>
                    <div><span className="label">Department</span><span>{user.department || "—"}</span></div>
                    <div><span className="label">Designation</span><span>{user.designation || "—"}</span></div>
                  </>
                ) : (
                  <>
                    <div><span className="label">Roll No.</span><span>{user.rollNo || "—"}</span></div>
                    <div><span className="label">Branch</span><span>{user.branch || "—"}</span></div>
                    <div><span className="label">Semester</span><span>{user.semester ?? "—"}</span></div>
                    <div><span className="label">CGPA</span><span>{user.cgpa ?? "—"}</span></div>
                    <div><span className="label">Attendance</span><span>{user.attendance != null ? `${user.attendance}%` : "—"}</span></div>
                  </>
                )}
              </div>
            </>
          ) : (
            <form onSubmit={handleSave} className="profile-edit-form">
              {error && <div className="alert alert-error">{error}</div>}

              <div className="form-grid">
                <div>
                  <label>Full Name</label>
                  <input name="name" value={form.name} onChange={handleChange} />
                </div>
                <div>
                  <label>Email</label>
                  <input value={user.email} disabled />
                </div>

                {isFaculty ? (
                  <>
                    <div>
                      <label>Employee ID</label>
                      <input name="employeeId" value={form.employeeId} onChange={handleChange} />
                    </div>
                    <div>
                      <label>Department</label>
                      <input name="department" value={form.department} onChange={handleChange} />
                    </div>
                    <div>
                      <label>Designation</label>
                      <input name="designation" value={form.designation} onChange={handleChange} />
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label>Roll No.</label>
                      <input value={user.rollNo || ""} disabled />
                    </div>
                    <div>
                      <label>Branch</label>
                      <input name="branch" value={form.branch} onChange={handleChange} />
                    </div>
                    <div>
                      <label>Semester</label>
                      <input type="number" min="1" max="8" name="semester" value={form.semester} onChange={handleChange} />
                    </div>
                    <div>
                      <label>CGPA</label>
                      <input type="number" min="0" max="10" step="0.01" name="cgpa" value={form.cgpa} onChange={handleChange} />
                    </div>
                    <div>
                      <label>Attendance (%)</label>
                      <input type="number" min="0" max="100" name="attendance" value={form.attendance} onChange={handleChange} />
                    </div>
                  </>
                )}
              </div>

              <div className="profile-edit-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => { setEditing(false); setError(""); }}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
