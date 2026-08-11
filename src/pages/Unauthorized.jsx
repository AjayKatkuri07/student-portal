import { Link } from "react-router-dom";

function Unauthorized() {
  return (
    <div className="status-page">
      <h1>403</h1>
      <p>You don't have permission to view this page.</p>
      <Link to="/dashboard" className="btn btn-primary">Back to Dashboard</Link>
    </div>
  );
}

export default Unauthorized;
