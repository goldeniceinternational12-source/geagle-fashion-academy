import { useState, useEffect } from "react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function MaterialViewer({ material, token }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  async function openMaterial() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/materials/${encodeURIComponent(material.id)}/file`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (!response.ok) {
        throw new Error("Unable to open this material.");
      }

      const blob = await response.blob();
      setUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err.message || "File access failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-4 space-y-3">
      {!url ? (
        <button
          type="button"
          onClick={openMaterial}
          disabled={loading}
          className="bg-[#650c2b] text-white px-5 py-2 rounded-lg disabled:opacity-50"
        >
          {loading ? "Loading..." : "Open Material"}
        </button>
      ) : (
        <>
          {material.type === "IMAGE" && (
            <img
              src={url}
              alt={material.title}
              className="max-w-full max-h-[600px] rounded-lg"
            />
          )}

          {material.type === "PDF" && (
            <iframe
              src={url}
              title={material.title}
              className="w-full h-[600px] border rounded-lg"
            />
          )}

          {material.type === "VIDEO" && (
            <video
              src={url}
              controls
              className="w-full max-h-[500px] rounded-lg"
            />
          )}

          <button
            type="button"
            onClick={() => setUrl("")}
            className="border px-4 py-2 rounded-lg"
          >
            Close Material
          </button>
        </>
      )}

      {error && (
        <p className="text-red-600 text-sm">{error}</p>
      )}
    </div>
  );
}