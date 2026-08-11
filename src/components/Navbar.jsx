import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const linkClass = ({ isActive }) => (isActive ? "nav-link active" : "nav-link");

  return (
    <header className="navbar">
      <div className="navbar-brand">
        <span>Student Portal</span>
      </div>

      <nav className="navbar-links">
        <NavLink to="/" end className={linkClass}>Home</NavLink>
        {isAuthenticated && (
          <>
            <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
            <NavLink to="/courses" className={linkClass}>Courses</NavLink>
            <NavLink to="/announcements" className={linkClass}>Announcements</NavLink>
            <NavLink to="/profile" className={linkClass}>Profile</NavLink>
            {user?.role === "admin" && (
              <NavLink to="/admin" className={linkClass}>Admin</NavLink>
            )}
          </>
        )}
      </nav>

      <div className="navbar-auth">
        {isAuthenticated ? (
          <>
            <span className="navbar-username">Hi, {user.name.split(" ")[0]}</span>
            <button className="btn btn-outline" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login" className="btn btn-outline">Login</NavLink>
            <NavLink to="/register" className="btn btn-primary">Register</NavLink>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
