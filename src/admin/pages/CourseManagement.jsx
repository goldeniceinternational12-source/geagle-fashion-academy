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

export default function CourseManagement() {
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [instructorId, setInstructorId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState("");
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);

      const [courseData, instructorData] = await Promise.all([
        request("/courses"),
        request("/instructors")
      ]);

      setCourses(courseData.courses || []);
      setInstructors(
        (instructorData.instructors || []).filter(
          item => item.approval === "APPROVED"
        )
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function createCourse(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!title.trim() || !description.trim() ||
        price === "" || !instructorId) {
      setError("Please complete all course details.");
      return;
    }

    try {
      setSaving(true);

      const data = await request("/courses", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          price,
          instructorId
        })
      });

      setMessage(data.message || "Course created successfully.");
      setTitle("");
      setDescription("");
      setPrice("");
      setInstructorId("");

      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function startEditing(course) {
    setMessage("");
    setError("");
    setEditingId(course.id);
    setEditPrice(String(course.price ?? ""));
  }

  async function updateFee(e, id) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (editPrice.trim() === "" ||
        !Number.isFinite(Number(editPrice)) ||
        Number(editPrice) < 0 ||
        Number(editPrice) > 9999999999.99) {
      setError("Please enter a valid course fee.");
      return;
    }

    try {
      setUpdating(true);

      const data = await request(`/courses/${id}/fee`, {
        method: "PATCH",
        body: JSON.stringify({
          price: Number(editPrice)
        })
      });

      setCourses(current =>
        current.map(course =>
          course.id === id
            ? { ...course, price: data.course.price }
            : course
        )
      );

      setEditingId(null);
      setEditPrice("");
      setMessage("Course fee updated successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div>
      <p className="section-label">Administration</p>
      <h1 className="section-title mt-2">
        Course Management
      </h1>

      {message && (
        <p className="mt-4 text-green-700">{message}</p>
      )}

      {error && (
        <p className="mt-4 text-red-600">{error}</p>
      )}

      <form
        onSubmit={createCourse}
        className="panel mt-8 space-y-4"
      >
        <h2 className="text-xl font-bold text-burgundy">
          Create New Course
        </h2>

        <label className="block">
          Course Title
          <input
            className="mt-2 w-full rounded-lg border p-3"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
        </label>

        <label className="block">
          Course Description
          <textarea
            className="mt-2 w-full rounded-lg border p-3"
            rows="4"
            value={description}
            onChange={e => setDescription(e.target.value)}
            required
          />
        </label>

        <label className="block">
          Course Fee (NGN)
          <input
            type="number"
            min="0"
            max="9999999999.99"
            step="0.01"
            className="mt-2 w-full rounded-lg border p-3"
            value={price}
            onChange={e => setPrice(e.target.value)}
            required
          />
        </label>

        <label className="block">
          Assign Instructor
          <select
            className="mt-2 w-full rounded-lg border p-3"
            value={instructorId}
            onChange={e => setInstructorId(e.target.value)}
            required
          >
            <option value="">Select instructor</option>

            {instructors.map(instructor => (
              <option
                key={instructor.id}
                value={instructor.id}
              >
                {instructor.fullName} - {instructor.email}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-burgundy px-5 py-3 text-white"
        >
          {saving ? "Creating..." : "Create Course"}
        </button>
      </form>

      <section className="panel mt-8 space-y-4">
        <h2 className="text-xl font-bold text-burgundy">
          Existing Courses
        </h2>

        {loading ? (
          <p>Loading courses...</p>
        ) : courses.length === 0 ? (
          <p>No courses available.</p>
        ) : (
          courses.map(course => (
            <article
              key={course.id}
              className="space-y-3 rounded-xl border p-4"
            >
              <h3 className="text-lg font-bold">
                {course.title}
              </h3>

              <p>
                Instructor:{" "}
                {course.instructor?.fullName || "Unassigned"}
              </p>

              {course.description && (
                <p>{course.description}</p>
              )}

              <p className="font-semibold">
                Fee: NGN{" "}
                {Number(course.price ?? 0).toLocaleString()}
              </p>

              {editingId === course.id ? (
                <form
                  onSubmit={e => updateFee(e, course.id)}
                  className="space-y-3"
                >
                  <label className="block">
                    New Course Fee (NGN)
                    <input
                      type="number"
                      min="0"
                      max="9999999999.99"
                      step="0.01"
                      value={editPrice}
                      onChange={e =>
                        setEditPrice(e.target.value)
                      }
                      className="mt-2 w-full rounded-lg border p-3"
                      required
                    />
                  </label>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={updating}
                      className="rounded-lg bg-burgundy px-4 py-2 text-white"
                    >
                      {updating ? "Saving..." : "Save Fee"}
                    </button>

                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => setEditingId(null)}
                      className="rounded-lg border px-4 py-2"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => startEditing(course)}
                  className="rounded-lg bg-burgundy px-4 py-2 text-white"
                >
                  Edit Fee
                </button>
              )}
            </article>
          ))
        )}
      </section>
    </div>
  );
}
