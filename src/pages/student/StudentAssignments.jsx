import { useCallback, useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function StudentAssignments({ token }) {
  const [assignments, setAssignments] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState("");

  const request = async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || data.error || "Request failed.");
    }

    return data;
  };

  const loadAssignments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await request("/student/assignments");
      setAssignments(
        Array.isArray(data) ? data : data.assignments || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadAssignments();
  }, [loadAssignments]);

  const submitAnswer = async (assignmentId) => {
    const answer = (answers[assignmentId] || "").trim();

    if (!answer) {
      setError("Please enter your answer before submitting.");
      return;
    }

    setSubmitting(assignmentId);
    setError("");
    setMessage("");

    try {
      await request(`/student/assignments/${assignmentId}/submit`, {
        method: "POST",
        body: JSON.stringify({ answer }),
      });

      setMessage("Your assignment has been submitted successfully.");
      await loadAssignments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting("");
    }
  };

  if (loading) {
    return <div className="rounded-xl bg-white p-6">Loading your assignments...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#650c2b]">
            My Assignments
          </h2>
          <p className="mt-1 text-gray-600">
            Complete your coursework and submit your answers here.
          </p>
        </div>

        <button
          onClick={loadAssignments}
          className="rounded-lg border border-gray-300 px-4 py-2"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg bg-green-50 p-4 text-green-700">
          {message}
        </div>
      )}

      {assignments.length === 0 ? (
        <section className="rounded-xl border border-[#eee4d8] bg-white p-8 text-center">
          <h3 className="text-lg font-bold text-[#650c2b]">
            No assignments available
          </h3>
          <p className="mt-2 text-gray-600">
            Assignments from your instructors will appear here.
          </p>
        </section>
      ) : (
        <div className="space-y-5">
          {assignments.map((assignment) => {
            const submission =
              assignment.submissions?.[0] ||
              assignment.submission ||
              null;

            const expired =
              assignment.dueDate &&
              new Date(assignment.dueDate).getTime() < Date.now();

            return (
              <section
                key={assignment.id}
                className="rounded-xl border border-[#eee4d8] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-bold text-[#650c2b]">
                      {assignment.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600">
                      Course: {assignment.course?.title || "Your course"}
                    </p>
                  </div>

                  <span className={`rounded-full px-3 py-1 text-sm ${
                    submission
                      ? "bg-green-100 text-green-800"
                      : expired
                        ? "bg-red-100 text-red-700"
                        : "bg-amber-100 text-amber-800"
                  }`}>
                    {submission ? "Submitted" : expired ? "Past due" : "Pending"}
                  </span>
                </div>

                <div className="my-5 whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-gray-800">
                  {assignment.instructions}
                </div>

                {assignment.dueDate && (
                  <p className="mb-4 text-sm text-gray-600">
                    Due: {new Date(assignment.dueDate).toLocaleString()}
                  </p>
                )}

                {submission ? (
                  <div className="space-y-3 rounded-lg border border-green-200 bg-green-50 p-4">
                    <h4 className="font-semibold text-green-900">
                      Your submission
                    </h4>
                    <p className="whitespace-pre-wrap text-gray-800">
                      {submission.answer || "No written answer recorded."}
                    </p>

                    {submission.grade !== null &&
                      submission.grade !== undefined && (
                        <p className="font-bold text-green-900">
                          Grade: {Number(submission.grade)}/100
                        </p>
                      )}

                    {submission.feedback && (
                      <div>
                        <p className="font-semibold text-green-900">
                          Instructor feedback
                        </p>
                        <p className="text-gray-700">{submission.feedback}</p>
                      </div>
                    )}
                  </div>
                ) : expired ? (
                  <p className="text-sm text-red-600">
                    The submission deadline has passed.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <label className="block font-semibold text-gray-800">
                      Your answer
                    </label>

                    <textarea
                      rows={5}
                      value={answers[assignment.id] || ""}
                      onChange={(e) =>
                        setAnswers((previous) => ({
                          ...previous,
                          [assignment.id]: e.target.value,
                        }))
                      }
                      placeholder="Write your assignment answer here..."
                      className="w-full rounded-lg border border-gray-300 p-3"
                    />

                    <button
                      onClick={() => submitAnswer(assignment.id)}
                      disabled={submitting === assignment.id}
                      className="rounded-lg bg-[#650c2b] px-6 py-3 font-semibold text-white disabled:opacity-50"
                    >
                      {submitting === assignment.id
                        ? "Submitting..."
                        : "Submit Assignment"}
                    </button>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
