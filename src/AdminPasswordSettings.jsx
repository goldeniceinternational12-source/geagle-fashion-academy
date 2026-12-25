import React, { useState } from "react";

export default function AdminPasswordSettings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const API_URL =
    import.meta.env.VITE_API_URL || "http://localhost:5000/api";

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setSuccess(false);

    if (newPassword !== confirmPassword) {
      setMessage("New passwords do not match.");
      return;
    }

    if (newPassword.length < 8) {
      setMessage("New password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const token = sessionStorage.getItem("geagle_admin_token");

      const response = await fetch(
        `${API_URL}/auth/admin/change-password`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
            confirmPassword
          })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Password update failed.");
      }

      setSuccess(true);
      setMessage("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShow(false);
    } catch (error) {
      setMessage(error.message || "Unable to update password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel mt-8">
      <h2 className="text-xl font-bold">Change Admin Password</h2>

      <p className="text-gray-600 mt-2">
        Update your administrator account password.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4 max-w-lg">
        <label className="block">
          Current Password
          <input
            className="form-input w-full mt-2"
            type={show ? "text" : "password"}
            autoComplete="current-password"
            value={currentPassword}
            onChange={e => setCurrentPassword(e.target.value)}
            required
          />
        </label>

        <label className="block">
          New Password
          <input
            className="form-input w-full mt-2"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={newPassword}
            onChange={e => setNewPassword(e.target.value)}
            minLength={8}
            required
          />
        </label>

        <label className="block">
          Confirm New Password
          <input
            className="form-input w-full mt-2"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={e => setConfirmPassword(e.target.value)}
            minLength={8}
            required
          />
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={show}
            onChange={e => setShow(e.target.checked)}
          />
          Show passwords
        </label>

        {message && (
          <p
            role="status"
            className={success ? "text-green-700" : "text-red-600"}
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
        >
          {loading ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
