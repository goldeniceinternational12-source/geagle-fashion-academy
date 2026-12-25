
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function InstructorMaterials() {
  const token = sessionStorage.getItem("geagle_instructor_token");

  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fileInputKey, setFileInputKey] = useState(0);

  useEffect(() => {
    async function loadCourses() {
      try {
        const response = await fetch(`${API}/materials/courses`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load courses.");
        }

        setCourses(data.courses || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadCourses();
  }, [token]);

  async function uploadMaterial(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!file || !courseId || !title.trim()) {
      setError("Please complete all required fields.");
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      setError("File must not exceed 100 MB.");
      return;
    }

    setUploading(true);

    try {
      const uploadRequest = await fetch(`${API}/materials/upload-url`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          courseId,
          contentType: file.type,
          size: file.size
        })
      });

      const uploadData = await uploadRequest.json();

      if (!uploadRequest.ok || !uploadData.success) {
        throw new Error(uploadData.message || "Unable to prepare upload.");
      }

      const blobResponse = await fetch(uploadData.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file
      });

      if (!blobResponse.ok) {
        throw new Error("File upload failed. Please try again.");
      }

      const completeResponse = await fetch(`${API}/materials/complete`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          uploadIntent: uploadData.uploadIntent
        })
      });

      const completeData = await completeResponse.json();

      if (!completeResponse.ok || !completeData.success) {
        throw new Error(
          completeData.message || "Unable to save uploaded material."
        );
      }

      setMessage("Material shared with enrolled students successfully.");
      setTitle("");
      setDescription("");
      setFile(null);
      setFileInputKey((key) => key + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  if (loading) {
    return <p className="p-4">Loading courses...</p>;
  }

  return (
    <div className="space-y-5">
      <p className="text-gray-600">
        Upload teaching materials for students enrolled in your courses.
      </p>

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

      <form onSubmit={uploadMaterial} className="space-y-5">
        <div>
          <label className="mb-2 block font-medium">Material title</label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Introduction to Pattern Cutting"
            className="w-full rounded-lg border p-3"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">Course</label>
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
            <p className="mt-2 text-sm text-amber-700">
              No courses are assigned to your account yet.
            </p>
          )}
        </div>

        <div>
          <label className="mb-2 block font-medium">Description</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the learning material..."
            className="w-full rounded-lg border p-3"
          />
        </div>

        <div>
          <label className="mb-2 block font-medium">
            Upload picture, PDF or video
          </label>
          <input
            key={fileInputKey}
            type="file"
            required
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif,application/pdf,video/mp4,video/webm,video/quicktime,video/x-msvideo,video/mpeg,video/ogg"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full rounded-lg border p-3"
          />
          <p className="mt-2 text-sm text-gray-500">
            Maximum file size: 100 MB.
          </p>
          {file && (
            <p className="mt-2 text-sm text-gray-700">
              Selected: {file.name}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={uploading || courses.length === 0}
          className="rounded-lg bg-[#6D1538] px-6 py-3 font-semibold text-white disabled:opacity-50"
        >
          {uploading ? "Uploading..." : "Share Material with Students"}
        </button>
      </form>
    </div>
  );
}
