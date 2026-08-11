/**
 * Talks to the Express API in /server, which persists students and
 * faculty to server/data/users.json. During `npm run dev`, Vite proxies
 * /api/* to http://localhost:5000 (see vite.config.js), so plain
 * relative fetches work the same in dev and in a production build
 * served behind the same host.
 */
const API_URL = import.meta.env.VITE_API_URL || ''
async function parseOrThrow(res) {
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.message) message = body.message;
    } catch {
      // ignore — response had no JSON body
    }
    throw new Error(message);
  }
  return res.status === 204 ? null : res.json();
}

/**
 * Fetches users from the server, optionally filtered/searched.
 * filters: { role, search, branch, department }
 */
async function getUsers(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  const query = params.toString();
  const res = await fetch(`${API_URL}/api/users${query ? `?${query}` : ""}`)
  return parseOrThrow(res);
}

/** Adds a new student/faculty record, persisted server-side. */
async function addUser(user) {
  const res = await fetch(`${API_URL}/api/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(user),
  });
  return parseOrThrow(res);
}

/** Deletes a student/faculty record by id. */
async function deleteUser(id) {
  const res = await fetch(`${API_URL}/api/users/${id}`, { method: "DELETE" });
  return parseOrThrow(res);
}

/** Partially updates a user record (e.g. CGPA, attendance). */
async function updateUser(id, patch) {
  const res = await fetch(`${API_URL}/api/users/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
  return parseOrThrow(res);
}

/** Validates credentials against the server and returns the user (no password). */
async function login(email, password) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return parseOrThrow(res);
}

export { getUsers, addUser, deleteUser, updateUser, login };
