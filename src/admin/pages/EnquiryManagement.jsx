import { useEffect, useState } from "react";
import { toast } from "react-hot-toast";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function EnquiryManagement() {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");

  function headers() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionStorage.getItem("geagle_admin_token")}`
    };
  }

  async function loadEnquiries() {
    try {
      const response = await fetch(`${API_URL}/enquiries`, {
        headers: headers()
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load enquiries.");
      }

      setEnquiries(data.enquiries || []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEnquiries();
  }, []);

  async function toggleResolved(enquiry) {
    setSaving(enquiry.id);

    try {
      const response = await fetch(
        `${API_URL}/enquiries/${enquiry.id}`,
        {
          method: "PATCH",
          headers: headers(),
          body: JSON.stringify({
            resolved: !enquiry.resolved
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update enquiry.");
      }

      setEnquiries(previous =>
        previous.map(item =>
          item.id === enquiry.id ? data.enquiry : item
        )
      );

      toast.success("Enquiry status updated.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving("");
    }
  }

  const pendingCount = enquiries.filter(item => !item.resolved).length;
  const resolvedCount = enquiries.filter(item => item.resolved).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Customer Enquiries</h1>
        <p className="text-gray-500 mt-1">
          View customer messages and manage enquiry status.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl shadow-sm border p-5">
          <p className="text-sm text-gray-500">Total Enquiries</p>
          <h2 className="text-3xl font-bold mt-2">{enquiries.length}</h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-5">
          <p className="text-sm text-gray-500">Pending</p>
          <h2 className="text-3xl font-bold text-orange-600 mt-2">
            {pendingCount}
          </h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-5">
          <p className="text-sm text-gray-500">Resolved</p>
          <h2 className="text-3xl font-bold text-green-600 mt-2">
            {resolvedCount}
          </h2>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-5">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
          <h2 className="text-lg font-bold">All Enquiries</h2>

          <button
            onClick={loadEnquiries}
            className="px-4 py-2 rounded-lg border text-sm font-medium hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="text-gray-500 py-8 text-center">
            Loading enquiries...
          </p>
        ) : enquiries.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="font-semibold text-gray-700">
              No enquiries yet
            </h3>
            <p className="text-sm text-gray-500 mt-2">
              Customer enquiries will appear here when submitted.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {enquiries.map(enquiry => (
              <div
                key={enquiry.id}
                className="border rounded-xl p-4 sm:p-5"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-lg">
                      {enquiry.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {enquiry.email}
                    </p>
                    {enquiry.phone && (
                      <p className="text-sm text-gray-500">
                        {enquiry.phone}
                      </p>
                    )}
                  </div>

                  <span
                    className={`h-fit px-3 py-1 rounded-full text-xs font-semibold ${
                      enquiry.resolved
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {enquiry.resolved ? "Resolved" : "Pending"}
                  </span>
                </div>

                {enquiry.subject && (
                  <h4 className="font-semibold mt-4">
                    {enquiry.subject}
                  </h4>
                )}

                <p className="text-gray-700 mt-2 whitespace-pre-wrap">
                  {enquiry.message}
                </p>

                {enquiry.specialisation && (
                  <p className="text-sm text-gray-500 mt-3">
                    Specialisation: {enquiry.specialisation}
                  </p>
                )}

                {enquiry.experience !== null &&
                  enquiry.experience !== undefined && (
                    <p className="text-sm text-gray-500 mt-1">
                      Experience: {enquiry.experience} years
                    </p>
                  )}

                <div className="flex flex-wrap justify-between items-center gap-3 mt-5 pt-4 border-t">
                  <span className="text-xs text-gray-400">
                    {enquiry.createdAt
                      ? new Date(enquiry.createdAt).toLocaleString()
                      : ""}
                  </span>

                  <button
                    onClick={() => toggleResolved(enquiry)}
                    disabled={saving === enquiry.id}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold text-white disabled:opacity-50 ${
                      enquiry.resolved
                        ? "bg-gray-600 hover:bg-gray-700"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    {saving === enquiry.id
                      ? "Updating..."
                      : enquiry.resolved
                        ? "Reopen Enquiry"
                        : "Mark as Resolved"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
