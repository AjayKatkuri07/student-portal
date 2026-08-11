import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { addUser } from "../utils/userStore";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "student",
  // student fields
  rollNo: "",
  branch: "",
  semester: "",
  // faculty fields
  employeeId: "",
  department: "",
  designation: "",
};

function Register() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Enter a valid email";
    if (form.password.length < 6) errs.password = "Password must be at least 6 characters";
    if (form.password !== form.confirmPassword) errs.confirmPassword = "Passwords do not match";

    if (form.role === "student") {
      if (!form.rollNo.trim()) errs.rollNo = "Roll number is required";
      if (!form.branch.trim()) errs.branch = "Branch is required";
      if (!form.semester) errs.semester = "Semester is required";
    } else {
      if (!form.employeeId.trim()) errs.employeeId = "Employee ID is required";
      if (!form.department.trim()) errs.department = "Department is required";
      if (!form.designation.trim()) errs.designation = "Designation is required";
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

      // Persists the new student/faculty record so they can log in
      // immediately and so the record shows up in the Admin panel.
      await addUser(record);

      setSuccess(true);
      setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Create Account</h2>
        <p className="auth-subtitle">Register as a student or faculty member</p>

        {success && (
          <div className="alert alert-success">
            Account created! You can now log in. Redirecting...
          </div>
        )}
        {errors.form && <div className="alert alert-error">{errors.form}</div>}

        <label>I am registering as</label>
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

        <label>Full Name</label>
        <input name="name" value={form.name} onChange={handleChange} placeholder="Jane Doe" />
        {errors.name && <span className="field-error">{errors.name}</span>}

        <label>Email</label>
        <input name="email" value={form.email} onChange={handleChange} placeholder="you@portal.com" />
        {errors.email && <span className="field-error">{errors.email}</span>}

        {form.role === "student" ? (
          <>
            <label>Roll Number</label>
            <input name="rollNo" value={form.rollNo} onChange={handleChange} placeholder="21A91A0501" />
            {errors.rollNo && <span className="field-error">{errors.rollNo}</span>}

            <label>Branch</label>
            <input name="branch" value={form.branch} onChange={handleChange} placeholder="CSE (Data Science)" />
            {errors.branch && <span className="field-error">{errors.branch}</span>}

            <label>Semester</label>
            <input
              type="number"
              name="semester"
              min="1"
              max="8"
              value={form.semester}
              onChange={handleChange}
              placeholder="5"
            />
            {errors.semester && <span className="field-error">{errors.semester}</span>}
          </>
        ) : (
          <>
            <label>Employee ID</label>
            <input name="employeeId" value={form.employeeId} onChange={handleChange} placeholder="FAC1042" />
            {errors.employeeId && <span className="field-error">{errors.employeeId}</span>}

            <label>Department</label>
            <input name="department" value={form.department} onChange={handleChange} placeholder="Computer Science" />
            {errors.department && <span className="field-error">{errors.department}</span>}

            <label>Designation</label>
            <input name="designation" value={form.designation} onChange={handleChange} placeholder="Assistant Professor" />
            {errors.designation && <span className="field-error">{errors.designation}</span>}
          </>
        )}

        <label>Password</label>
        <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="••••••••" />
        {errors.password && <span className="field-error">{errors.password}</span>}

        <label>Confirm Password</label>
        <input type="password" name="confirmPassword" value={form.confirmPassword} onChange={handleChange} placeholder="••••••••" />
        {errors.confirmPassword && <span className="field-error">{errors.confirmPassword}</span>}

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? "Creating account..." : "Register"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default Register;
