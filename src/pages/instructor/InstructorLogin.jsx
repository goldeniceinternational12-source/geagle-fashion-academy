import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

export default function InstructorLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: data.email.trim(),
          password: data.password,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Login failed.");
      }

      if (result.user?.role !== "INSTRUCTOR") {
        throw new Error("This portal is for instructors only.");
      }

      sessionStorage.setItem(
        "geagle_instructor_token",
        result.token
      );

      sessionStorage.setItem(
        "geagle_instructor_user",
        JSON.stringify(result.user)
      );

      toast.success("Instructor login successful!");
      navigate(result.user.approval === "PENDING"
        ? "/instructor/interviews"
        : "/instructor/dashboard");
    } catch (error) {
      toast.error(error.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7F2] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">

        <img
          src="/images/logo.png"
          alt="G'EAGLE Fashion Academy"
          className="mx-auto mb-5 h-24 w-24 object-contain"
        />

        <h1 className="text-center text-3xl font-bold text-[#6D1538]">
          Instructor Portal
        </h1>

        <p className="mb-8 mt-2 text-center text-gray-600">
          G'EAGLE Fashion Academy
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">

          <div>
            <label className="mb-2 block font-medium">
              Email
            </label>

            <input
              type="email"
              autoComplete="email"
              {...register("email", { required: true })}
              className="w-full rounded-lg border p-3"
              placeholder="Enter your email"
            />

            {errors.email && (
              <p className="text-sm text-red-600">
                Email is required.
              </p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                {...register("password", { required: true })}
                className="w-full rounded-lg border p-3 pr-12"
                placeholder="Enter your password"
              />

              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>

            {errors.password && (
              <p className="text-sm text-red-600">
                Password is required.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#6D1538] py-3 font-semibold text-white hover:bg-[#50102A] disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login to Instructor Portal"}
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          New instructor?{" "}
          <Link
            to="/instructor/register"
            className="font-semibold text-[#6D1538]"
          >
            Register as an Instructor
          </Link>
        </p>



      </div>
    </main>
  );
}
