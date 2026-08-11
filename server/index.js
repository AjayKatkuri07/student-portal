import express from "express";
import cors from "cors";
import { readCollection, writeCollection } from "./db.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function stripPassword(user) {
  const { password, ...safe } = user;
  return safe;
}

function generateId() {
  return `u${Date.now()}${Math.floor(Math.random() * 1000)}`;
}

/* ------------------------- Auth ------------------------- */

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const users = await readCollection("users");
  const matched = users.find(
    (u) => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password
  );

  if (!matched) {
    return res.status(401).json({ message: "Invalid email or password" });
  }

  res.json(stripPassword(matched));
});

/* ------------------------- Users (students & faculty) ------------------------- */

// GET /api/users?role=student&search=ajay&branch=CSE&department=Computer%20Science
app.get("/api/users", async (req, res) => {
  const { role, search, branch, department } = req.query;
  let users = await readCollection("users");

  if (role) {
    users = users.filter((u) => u.role === role);
  }

  if (branch) {
    users = users.filter((u) => (u.branch || "").toLowerCase() === String(branch).toLowerCase());
  }

  if (department) {
    users = users.filter(
      (u) => (u.department || "").toLowerCase() === String(department).toLowerCase()
    );
  }

  if (search) {
    const q = String(search).toLowerCase();
    users = users.filter((u) =>
      [u.name, u.email, u.rollNo, u.employeeId, u.branch, u.department]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(q))
    );
  }

  res.json(users.map(stripPassword));
});

app.get("/api/users/:id", async (req, res) => {
  const users = await readCollection("users");
  const user = users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  res.json(stripPassword(user));
});

// POST /api/users -> add a new student or faculty record, persisted to disk
app.post("/api/users", async (req, res) => {
  const payload = req.body || {};

  if (!payload.name || !payload.email || !payload.password || !payload.role) {
    return res.status(400).json({ message: "name, email, password and role are required" });
  }

  const users = await readCollection("users");
  const emailTaken = users.some(
    (u) => u.email.toLowerCase() === payload.email.toLowerCase()
  );
  if (emailTaken) {
    return res.status(409).json({ message: "An account with this email already exists" });
  }

  const newUser = { id: generateId(), ...payload };
  users.push(newUser);
  await writeCollection("users", users);

  res.status(201).json(stripPassword(newUser));
});

// DELETE /api/users/:id -> remove a student/faculty record
app.delete("/api/users/:id", async (req, res) => {
  const users = await readCollection("users");
  const exists = users.some((u) => u.id === req.params.id);
  if (!exists) return res.status(404).json({ message: "User not found" });

  const remaining = users.filter((u) => u.id !== req.params.id);
  await writeCollection("users", remaining);

  res.status(204).end();
});

// PATCH /api/users/:id -> partial update (e.g. edit CGPA, attendance, department)
app.patch("/api/users/:id", async (req, res) => {
  const users = await readCollection("users");
  const index = users.findIndex((u) => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ message: "User not found" });

  users[index] = { ...users[index], ...req.body, id: users[index].id };
  await writeCollection("users", users);

  res.json(stripPassword(users[index]));
});

/* ------------------------- Courses ------------------------- */

app.get("/api/courses", async (req, res) => {
  const courses = await readCollection("courses");
  res.json(courses);
});

/* ------------------------- Announcements ------------------------- */

app.get("/api/announcements", async (req, res) => {
  const announcements = await readCollection("announcements");
  res.json(announcements);
});

app.listen(PORT, () => {
  console.log(`Student Portal API running at http://localhost:${PORT}`);
});
