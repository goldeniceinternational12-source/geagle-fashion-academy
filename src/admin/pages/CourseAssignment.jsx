import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function CourseAssignment({ instructor }) {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function request(path, options = {}) {
    const token = sessionStorage.getItem("geagle_admin_token");
    const response = await fetch(`${API}/admin${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`
      }
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.message || "Request failed.");
    }
    return data;
  }

  async function load() {
    try {
      const data = await request("/courses");
      setCourses(data.courses || []);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => { load(); }, []);

  async function assign() {
    setError("");
    setMessage("");

    const course = courses.find(c => c.id === courseId);
    if (!course) {
      setError("Select a course first.");
      return;
    }

    if (course.instructorId !== instructor.id &&
        !window.confirm(
          "This will transfer the course from its current instructor. Continue?"
        )) return;

    setBusy(true);
    try {
      const data = await request(
        `/instructors/${encodeURIComponent(instructor.id)}/courses`,
        {
          method: "PATCH",
          body: JSON.stringify({ courseId })
        }
      );
      setMessage(data.message);
      setCourseId("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const assigned = courses.filter(
    c => c.instructorId === instructor.id
  );

  return (
    <section className="border-t pt-4 space-y-3">
      <h3 className="font-bold text-burgundy">
        Course Assignment
      </h3>

      <p>
        Assigned courses:{" "}
        {assigned.length
          ? assigned.map(c => c.title).join(", ")
          : "None"}
      </p>

      {courses.length === 0 ? (
        <p>No courses available. Create a course first.</p>
      ) : (
        <>
          <select
            value={courseId}
            onChange={e => setCourseId(e.target.value)}
            className="border rounded-lg p-3 w-full"
          >
            <option value="">Select a course</option>
            {courses.map(c => (
              <option key={c.id} value={c.id}>
                {c.title} — {c.instructor?.fullName || "Unknown"}
              </option>
            ))}
          </select>

          <button
            onClick={assign}
            disabled={busy || !courseId}
            className="bg-burgundy text-white px-4 py-2 rounded-lg disabled:opacity-50"
          >
            {busy ? "Assigning..." : "Assign Course"}
          </button>
        </>
      )}

      {message && <p className="text-green-700">{message}</p>}
      {error && <p className="text-red-700">{error}</p>}
    </section>
  );
}