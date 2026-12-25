import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {

  Eye,
  EyeOff,
  LockKeyhole,
  Mail,

} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          password
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Login failed.");
      }

      if (data.user?.role !== "ADMIN" || !data.token) {
        throw new Error("Administrator access only.");
      }

      sessionStorage.setItem(
        "geagle_admin_token",
        data.token
      );

      sessionStorage.setItem(
        "geagle_admin_user",
        JSON.stringify(data.user)
      );

      navigate("/admin/dashboard", { replace: true });

    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot connect to the academy server."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="min-h-screen flex items-center justify-center p-5"
      style={{ background: "#faf6ef" }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl shadow-xl"
        style={{ background: "#ffffff" }}
      >
        <div
          className="text-center px-8 py-9"
          style={{ background: "#64152d", color: "#ffffff" }}
        >
                    <img
            src="/images/logo.png"
            alt="G'EAGLE Fashion Academy"
            className="mx-auto mb-4 h-28 w-28 object-contain"
          />

          <h1 className="text-3xl font-bold">
            G'EAGLE
          </h1>

          <p
            className="text-sm tracking-widest uppercase mt-1"
            style={{ color: "#e8ce94" }}
          >
            Fashion Academy
          </p>

          <div
            className="mx-auto my-4 h-px w-20"
            style={{ background: "#d6b56d" }}
          />

          <h2 className="text-xl font-semibold">
            Super Admin Portal
          </h2>

          <p className="mt-2 text-sm text-white/80">
            Academy Management System
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="p-7 space-y-5"
        >
          <div>
            <h2
              className="text-2xl font-bold"
              style={{ color: "#64152d" }}
            >
              Administrator Sign In
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter your administrator credentials to continue.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Email Address
            </label>

            <div className="relative">
              <Mail
                size={19}
                className="absolute left-3 top-3.5 text-gray-400"
              />

              <input
                id="admin-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                required
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-3 outline-none focus:border-burgundy"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-gray-700 mb-2"
            >
              Password
            </label>

            <div className="relative">
              <LockKeyhole
                size={19}
                className="absolute left-3 top-3.5 text-gray-400"
              />

              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-12 outline-none focus:border-burgundy"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-3 text-gray-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg py-3 font-semibold text-white disabled:opacity-60"
            style={{ background: "#64152d" }}
          >
            {loading ? "Signing in..." : "Sign In to Admin Portal"}
          </button>


        </form>
      </div>
    </main>
  );
}
