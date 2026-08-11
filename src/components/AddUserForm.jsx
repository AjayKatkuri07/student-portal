import { useState } from "react";

const initialForm = {
  name: "",
  email: "",
  password: "",
  role: "student",
  rollNo: "",
  branch: "",
  semester: "",
  employeeId: "",
  department: "",
  designation: "",
};

function AddUserForm({ onAdd, onCancel }) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email";
    if (form.password.length < 6) errs.password = "Min 6 characters";

    if (form.role === "student") {
      if (!form.rollNo.trim()) errs.rollNo = "Required";
      if (!form.branch.trim()) errs.branch = "Required";
      if (!form.semester) errs.semester = "Required";
    } else {
      if (!form.employeeId.trim()) errs.employeeId = "Required";
      if (!form.department.trim()) errs.department = "Required";
      if (!form.designation.trim()) errs.designation = "Required";
    }
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setSubmitting(true);
    try {
      const baseRecord = {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      };

      const record =
        form.role === "student"
          ? {
              ...baseRecord,
              rollNo: form.rollNo.trim(),
              branch: form.branch.trim(),
              semester: Number(form.semester),
              cgpa: 0,
              attendance: 0,
              enrolledCourses: [],
            }
          : {
              ...baseRecord,
              employeeId: form.employeeId.trim(),
              department: form.department.trim(),
              designation: form.designation.trim(),
              rollNo: null,
              branch: null,
              semester: null,
              cgpa: null,
              attendance: null,
              enrolledCourses: [],
            };

      await onAdd(record);
      setForm(initialForm);
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="add-user-form" onSubmit={handleSubmit}>
      <div className="add-user-header">
        <h3>Add Student / Faculty</h3>
        <button type="button" className="btn btn-mini" onClick={onCancel}>Close</button>
      </div>

      {errors.form && <div className="alert alert-error">{errors.form}</div>}

      <div className="role-toggle">
        <button
          type="button"
          className={`role-option ${form.role === "student" ? "role-active" : ""}`}
          onClick={() => setForm((prev) => ({ ...prev, role: "student" }))}
        >
          Student
        </button>
        <button
          type="button"
          className={`role-option ${form.role === "faculty" ? "role-active" : ""}`}
          onClick={() => setForm((prev) => ({ ...prev, role: "faculty" }))}
        >
          Faculty
        </button>
      </div>

      <div className="form-grid">
        <div>
          <label>Full Name</label>
          <input name="name" value={form.name} onChange={handleChange} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>
        <div>
          <label>Email</label>
          <input name="email" value={form.email} onChange={handleChange} />
          {errors.email && <span className="field-error">{errors.email}</span>}
        </div>

        {form.role === "student" ? (
          <>
            <div>
              <label>Roll Number</label>
              <input name="rollNo" value={form.rollNo} onChange={handleChange} />
              {errors.rollNo && <span className="field-error">{errors.rollNo}</span>}
            </div>
            <div>
              <label>Branch</label>
              <input name="branch" value={form.branch} onChange={handleChange} />
              {errors.branch && <span className="field-error">{errors.branch}</span>}
            </div>
            <div>
              <label>Semester</label>
              <input type="number" min="1" max="8" name="semester" value={form.semester} onChange={handleChange} />
              {errors.semester && <span className="field-error">{errors.semester}</span>}
            </div>
          </>
        ) : (
          <>
            <div>
              <label>Employee ID</label>
              <input name="employeeId" value={form.employeeId} onChange={handleChange} />
              {errors.employeeId && <span className="field-error">{errors.employeeId}</span>}
            </div>
            <div>
              <label>Department</label>
              <input name="department" value={form.department} onChange={handleChange} />
              {errors.department && <span className="field-error">{errors.department}</span>}
            </div>
            <div>
              <label>Designation</label>
              <input name="designation" value={form.designation} onChange={handleChange} />
              {errors.designation && <span className="field-error">{errors.designation}</span>}
            </div>
          </>
        )}

        <div>
          <label>Temporary Password</label>
          <input type="password" name="password" value={form.password} onChange={handleChange} />
          {errors.password && <span className="field-error">{errors.password}</span>}
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={submitting}>
        {submitting ? "Adding..." : `Add ${form.role === "student" ? "Student" : "Faculty"}`}
      </button>
    </form>
  );
}

export default AddUserForm;
