import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export default function InstructorInterviewPortal() {
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(
    sessionStorage.getItem("geagle_instructor_user") || "null"
  );

  async function load() {
    const token = sessionStorage.getItem("geagle_instructor_token");

    if (!token) {
      navigate("/instructor/login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API}/interviews/mine`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load interviews.");
      }

      setInterviews(data.interviews || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function logout() {
    sessionStorage.removeItem("geagle_instructor_token");
    sessionStorage.removeItem("geagle_instructor_user");
    navigate("/instructor/login");
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] p-5 md:p-10">
      <div className="mx-auto max-w-4xl space-y-6">

        <header className="rounded-2xl bg-[#6D1538] p-6 text-white">
          <h1 className="text-3xl font-bold">
            Instructor Interview Portal
          </h1>
          <p className="mt-2">Welcome, {user?.fullName || "Instructor"}</p>
          <p className="mt-2">Account status: Pending approval</p>
        </header>

        <section className="rounded-2xl bg-white p-6 shadow">
          <h2 className="text-2xl font-bold text-[#6D1538]">
            My Interview Invitations
          </h2>

          <p className="mt-2 text-gray-600">
            Your full instructor dashboard will become available
            after administrator approval.
          </p>

          <div className="my-5 flex flex-wrap gap-3">
            <button onClick={load}
              className="rounded-lg bg-[#6D1538] px-4 py-2 text-white">
              Refresh Invitations
            </button>

            <button onClick={logout}
              className="rounded-lg border px-4 py-2">
              Logout
            </button>
          </div>

          {loading && <p>Loading interviews...</p>}

          {error && (
            <p className="rounded-lg bg-red-100 p-3 text-red-800">
              {error}
            </p>
          )}

          {!loading && !error && interviews.length === 0 && (
            <p className="rounded-lg bg-amber-100 p-4">
              No interview has been scheduled yet.
              Please check again later.
            </p>
          )}

          {interviews.map(item => (
            <article key={item.id}
              className="mb-4 space-y-3 rounded-xl border p-5">

              <h3 className="text-xl font-bold">{item.title}</h3>

              {item.description && <p>{item.description}</p>}

              <p>
                Date and time:{" "}
                {new Date(item.scheduledAt).toLocaleString("en-NG")}
              </p>

              <p>Duration: {item.duration} minutes</p>
              <p>Status: <strong>{item.status}</strong></p>

              {item.status === "SCHEDULED" && item.meetingUrl && (
                <a href={item.meetingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-lg bg-[#6D1538] px-5 py-3 text-white">
                  Join Video Interview
                </a>
              )}
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}