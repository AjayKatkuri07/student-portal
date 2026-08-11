import { useMemo, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import useFetch from "../hooks/useFetch";
import StatCard from "../components/StatCard";

function Dashboard() {
  const { user } = useAuth();
  const { data: courses, loading, error } = useFetch("/data/courses.json");
  const { data: announcements } = useFetch("/data/announcements.json");
  const isFaculty = user.role === "faculty";

  const [greeting, setGreeting] = useState("");

  // useEffect example: derive a time-based greeting, recalculated
  // every minute while the dashboard is open
  useEffect(() => {
    function updateGreeting() {
      const hour = new Date().getHours();
      if (hour < 12) setGreeting("Good morning");
      else if (hour < 17) setGreeting("Good afternoon");
      else setGreeting("Good evening");
    }
    updateGreeting();
    const interval = setInterval(updateGreeting, 60_000);
    return () => clearInterval(interval);
  }, []);

  // useMemo example: only recompute enrolled/teaching course list when
  // the fetched courses or the user changes
  const myCourses = useMemo(() => {
    if (!courses) return [];
    if (isFaculty) {
      return courses.filter((c) =>
        c.instructor.toLowerCase().includes(user.name.split(" ").pop().toLowerCase())
      );
    }
    return courses.filter((c) => user.enrolledCourses?.includes(c.id));
  }, [courses, user, isFaculty]);

  const latestAnnouncements = announcements?.slice(0, 3) ?? [];

  return (
    <div className="dashboard">
      <h1>{greeting}, {user.name.split(" ")[0]}</h1>
      <p className="subtitle">
        {isFaculty
          ? "Here's an overview of your teaching schedule."
          : "Here's what's happening with your academics today."}
      </p>

      <div className="stats-grid">
        {isFaculty ? (
          <>
            <StatCard label="Department" value={user.department ?? "—"} accent="#6366f1" />
            <StatCard label="Designation" value={user.designation ?? "—"} accent="#f59e0b" />
            <StatCard label="Courses Teaching" value={myCourses.length} accent="#22c55e" />
            <StatCard label="Employee ID" value={user.employeeId ?? "—"} accent="#ec4899" />
          </>
        ) : (
          <>
            <StatCard label="CGPA" value={user.cgpa ?? "—"} accent="#6366f1" />
            <StatCard label="Attendance" value={user.attendance != null ? `${user.attendance}%` : "—"} accent="#22c55e" />
            <StatCard label="Enrolled Courses" value={myCourses.length} accent="#f59e0b" />
            <StatCard label="Semester" value={user.semester ?? "—"} accent="#ec4899" />
          </>
        )}
      </div>

      <div className="dashboard-grid">
        <div className="panel">
          <h2>{isFaculty ? "Courses I Teach" : "My Courses"}</h2>
          {loading && <p>Loading courses...</p>}
          {error && <p className="alert alert-error">Failed to load courses: {error}</p>}
          {!loading && myCourses.length === 0 && (
            <p>{isFaculty ? "No courses assigned yet." : "No courses enrolled yet."}</p>
          )}
          <ul className="mini-list">
            {myCourses.map((c) => (
              <li key={c.id}>
                <strong>{c.code}</strong> — {c.name}
                <span className="muted"> · {c.instructor}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel">
          <h2>Recent Announcements</h2>
          <ul className="mini-list">
            {latestAnnouncements.map((a) => (
              <li key={a.id}>
                <strong>{a.title}</strong>
                <span className="muted"> · {a.date}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
