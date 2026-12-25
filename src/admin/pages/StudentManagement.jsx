import { useEffect, useState } from "react";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(path, options = {}) {
  const token = sessionStorage.getItem("geagle_admin_token");

  const response = await fetch(`${API_URL}/admin${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "Request failed.");
  }

  return data;
}

export default function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [courseId, setCourseId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const [studentData, courseData] = await Promise.all([
        request("/students"),
        request("/courses")
      ]);

      setStudents(studentData.students || []);
      setCourses(courseData.courses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function enrolStudent(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!studentId || !courseId) {
      setError("Select a student and a course.");
      return;
    }

    try {
      setSaving(true);

      const data = await request("/enrolments", {
        method: "POST",
        body: JSON.stringify({ studentId, courseId })
      });

      setMessage(data.message || "Student enrolled successfully.");
      setCourseId("");
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const selectedStudent = students.find(
    student => student.id === studentId
  );

  const enrolledIds = new Set(
    (selectedStudent?.enrolments || []).map(item => item.courseId)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-burgundy">
          Student Management
        </h1>
        <p className="text-gray-600 mt-2">
          Manage registered students and course enrolments.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="panel">
          <p className="text-gray-600">Registered Students</p>
          <strong className="text-3xl text-burgundy">
            {students.length}
          </strong>
        </div>

        <div className="panel">
          <p className="text-gray-600">Available Courses</p>
          <strong className="text-3xl text-burgundy">
            {courses.length}
          </strong>
        </div>
      </div>

      {message && (
        <p className="text-green-700 bg-green-50 p-3 rounded">
          {message}
        </p>
      )}

      {error && (
        <p className="text-red-700 bg-red-50 p-3 rounded">
          {error}
        </p>
      )}

      <div className="panel">
        <h2 className="text-xl font-bold mb-4">
          Enrol Student in a Course
        </h2>

        <form onSubmit={enrolStudent} className="space-y-4">
          <div>
            <label className="block font-semibold mb-2">
              Select Student
            </label>

            <select
              className="block w-full rounded-lg border-2 border-gray-300 bg-white text-gray-900 px-4 py-3"
              value={studentId}
              onChange={e => {
                setStudentId(e.target.value);
                setCourseId("");
                setMessage("");
                setError("");
              }}
              required
            >
              <option value="">Choose a student</option>

              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.fullName} - {student.email}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold mb-2">
              Select Course
            </label>

            <select
              className="block w-full rounded-lg border-2 border-gray-300 bg-white text-gray-900 px-4 py-3"
              value={courseId}
              onChange={e => setCourseId(e.target.value)}
              disabled={!studentId}
              required
            >
              <option value="">Choose a course</option>

              {courses.map(course => (
                <option
                  key={course.id}
                  value={course.id}
                  disabled={enrolledIds.has(course.id)}
                >
                  {course.title}
                  {enrolledIds.has(course.id) ? " (Already enrolled)" : ""}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="block w-full rounded-lg px-6 py-3 font-bold text-white bg-purple-700 hover:bg-purple-800 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={loading || saving || !studentId || !courseId}
          >
            {saving ? "Enrolling..." : "Enrol Student"}
          </button>
        </form>
      </div>

      <div className="panel">
        <h2 className="text-xl font-bold mb-4">
          Registered Students
        </h2>

        {loading ? (
          <p>Loading students...</p>
        ) : students.length === 0 ? (
          <p className="text-gray-600">
            No registered students found.
          </p>
        ) : (
          <div className="space-y-4">
            {students.map(student => (
              <div
                key={student.id}
                className="border rounded-lg p-4 space-y-2"
              >
                <h3 className="font-bold text-lg">
                  {student.fullName}
                </h3>

                <p className="text-gray-600">{student.email}</p>
                <p>Phone: {student.phone || "Not provided"}</p>
                <p>Approval: {student.approval}</p>

                <p className="font-semibold">
                  Enrolled Courses:
                </p>

                {student.enrolments?.length ? (
                  <ul className="list-disc pl-5">
                    {student.enrolments.map(item => (
                      <li key={item.id}>{item.course.title}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-500">
                    No enrolled courses.
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}