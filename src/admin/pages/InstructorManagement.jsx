import CourseAssignment from "./CourseAssignment";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function InstructorManagement() {
  const navigate = useNavigate();
  const [instructors, setInstructors] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);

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
    setLoading(true);
    setError("");
    try {
      const data = await request("/instructors");
      setInstructors(data.instructors || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function changeApproval(id, approval) {
    if (!window.confirm(`Set this instructor to ${approval}?`)) return;
    setNotice("");
    setError("");
    try {
      await request(`/instructors/${id}/approval`, {
        method: "PATCH",
        body: JSON.stringify({ approval })
      });
      setNotice(`Instructor ${approval.toLowerCase()}.`);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function schedule(id) {
    navigate(`/admin/interviews?participantId=${encodeURIComponent(id)}`);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="section-label">Administration</p>
        <h1 className="section-title mt-2">Instructor Management</h1>
        <p className="text-gray-600 mt-2">
          Review registrations and schedule instructor interviews.
        </p>
      </div>

      {error && <p className="bg-red-100 text-red-800 p-4 rounded-lg">{error}</p>}
      {notice && <p className="bg-green-100 text-green-800 p-4 rounded-lg">{notice}</p>}

      <button onClick={load} className="border rounded-lg px-4 py-2">
        Refresh Instructors
      </button>

      {loading && <p>Loading instructors...</p>}
      {!loading && instructors.length === 0 && <p>No instructors registered yet.</p>}

      {instructors.map(person => (
        <article key={person.id} className="panel space-y-3">
          {person.approval === "APPROVED" && (
            <CourseAssignment instructor={person} />
          )}

          <h2 className="text-xl font-bold text-burgundy">{person.fullName}</h2>
          <p>Email: {person.email}</p>
          <p>Phone: {person.phone || "Not provided"}</p>
          <p>Status: <strong>{person.approval}</strong></p>
          <p>Registered: {new Date(person.createdAt).toLocaleDateString("en-NG")}</p>

          <div className="flex flex-wrap gap-3">
            {person.approval !== "REJECTED" && (
              <button onClick={() => schedule(person.id)}
                className="bg-burgundy text-white px-4 py-2 rounded-lg">
                Schedule Interview
              </button>
            )}

            {person.approval === "PENDING" && (
              <>
                <button onClick={() => changeApproval(person.id, "APPROVED")}
                  className="bg-green-700 text-white px-4 py-2 rounded-lg">
                  Approve
                </button>
                <button onClick={() => changeApproval(person.id, "REJECTED")}
                  className="border border-red-600 text-red-700 px-4 py-2 rounded-lg">
                  Reject
                </button>
              </>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}