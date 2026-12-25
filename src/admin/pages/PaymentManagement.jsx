import { useEffect, useState } from "react";
import {
  CreditCard,
  Save,
  RefreshCw,
  Eye,
  CheckCircle,
  XCircle
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function PaymentManagement() {
  const [settings, setSettings] = useState({
    bankName: "",
    accountName: "",
    accountNumber: ""
  });

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("geagle_admin_token");

  const headers = {
    Authorization: `Bearer ${token}`
  };

  async function loadPayments() {
    setLoading(true);
    setError("");

    try {
      if (!token) {
        throw new Error("Please log in again.");
      }

      const [settingsResponse, paymentsResponse] = await Promise.all([
        fetch(`${API_URL}/payments/settings`, { headers }),
        fetch(`${API_URL}/payments/admin`, { headers })
      ]);

      const settingsData = await settingsResponse.json();
      const paymentsData = await paymentsResponse.json();

      if (!settingsResponse.ok || !settingsData.success) {
        throw new Error(settingsData.message || "Unable to load bank details.");
      }

      if (!paymentsResponse.ok || !paymentsData.success) {
        throw new Error(paymentsData.message || "Unable to load payments.");
      }

      setSettings({
        bankName: settingsData.settings?.bankName || "",
        accountName: settingsData.settings?.accountName || "",
        accountNumber: settingsData.settings?.accountNumber || ""
      });

      setPayments(paymentsData.payments || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
  }, []);

  function updateSetting(event) {
    const { name, value } = event.target;

    setSettings(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function saveSettings(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(`${API_URL}/payments/settings`, {
        method: "PUT",
        headers: {
          ...headers,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(settings)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save bank details.");
      }

      setMessage("Bank payment details saved successfully.");
      setSettings({
        bankName: data.settings?.bankName || settings.bankName,
        accountName: data.settings?.accountName || settings.accountName,
        accountNumber: data.settings?.accountNumber || settings.accountNumber
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function reviewPayment(payment, status) {
    let rejectionReason = "";

    if (status === "REJECTED") {
      rejectionReason = window.prompt(
        "Enter the reason for rejecting this payment:"
      );

      if (rejectionReason === null) return;

      if (!rejectionReason.trim()) {
        setError("Please provide a reason for rejecting the payment.");
        return;
      }
    } else {
      if (!window.confirm("Are you sure you want to approve this payment?")) {
        return;
      }
    }

    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/payments/admin/${payment.id}`,
        {
          method: "PATCH",
          headers: {
            ...headers,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            status,
            rejectionReason
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to update payment.");
      }

      setMessage(
        status === "VERIFIED"
          ? "Payment approved successfully."
          : "Payment rejected successfully."
      );

      await loadPayments();
    } catch (err) {
      setError(err.message);
    }
  }

  async function viewReceipt(payment) {
    try {
      const response = await fetch(
        `${API_URL}/payments/receipt/${payment.id}`,
        { headers }
      );

      if (!response.ok) {
        throw new Error("Unable to open this payment receipt.");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.click();

      setTimeout(() => window.URL.revokeObjectURL(url), 60000);
    } catch (err) {
      setError(err.message);
    }
  }

  function formatDate(date) {
    if (!date) return "Not available";

    return new Date(date).toLocaleString();
  }

  function statusStyle(status) {
    if (status === "VERIFIED") {
      return "bg-green-100 text-green-700";
    }

    if (status === "REJECTED") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="section-label">Administration</p>
          <h1 className="section-title mt-2">Payment Management</h1>
          <p className="text-gray-600 mt-2">
            Manage bank details and review student payment receipts.
          </p>
        </div>

        <button
          onClick={loadPayments}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-gray-200 hover:bg-gray-50"
        >
          <RefreshCw size={18} />
          Refresh
        </button>
      </div>

      {message && (
        <div className="bg-green-50 text-green-700 p-4 rounded-lg mt-6">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mt-6">
          {error}
        </div>
      )}

      <div className="panel mt-8">
        <div className="flex items-center gap-3 mb-6">
          <CreditCard className="text-burgundy" size={26} />
          <div>
            <h2 className="text-xl font-bold text-burgundy">
              Bank Payment Details
            </h2>
            <p className="text-gray-500 text-sm">
              Students will use these details when making transfers.
            </p>
          </div>
        </div>

        <form onSubmit={saveSettings} className="grid md:grid-cols-3 gap-5">
          <div>
            <label className="block text-sm font-medium mb-2">
              Bank Name
            </label>
            <input
              name="bankName"
              value={settings.bankName}
              onChange={updateSetting}
              required
              placeholder="Enter bank name"
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Account Name
            </label>
            <input
              name="accountName"
              value={settings.accountName}
              onChange={updateSetting}
              required
              placeholder="Enter account name"
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Account Number
            </label>
            <input
              name="accountNumber"
              value={settings.accountNumber}
              onChange={updateSetting}
              required
              maxLength={10}
              inputMode="numeric"
              pattern="[0-9]{10}"
              placeholder="10-digit account number"
              className="w-full border border-gray-300 rounded-lg p-3"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={saving}
              className="bg-burgundy text-white px-6 py-3 rounded-lg flex items-center gap-2 disabled:opacity-60"
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Bank Details"}
            </button>
          </div>
        </form>
      </div>

      <div className="panel mt-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-6">
          <div>
            <h2 className="text-xl font-bold text-burgundy">
              Student Payments
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Review submitted receipts and update payment status.
            </p>
          </div>

          <div className="text-sm text-gray-600">
            Total records: {payments.length}
          </div>
        </div>

        {loading ? (
          <p className="text-gray-500 py-6">Loading payments...</p>
        ) : payments.length === 0 ? (
          <div className="text-center py-12">
            <CreditCard size={42} className="mx-auto text-gray-300 mb-3" />
            <p className="font-semibold text-gray-600">
              No student payments yet.
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Submitted payments will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[850px]">
              <thead>
                <tr className="border-b text-gray-500 text-sm">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 pr-4">Course</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Reference</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="sticky right-0 bg-white py-3 px-4">Actions</th>
                </tr>
              </thead>

              <tbody>
                {payments.map(payment => (
                  <tr key={payment.id} className="border-b last:border-0">
                    <td className="py-4 pr-4">
                      <p className="font-semibold">
                        {payment.student?.fullName || "Student"}
                      </p>
                      <p className="text-gray-500 text-xs">
                        {payment.student?.email || ""}
                      </p>
                    </td>

                    <td className="py-4 pr-4">
                      {payment.course?.title || "Course"}
                    </td>

                    <td className="py-4 pr-4 font-semibold">
                      ₦{Number(payment.amount || 0).toLocaleString()}
                    </td>

                    <td className="py-4 pr-4">
                      {payment.reference || "—"}
                    </td>

                    <td className="py-4 pr-4 text-sm text-gray-500">
                      {formatDate(payment.createdAt)}
                    </td>

                    <td className="py-4 pr-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusStyle(payment.status)}`}>
                        {payment.status}
                      </span>
                    </td>

                    <td className="py-4 pr-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => viewReceipt(payment)}
                          title="View receipt"
                          className="flex items-center gap-1 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200"
                        >
                          <Eye size={17} /> View Receipt
                        </button>

                        {payment.status === "PENDING" && (
                          <>
                            <button
                              onClick={() => reviewPayment(payment, "VERIFIED")}
                              title="Approve payment"
                              className="p-2 rounded-lg bg-green-100 text-green-700 hover:bg-green-200"
                            >
                              <CheckCircle size={17} /> Approve
                            </button>

                            <button
                              onClick={() => reviewPayment(payment, "REJECTED")}
                              title="Reject payment"
                              className="p-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200"
                            >
                              <XCircle size={17} /> Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
