
import { useEffect, useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const money = (value) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN"
  }).format(Number(value || 0));

export default function StudentPayments({ courses = [], token }) {
  const [settings, setSettings] = useState(null);
  const [payments, setPayments] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [reference, setReference] = useState("");
  const [receipt, setReceipt] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selected = courses.find((c) => c.id === courseId);

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...options.headers
      }
    });

    const data = await response.json();

    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Payment request failed.");
    }

    return data;
  }

  async function load() {
    setLoading(true);
    setError("");

    try {
      const [s, p] = await Promise.all([
        request("/payments/student/settings"),
        request("/payments/student")
      ]);

      setSettings(s.settings);
      setPayments(p.payments || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function submit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!receipt || !courseId || !reference.trim()) {
      setError("Select a course, enter your reference and attach your receipt.");
      return;
    }

    if (receipt.size > 5 * 1024 * 1024) {
      setError("Receipt must not exceed 5 MB.");
      return;
    }

    setBusy(true);

    try {
      const upload = await request("/payments/student/upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          reference: reference.trim(),
          contentType: receipt.type,
          size: receipt.size
        })
      });

      const blobResponse = await fetch(upload.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": receipt.type },
        body: receipt
      });

      if (!blobResponse.ok) {
        throw new Error("Receipt upload failed. Please try again.");
      }

      await request("/payments/student/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uploadIntent: upload.uploadIntent
        })
      });

      setMessage("Receipt submitted. Awaiting administrator verification.");
      setCourseId("");
      setReference("");
      setReceipt(null);
      setFileKey((k) => k + 1);

      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="bg-[#650c2b] text-white rounded-xl p-6">
        <h2 className="text-2xl font-bold text-[#e4bb64]">Course Payments</h2>
        <p className="mt-2">
          Transfer your course fee and submit your receipt for verification.
        </p>
      </section>

      {message && (
        <p className="bg-green-100 text-green-800 p-4 rounded-lg">
          {message}
        </p>
      )}

      {error && (
        <p className="bg-red-100 text-red-800 p-4 rounded-lg">
          {error}
        </p>
      )}

      {loading ? (
        <p>Loading payment information...</p>
      ) : (
        <>
          <section className="bg-white rounded-xl p-6 border border-[#eee4d8]">
            <h2 className="text-xl font-bold text-[#650c2b] mb-4">
              Bank Transfer Details
            </h2>

            {settings ? (
              <div className="space-y-2">
                <p><strong>Bank:</strong> {settings.bankName}</p>
                <p><strong>Account Name:</strong> {settings.accountName}</p>
                <p><strong>Account Number:</strong> {settings.accountNumber}</p>
              </div>
            ) : (
              <p>The academy has not configured bank details yet.</p>
            )}
          </section>

          {settings && (
            <form
              onSubmit={submit}
              className="bg-white rounded-xl p-6 border border-[#eee4d8] space-y-4"
            >
              <h2 className="text-xl font-bold text-[#650c2b]">
                Submit Payment Receipt
              </h2>

              <label className="block">
                <span className="block font-semibold mb-1">Select Course</span>
                <select
                  required
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Choose a course</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} — {money(c.price)}
                    </option>
                  ))}
                </select>
              </label>

              {selected && (
                <p className="font-bold text-[#650c2b]">
                  Course Fee: {money(selected.price)}
                </p>
              )}

              <label className="block">
                <span className="block font-semibold mb-1">
                  Transfer Reference
                </span>
                <input
                  required
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full border rounded-lg p-3"
                  placeholder="Enter bank transaction reference"
                />
              </label>

              <label className="block">
                <span className="block font-semibold mb-1">
                  Upload Receipt
                </span>
                <input
                  key={fileKey}
                  required
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  onChange={(e) => setReceipt(e.target.files?.[0] || null)}
                  className="w-full border rounded-lg p-3"
                />
                <span className="text-sm text-gray-500">
                  JPG, PNG or PDF. Maximum 5 MB.
                </span>
              </label>

              <button
                disabled={busy}
                className="bg-[#650c2b] text-white px-6 py-3 rounded-lg disabled:opacity-50"
              >
                {busy ? "Uploading receipt..." : "Submit Receipt"}
              </button>
            </form>
          )}

          <section className="bg-white rounded-xl p-6 border border-[#eee4d8]">
            <div className="flex flex-wrap justify-between gap-3 mb-4">
              <h2 className="text-xl font-bold text-[#650c2b]">
                Payment History
              </h2>
              <button
                onClick={load}
                className="border rounded-lg px-4 py-2"
              >
                Refresh
              </button>
            </div>

            {payments.length === 0 ? (
              <p>No payments submitted yet.</p>
            ) : (
              <div className="space-y-4">
                {payments.map((p) => (
                  <article
                    key={p.id}
                    className="border rounded-lg p-4 space-y-2"
                  >
                    <h3 className="font-bold text-[#650c2b]">
                      {p.course?.title}
                    </h3>
                    <p>Amount: {money(p.amount)}</p>
                    <p>Reference: {p.reference}</p>
                    <p>
                      Date: {new Date(p.createdAt).toLocaleDateString("en-NG")}
                    </p>

                    <span
                      className={`inline-block px-3 py-1 rounded-full font-semibold ${
                        p.status === "VERIFIED"
                          ? "bg-green-100 text-green-800"
                          : p.status === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {p.status}
                    </span>

                    {p.rejectionReason && (
                      <p className="text-red-700">
                        Reason: {p.rejectionReason}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
