import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { Eye, EyeOff } from "lucide-react";

export default function StaffLogin() {
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = () => {
    // Replace with the backend authentication request.
    toast("Login will be enabled after backend integration.");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#FAF7F2] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">

        <img
          src="/images/logo.png"
          alt="G'EAGLE Academy"
          className="mx-auto mb-5 h-24 w-24 object-contain"
        />

        <h1 className="text-center text-3xl font-bold text-[#6D1538]">
          Staff Portal
        </h1>

        <p className="mb-8 mt-2 text-center text-gray-600">
          Administrator and Instructor Login
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div>
            <label className="mb-2 block font-medium">Email</label>
            <input
              type="email"
              {...register("email", { required: true })}
              className="w-full rounded-lg border p-3"
              placeholder="Enter your email"
            />
            {errors.email && (
              <p className="text-sm text-red-600">Email is required</p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-medium">Password</label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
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
              <p className="text-sm text-red-600">Password is required</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#6D1538] py-3 font-semibold text-white hover:bg-[#50102A]"
          >
            Login to Staff Portal
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          New instructor?{" "}
          <Link
            to="/instructor/register"
            className="font-semibold text-[#6D1538]"
          >
            Register here
          </Link>
        </p>
      </div>
    </main>
  );
}