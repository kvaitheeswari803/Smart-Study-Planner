import { Link, useNavigate } from "react-router-dom";

function Sidebar({ user, onLogout }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.clear();
    }
    navigate("/login");
  };

  return (
    <div style={{ width: "200px", background: "#1e293b", color: "white", padding: "20px", minHeight: "100vh" }}>
      <h2>SMART STUDY</h2>
      <p>Hello, {user?.name || "User"}</p>
      <div style={{ display: "flex", flexDirection: "column", gap: "15px", marginTop: "20px" }}>
        <Link to="/dashboard" style={{ color: "white", textDecoration: "none" }}>Dashboard</Link>
        <Link to="/add-session" style={{ color: "white", textDecoration: "none" }}>+ Add Session</Link>
        <button onClick={handleLogout} style={{ marginTop: "20px", padding: "8px", cursor: "pointer" }}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default Sidebar;