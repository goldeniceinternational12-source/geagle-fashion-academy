import { useEffect, useState } from "react";
import { CalendarDays, Video, RefreshCw } from "lucide-react";

const API = import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function InterviewManagement() {
  const [participants, setParticipants] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    title: "",
    participantId: new URLSearchParams(window.location.search).get("participantId") || "",
    scheduledAt: "",
    duration: 30,
    description: "",
    notes: "",
    result: "",
    status: "SCHEDULED"
  });

  async function request(path, options = {}) {
    const token = sessionStorage.getItem("geagle_admin_token");

    const response = await fetch(`${API}/interviews${path}`, {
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
    setError("");

    try {
      const [p, i] = await Promise.all([
        request("/participants"),
        request("")
      ]);

      setParticipants(p.participants);
      setInterviews(i.interviews);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function update(key, value) {
    setForm(previous => ({ ...previous, [key]: value }));
  }

  function reset() {
    setEditing(null);
    setForm({
      title: "",
      participantId: new URLSearchParams(window.location.search).get("participantId") || "",
      scheduledAt: "",
      duration: 30,
      description: "",
      notes: "",
      result: "",
      status: "SCHEDULED"
    });
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");

    try {
      const scheduledAt = new Date(form.scheduledAt).toISOString();

      const payload = editing
        ? {
            scheduledAt,
            duration: Number(form.duration),
            status: form.status,
            notes: form.notes,
            result: form.result
          }
        : {
            title: form.title,
            participantId: form.participantId,
            scheduledAt,
            duration: Number(form.duration),
            description: form.description
          };

      await request(editing ? `/${editing}` : "", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(payload)
      });

      setNotice(editing ? "Interview updated." : "Interview scheduled.");
      reset();
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function edit(item) {
    const date = new Date(item.scheduledAt);
    const local = new Date(
      date.getTime() - date.getTimezoneOffset() * 60000
    ).toISOString().slice(0, 16);

    setEditing(item.id);
    setForm({
      title: item.title,
      participantId: item.participantId,
      scheduledAt: local,
      duration: item.duration,
      description: item.description || "",
      notes: item.notes || "",
      result: item.result || "",
      status: item.status
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function cancel(item) {
    if (!window.confirm("Cancel this interview?")) return;

    setError("");
    setNotice("");

    try {
      await request(`/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "CANCELLED" })
      });

      setNotice("Interview cancelled.");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  const input = "form-input w-full";
  const button = "bg-burgundy text-white px-4 py-2 rounded-lg";

  return (
    <div className="space-y-6">
      <div>
        <p className="section-label">Administration</p>
        <h1 className="section-title mt-2">Interview Management</h1>
        <p className="text-gray-600 mt-2">
          Schedule and manage online video interviews.
        </p>
      </div>

      {error && (
        <p className="bg-red-100 text-red-800 p-4 rounded-lg">{error}</p>
      )}

      {notice && (
        <p className="bg-green-100 text-green-800 p-4 rounded-lg">
          {notice}
        </p>
      )}

      <form onSubmit={save} className="panel space-y-4">
        <h2 className="text-xl font-bold text-burgundy">
          {editing ? "Update Interview" : "Schedule Interview"}
        </h2>

        <label className="block">
          Interview title
          <input className={input} required
            disabled={!!editing}
            value={form.title}
            onChange={e => update("title", e.target.value)}
          />
        </label>

        <label className="block">
          Participant
          <select className={input} required
            disabled={!!editing}
            value={form.participantId}
            onChange={e => update("participantId", e.target.value)}
          >
            <option value="">Select student or instructor</option>
            {participants.map(p => (
              <option key={p.id} value={p.id}>
                {p.fullName} — {p.role} — {p.email}
              </option>
            ))}
          </select>
        </label>

        <div className="grid md:grid-cols-2 gap-4">
          <label>
            Date and time
            <input className={input} type="datetime-local" required
              value={form.scheduledAt}
              onChange={e => update("scheduledAt", e.target.value)}
            />
          </label>

          <label>
            Duration (minutes)
            <input className={input} type="number" min="1" max="480"
              required value={form.duration}
              onChange={e => update("duration", e.target.value)}
            />
          </label>
        </div>

        <label className="block">
          Description
          <textarea className={input} rows="3"
            disabled={!!editing}
            value={form.description}
            onChange={e => update("description", e.target.value)}
          />
        </label>

        {editing && (
          <>
            <label className="block">
              Status
              <select className={input} value={form.status}
                onChange={e => update("status", e.target.value)}
              >
                {["SCHEDULED", "COMPLETED", "CANCELLED", "PASSED", "FAILED"]
                  .map(s => <option key={s}>{s}</option>)}
              </select>
            </label>

            <label className="block">
              Admin notes
              <textarea className={input} value={form.notes}
                onChange={e => update("notes", e.target.value)}
              />
            </label>

            <label className="block">
              Result
              <input className={input} value={form.result}
                onChange={e => update("result", e.target.value)}
              />
            </label>
          </>
        )}

        <div className="flex flex-wrap gap-3">
          <button className={button} disabled={busy}>
            {busy ? "Saving..." : editing ? "Save Changes" : "Schedule Interview"}
          </button>

          {editing && (
            <button type="button" onClick={reset}
              className="border rounded-lg px-4 py-2">
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <section className="panel space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-burgundy">
            Interview Records
          </h2>
          <button type="button" onClick={load} className={button}>
            <RefreshCw size={16} />
          </button>
        </div>

        {interviews.length === 0 && (
          <p>No interviews scheduled yet.</p>
        )}

        {interviews.map(item => (
          <article key={item.id} className="border rounded-xl p-4 space-y-2">
            <h3 className="text-lg font-bold text-burgundy">{item.title}</h3>
            <p>{item.participant?.fullName} — {item.participant?.role}</p>
            <p>{item.participant?.email}</p>
            <p className="flex items-center gap-2">
              <CalendarDays size={17} />
              {new Date(item.scheduledAt).toLocaleString("en-NG")}
            </p>
            <p>Duration: {item.duration} minutes</p>
            <p>Status: <strong>{item.status}</strong></p>
            <p>{item.description}</p>
            <p>Result: {item.result || "Not recorded"}</p>
            <p>Notes: {item.notes || "None"}</p>

            <div className="flex flex-wrap gap-3 pt-2">
              <button type="button" onClick={() => edit(item)}
                className={button}>Edit Interview</button>

              {item.status === "SCHEDULED" && (
                <>
                  <a href={item.meetingUrl} target="_blank"
                    rel="noopener noreferrer"
                    className="bg-green-700 text-white rounded-lg px-4 py-2 flex items-center gap-2">
                    <Video size={18} /> Join Video Call
                  </a>

                  <button type="button" onClick={() => cancel(item)}
                    className="border border-red-600 text-red-700 rounded-lg px-4 py-2">
                    Cancel Interview
                  </button>
                </>
              )}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}