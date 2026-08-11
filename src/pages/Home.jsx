import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home">
      <section className="hero">
        <h1>Welcome to the Student Portal</h1>
        <p>
          One place to track your courses, attendance, CGPA, and campus
          announcements — built with React, hooks, routing and role-based
          access control.
        </p>
        {isAuthenticated ? (
          <Link to="/dashboard" className="btn btn-primary btn-lg">Go to Dashboard</Link>
        ) : (
          <div className="hero-actions">
            <Link to="/login" className="btn btn-primary btn-lg">Login</Link>
            <Link to="/register" className="btn btn-outline btn-lg">Create Account</Link>
          </div>
        )}
      </section>

      <section className="feature-grid">
        <div className="feature-card">
          <h3>Live Dashboard</h3>
          <p>CGPA, attendance and enrolled course stats fetched from JSON data.</p>
        </div>
        <div className="feature-card">
          <h3>Course Catalog</h3>
          <p>Browse and enroll in available courses with real-time seat tracking.</p>
        </div>
        <div className="feature-card">
          <h3>Secure Access</h3>
          <p>Protected routes with authentication and role-based authorization.</p>
        </div>
        <div className="feature-card">
          <h3>Announcements</h3>
          <p>Stay updated with the latest academic and placement notices.</p>
        </div>
        <div className="feature-card">
          <h3>Admin Controls</h3>
          <p>Add, search, filter and remove student or faculty records, backed by a real server.</p>
        </div>
      </section>

      <section className="demo-note">
        <h4>Try the demo</h4>
        <p>Student: <code>student@portal.com</code> / <code>student123</code></p>
        <p>Admin: <code>admin@portal.com</code> / <code>admin123</code></p>
      </section>
    </div>
  );
}

export default Home;
