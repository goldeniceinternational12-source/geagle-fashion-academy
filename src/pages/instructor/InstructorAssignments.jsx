import { useCallback, useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function InstructorAssignments() {
  const token = sessionStorage.getItem("geagle_instructor_token");

  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [courseId, setCourseId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  const request = async (path, options = {}) => {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: { ...headers, ...(options.headers || {}) },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || data.error || "Request failed.");
    }

    return data;
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [courseData, assignmentData] = await Promise.all([
        request("/instructor/courses"),
        request("/instructor/assignments"),
      ]);

      setCourses(Array.isArray(courseData) ? courseData : courseData.courses || []);
      setAssignments(
        Array.isArray(assignmentData)
          ? assignmentData
          : assignmentData.assignments || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const createAssignment = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await request("/instructor/assignments", {
        method: "POST",
        body: JSON.stringify({
          title,
          instructions,
          courseId,
          dueDate: dueDate || null,
        }),
      });

      setTitle("");
      setInstructions("");
      setCourseId("");
      setDueDate("");
      setMessage("Assignment created successfully.");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const openSubmissions = async (assignment) => {
    setSelectedAssignment(assignment);
    setSubmissions([]);
    setError("");
    setMessage("");

    try {
      const data = await request(
        `/instructor/assignments/${assignment.id}/submissions`
      );

      setSubmissions(
        Array.isArray(data) ? data : data.submissions || []
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const gradeSubmission = async (submissionId, grade, feedback) => {
    setError("");
    setMessage("");

    try {
      await request(`/instructor/submissions/${submissionId}/grade`, {
        method: "PATCH",
        body: JSON.stringify({
          grade: Number(grade),
          feedback,
        }),
      });

      setMessage("Submission graded successfully.");

      if (selectedAssignment) {
        await openSubmissions(selectedAssignment);
      }
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteAssignment = async (id) => {
    if (!window.confirm("Are you sure you want to delete this assignment?")) {
      return;
    }

    setError("");
    setMessage("");

    try {
      await request(`/instructor/assignments/${id}`, {
        method: "DELETE",
      });

      if (selectedAssignment?.id === id) {
        setSelectedAssignment(null);
        setSubmissions([]);
      }

      setMessage("Assignment deleted.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="p-6 text-gray-600">Loading assignments...</div>;
  }

  return (
    <div className="space-y-8">
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-red-700">{error}</div>
      )}

      {message && (
        <div className="rounded-lg bg-green-50 p-4 text-green-700">
          {message}
        </div>
      )}

      <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-xl font-bold text-[#6D1538]">
          Create a New Assignment
        </h3>

        <form onSubmit={createAssignment} className="space-y-4">
          <div>
            <label className="mb-1 block font-medium">Assignment title</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="e.g. Basic Fashion Illustration"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Course</label>
            <select
              required
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full rounded-lg border p-3"
            >
              <option value="">Select a course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>
            {courses.length === 0 && (
              <p className="mt-1 text-sm text-amber-700">
                No courses are assigned to your instructor account yet.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block font-medium">Instructions</label>
            <textarea
              required
              rows={5}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full rounded-lg border p-3"
              placeholder="Explain what students must do..."
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Due date (optional)</label>
            <input
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border p-3"
            />
          </div>

          <button
            type="submit"
            disabled={saving || courses.length === 0}
            className="rounded-lg bg-[#6D1538] px-6 py-3 font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Creating..." : "Create Assignment"}
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-xl font-bold text-[#6D1538]">
            My Assignments ({assignments.length})
          </h3>
          <button
            onClick={loadData}
            className="rounded-lg border px-4 py-2 text-sm font-medium"
          >
            Refresh
          </button>
        </div>

        {assignments.length === 0 ? (
          <p className="text-gray-500">You have not created any assignments yet.</p>
        ) : (
          <div className="space-y-3">
            {assignments.map((assignment) => (
              <div
                key={assignment.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border p-4"
              >
                <div>
                  <h4 className="font-bold text-gray-900">{assignment.title}</h4>
                  <p className="text-sm text-gray-600">
                    Course: {assignment.course?.title || "Course"}
                  </p>
                  <p className="text-sm text-gray-500">
                    Submissions: {assignment._count?.submissions ?? 0}
                  </p>
                  {assignment.dueDate && (
                    <p className="text-sm text-gray-500">
                      Due: {new Date(assignment.dueDate).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => openSubmissions(assignment)}
                    className="rounded-lg bg-[#6D1538] px-4 py-2 text-sm font-semibold text-white"
                  >
                    View Submissions
                  </button>
                  <button
                    onClick={() => deleteAssignment(assignment.id)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedAssignment && (
        <section className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-xl font-bold text-[#6D1538]">
                Student Submissions
              </h3>
              <p className="text-gray-600">{selectedAssignment.title}</p>
            </div>
            <button
              onClick={() => setSelectedAssignment(null)}
              className="rounded-lg border px-4 py-2"
            >
              Close
            </button>
          </div>

          {submissions.length === 0 ? (
            <p className="text-gray-500">No students have submitted this assignment yet.</p>
          ) : (
            <div className="space-y-5">
              {submissions.map((submission) => (
                <SubmissionCard
                  key={submission.id}
                  submission={submission}
                  onGrade={gradeSubmission}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function SubmissionCard({ submission, onGrade }) {
  const [grade, setGrade] = useState(submission.grade ?? "");
  const [feedback, setFeedback] = useState(submission.feedback || "");

  return (
    <div className="rounded-lg border p-4">
      <h4 className="font-bold">
        {submission.student?.fullName || submission.student?.email || "Student"}
      </h4>
      <p className="text-sm text-gray-500">
        Submitted: {new Date(submission.submittedAt).toLocaleString()}
      </p>

      <div className="my-4 whitespace-pre-wrap rounded-lg bg-gray-50 p-4 text-gray-800">
        {submission.answer || "No written answer provided."}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onGrade(submission.id, grade, feedback);
        }}
        className="grid gap-3 md:grid-cols-2"
      >
        <div>
          <label className="mb-1 block text-sm font-medium">Grade (0–100)</label>
          <input
            type="number"
            min="0"
            max="100"
            required
            value={grade}
            onChange={(e) => setGrade(e.target.value)}
            className="w-full rounded-lg border p-3"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Feedback</label>
          <input
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            className="w-full rounded-lg border p-3"
            placeholder="Feedback for the student"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-[#6D1538] px-5 py-3 font-semibold text-white md:col-span-2"
        >
          Save Grade and Feedback
        </button>
      </form>
    </div>
  );
}
