
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./Dashboard.css";

function getLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getSessionDate(session) {
  return (
    session.studyDate?.slice(0, 10) ||
    session.date?.slice(0, 10) ||
    ""
  );
}

function Dashboard() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [now, setNow] = useState(new Date());

  const token = localStorage.getItem("token");

  const fetchSessions = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/sessions",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load sessions");
      }

      setSessions(
        Array.isArray(data) ? data : data.sessions || []
      );
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  // Update the current time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 60000);

    return () => clearInterval(timer);
  }, []);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this study session?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/sessions/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete session");
      }

      setSessions((previous) =>
        previous.filter((session) => session._id !== id)
      );
    } catch (err) {
      alert(err.message);
    }
  };

  // Current date and time
  const today = getLocalDate(now);

  const currentTime =
    String(now.getHours()).padStart(2, "0") +
    ":" +
    String(now.getMinutes()).padStart(2, "0");

  // Overall statistics
  const completed = sessions.filter(
    (session) => session.status === "Completed"
  );

  const pending = sessions.filter(
    (session) => session.status !== "Completed"
  );

  const completedMinutes = completed.reduce(
    (total, session) =>
      total + Number(session.duration || 0),
    0
  );

  // Today's sessions
  const todaySessions = sessions.filter(
    (session) => getSessionDate(session) === today
  );

  const todayCompleted = todaySessions.filter(
    (session) => session.status === "Completed"
  );

  const todayPercentage = todaySessions.length
    ? Math.round(
        (todayCompleted.length / todaySessions.length) * 100
      )
    : 0;

  // Pending sessions whose reminder time is this minute
  const dueNow = pending.filter(
    (session) =>
      getSessionDate(session) === today &&
      session.reminderTime === currentTime
  );

  // Pending sessions whose reminder time has already passed
  const overdue = pending.filter((session) => {
    const sessionDate = getSessionDate(session);

    return (
      sessionDate < today ||
      (sessionDate === today &&
        session.reminderTime < currentTime)
    );
  });

  const renderSession = (session) => (
    <div className="session-item" key={session._id}>
      <div>
        <h3>{session.subject}</h3>
        <p>{session.topic}</p>

        <small>
          Date: {getSessionDate(session)}
          {" | "}
          Duration: {session.duration} minutes
          {" | "}
          Reminder: {session.reminderTime}
        </small>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          flexWrap: "wrap",
        }}
      >
        <span
          className={
            session.status === "Completed"
              ? "completed-tag"
              : "pending-tag"
          }
        >
          {session.status || "Pending"}
        </span>

        <Link
          to={`/sessions/${session._id}/edit`}
          style={{
            background: "#5146e5",
            color: "white",
            padding: "8px 12px",
            borderRadius: "6px",
            textDecoration: "none",
          }}
        >
          Edit
        </Link>

        <button
          type="button"
          onClick={() => handleDelete(session._id)}
          style={{
            background: "#dc2626",
            color: "white",
            border: "none",
            padding: "8px 12px",
            borderRadius: "6px",
            cursor: "pointer",
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );

  return (
    <main className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Ready to study today?</p>
        </div>

        <Link to="/sessions/new" className="add-button">
          + Add New Session
        </Link>
      </div>

      {loading ? (
        <p>Loading sessions...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : (
        <>
          {/* Overall Statistics */}
          <section className="stats-grid">
            <div className="stat-card">
              <span>Total Sessions</span>
              <h2>{sessions.length}</h2>
              <p>All your study sessions</p>
            </div>

            <div className="stat-card">
              <span>Completed</span>
              <h2>{completed.length}</h2>
              <p>Sessions finished</p>
            </div>

            <div className="stat-card">
              <span>Pending</span>
              <h2>{pending.length}</h2>
              <p>Sessions remaining</p>
            </div>

            <div className="stat-card">
              <span>Study Minutes</span>
              <h2>{completedMinutes}</h2>
              <p>Minutes completed</p>
            </div>
          </section>

          {/* Reminder Summary */}
          <section className="stats-grid">
            <div className="stat-card">
              <span>Today's Sessions</span>
              <h2>{todaySessions.length}</h2>
              <p>Scheduled for today</p>
            </div>

            <div className="stat-card">
              <span>Due Now</span>
              <h2>{dueNow.length}</h2>
              <p>Reminder time is now</p>
            </div>

            <div className="stat-card">
              <span>Overdue</span>
              <h2>{overdue.length}</h2>
              <p>Pending sessions past reminder time</p>
            </div>

            <div className="stat-card">
              <span>Today's Completed</span>
              <h2>{todayCompleted.length}</h2>
              <p>Sessions completed today</p>
            </div>
          </section>

          {/* Overall Progress */}
          <section className="progress-card">
            <h2>Overall Study Progress</h2>

            <div className="progress-info">
              <strong>
                {sessions.length
                  ? Math.round(
                      (completed.length / sessions.length) * 100
                    )
                  : 0}%
              </strong>

              <span>
                {completed.length} of {sessions.length} sessions completed
              </span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${
                    sessions.length
                      ? (completed.length / sessions.length) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </section>

          {/* Today's Progress */}
          <section className="progress-card">
            <h2>Today's Progress</h2>

            <div className="progress-info">
              <strong>{todayPercentage}%</strong>

              <span>
                {todayCompleted.length} of {todaySessions.length} sessions completed
              </span>
            </div>

            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${todayPercentage}%` }}
              ></div>
            </div>
          </section>

          {/* Due Now */}
          <section className="sessions-card" style={{ marginBottom: "25px" }}>
            <h2>Due Now</h2>

            {dueNow.length === 0 ? (
              <p>No sessions due at this minute.</p>
            ) : (
              dueNow.map(renderSession)
            )}
          </section>

          {/* Overdue */}
          <section className="sessions-card" style={{ marginBottom: "25px" }}>
            <h2>Overdue Sessions</h2>

            {overdue.length === 0 ? (
              <p>No overdue sessions. Great job!</p>
            ) : (
              overdue.map(renderSession)
            )}
          </section>

          {/* Today's Sessions */}
          <section className="sessions-card" style={{ marginBottom: "25px" }}>
            <h2>Today's Sessions</h2>

            {todaySessions.length === 0 ? (
              <div className="empty-state">
                <p>No study sessions scheduled for today.</p>
              </div>
            ) : (
              todaySessions.map(renderSession)
            )}
          </section>

          {/* All Sessions */}
          <section className="sessions-card">
            <div className="sessions-heading">
              <h2>My Study Sessions</h2>

              <Link to="/sessions/new">+ Add Session</Link>
            </div>

            {sessions.length === 0 ? (
              <div className="empty-state">
                <h3>No sessions yet!</h3>
                <p>
                  Start your learning journey by adding a study session.
                </p>

                <Link to="/sessions/new" className="add-button">
                  Create First Session
                </Link>
              </div>
            ) : (
              sessions.map(renderSession)
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default Dashboard;