
const RADIUS = 46;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function ProgressSummary({ sessions = [] }) {
  // Total number of study sessions
  const total = sessions.length;

  // Completed sessions
  const completed = sessions.filter(
    (s) => s.status === "Completed"
  );

  // Pending sessions
  const pending = total - completed.length;

  // Total completed study minutes
  const minutesDone = completed.reduce(
    (sum, s) => sum + Number(s.duration || 0),
    0
  );

  // Total planned study minutes
  const minutesPlanned = sessions.reduce(
    (sum, s) => sum + Number(s.duration || 0),
    0
  );

  // Completion percentage
  const percent =
    total === 0
      ? 0
      : Math.round((completed.length / total) * 100);

  const offset =
    CIRCUMFERENCE - (percent / 100) * CIRCUMFERENCE;

  return (
    <div className="progress-today">
      <h2>Today's Progress</h2>

      <div className="ring-wrap">
        <svg viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            className="ring-bg"
          />

          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            className="ring-progress"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            transform="rotate(-90 60 60)"
          />
        </svg>

        <div className="ring-text">
          <strong>{percent}%</strong>
          <span>Completed</span>
        </div>
      </div>

      <div className="progress-details">
        <p>Total Sessions: {total}</p>
        <p>Completed: {completed.length}</p>
        <p>Pending: {pending}</p>
        <p>Minutes Completed: {minutesDone}</p>
        <p>Minutes Planned: {minutesPlanned}</p>
      </div>
    </div>
  );
}