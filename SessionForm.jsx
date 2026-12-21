
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const subjectTopics = {
  Mathematics: [
    "Number System",
    "Simplification",
    "Percentage",
    "Ratio and Proportion",
    "Average",
    "Profit and Loss",
    "Simple Interest",
    "Compound Interest",
    "Time and Work",
    "Time, Speed and Distance",
    "Mensuration",
    "Geometry",
    "Algebra",
    "Trigonometry",
    "Data Interpretation",
  ],

  "General English": [
    "Parts of Speech",
    "Tenses",
    "Articles",
    "Prepositions",
    "Subject-Verb Agreement",
    "Synonyms and Antonyms",
    "One Word Substitution",
    "Idioms and Phrases",
    "Error Spotting",
    "Reading Comprehension",
  ],

  Reasoning: [
    "Analogy",
    "Classification",
    "Number Series",
    "Alphabet Series",
    "Coding-Decoding",
    "Blood Relations",
    "Direction Sense",
    "Syllogism",
    "Venn Diagram",
    "Seating Arrangement",
    "Puzzles",
  ],

  Aptitude: [
    "Quantitative Aptitude",
    "Logical Aptitude",
    "Data Interpretation",
    "Arithmetic Problems",
    "Number Problems",
  ],

  "General Knowledge (GK)": [
    "Important Days",
    "Books and Authors",
    "Awards",
    "Sports",
    "Countries and Capitals",
    "National Symbols",
    "Important Organisations",
  ],

  "General Studies (GS)": [
    "Indian Polity",
    "Indian Geography",
    "Indian Economy",
    "General Science",
    "Physics",
    "Chemistry",
    "Biology",
    "Environment",
  ],

  History: [
    "Ancient Indian History",
    "Medieval Indian History",
    "Modern Indian History",
    "Indian Freedom Movement",
    "Important Historical Events",
  ],
};

function getToday() {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  return new Date(today.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function SessionForm({ onLogout }) {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    subject: "",
    topic: "",
    studyDate: getToday(),
    duration: "",
    reminderTime: "09:00",
    status: "Pending",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!id) return;

    const loadSession = async () => {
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

        const sessions = Array.isArray(data)
          ? data
          : data.sessions || [];

        const session = sessions.find((item) => item._id === id);

        if (!session) {
          throw new Error("Session not found");
        }

        setFormData({
          subject: session.subject || "",
          topic: session.topic || "",
          studyDate: session.studyDate
            ? session.studyDate.slice(0, 10)
            : session.date?.slice(0, 10) || getToday(),
          duration: session.duration || "",
          reminderTime: session.reminderTime || "09:00",
          status: session.status || "Pending",
        });
      } catch (err) {
        setError(err.message);
      }
    };

    loadSession();
  }, [id, token]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "subject" ? { topic: "" } : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.subject || !formData.topic) {
      setError("Please select a subject and topic.");
      return;
    }

    if (!formData.duration || Number(formData.duration) <= 0) {
      setError("Duration must be greater than zero.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        id
          ? `http://localhost:5000/api/sessions/${id}`
          : "http://localhost:5000/api/sessions",
        {
          method: id ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...formData,
            duration: Number(formData.duration),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save session");
      }

      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "650px", margin: "30px auto", padding: "20px" }}>
      <h2>{id ? "Edit Study Session" : "Add Study Session"}</h2>

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "15px" }}>
          <label>Subject</label>
          <select
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            required
            style={{ display: "block", width: "100%", padding: "10px" }}
          >
            <option value="">Select Subject</option>
            {Object.keys(subjectTopics).map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Topic</label>
          <select
            name="topic"
            value={formData.topic}
            onChange={handleChange}
            required
            disabled={!formData.subject}
            style={{ display: "block", width: "100%", padding: "10px" }}
          >
            <option value="">Select Topic</option>
            {(subjectTopics[formData.subject] || []).map((topic) => (
              <option key={topic} value={topic}>
                {topic}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Study Date</label>
          <input
            type="date"
            name="studyDate"
            value={formData.studyDate}
            onChange={handleChange}
            required
            style={{ display: "block", width: "100%", padding: "10px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Duration (Minutes)</label>
          <input
            type="number"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            min="1"
            max="1440"
            placeholder="Enter study duration"
            required
            style={{ display: "block", width: "100%", padding: "10px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Reminder Time</label>
          <input
            type="time"
            name="reminderTime"
            value={formData.reminderTime}
            onChange={handleChange}
            required
            style={{ display: "block", width: "100%", padding: "10px" }}
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            style={{ display: "block", width: "100%", padding: "10px" }}
          >
            <option value="Pending">Pending</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{ padding: "12px 20px", cursor: "pointer" }}
        >
          {loading
            ? "Saving..."
            : id
            ? "Update Session"
            : "Save Session"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          style={{ padding: "12px 20px", marginLeft: "10px" }}
        >
          Cancel
        </button>
      </form>
    </div>
  );
}

export default SessionForm;