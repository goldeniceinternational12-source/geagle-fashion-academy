import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

export default function InstructorRegister() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const response = await fetch(
        `${API_URL}/auth/register/instructor`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: data.fullName.trim(),
            email: data.email.trim().toLowerCase(),
            phone: (data.phone || "").trim(),
            specialisation: data.specialisation,
            experience: Number(data.experience),
            password: data.password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Registration failed."
        );
      }

      setSubmitted(true);
      reset();

      toast.success(
        "Registration submitted for administrator approval."
      );
    } catch (error) {
      toast.error(
        error.message || "Unable to register. Please try again."
      );
    }
  };

  const inputStyle =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#C5A46D]";

  const labelStyle = "mb-2 block font-medium";

  const errorStyle = "mt-1 text-sm text-red-600";

  if (submitted) {
    return (
      <main className="min-h-screen bg-[#FAF7F2] px-4 py-12">
        <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-lg">
          <img
            src="/images/logo.png"
            alt="G'EAGLE Academy"
            className="mx-auto mb-5 h-24 w-24 object-contain"
          />

          <h1 className="text-3xl font-bold text-[#6D1538]">
            Registration Successful
          </h1>

          <p className="mt-4 text-gray-600">
            Your instructor registration has been submitted
            successfully.
          </p>

          <p className="mt-3 font-semibold text-[#6D1538]">
            Status: Pending Administrator Approval
          </p>

          <p className="mt-3 text-gray-600">
            You can log in once the administrator approves
            your account.
          </p>

          <Link
            to="/instructor/login"
            className="mt-6 inline-block rounded-lg bg-[#6D1538] px-6 py-3 font-semibold text-white"
          >
            Go to Staff Login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#FAF7F2] px-4 py-12">
      <div className="mx-auto max-w-3xl rounded-2xl bg-white p-6 shadow-lg md:p-10">

        <div className="mb-8 text-center">
          <img
            src="/images/logo.png"
            alt="G'EAGLE Academy"
            className="mx-auto mb-4 h-20 w-20 object-contain"
          />

          <h1 className="text-3xl font-bold text-[#6D1538]">
            Instructor Registration
          </h1>

          <p className="mt-2 text-gray-600">
            Join the G'EAGLE Fashion Academy teaching team.
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid gap-5 md:grid-cols-2"
        >
          <div>
            <label className={labelStyle}>
              Full Name
            </label>

            <input
              {...register("fullName", {
                required: true,
                minLength: 2,
              })}
              className={inputStyle}
              placeholder="Enter your full name"
            />

            {errors.fullName && (
              <p className={errorStyle}>
                Enter your full name.
              </p>
            )}
          </div>

          <div>
            <label className={labelStyle}>
              Email Address
            </label>

            <input
              type="email"
              {...register("email", {
                required: true,
              })}
              className={inputStyle}
              placeholder="Enter your email"
            />

            {errors.email && (
              <p className={errorStyle}>
                Email is required.
              </p>
            )}
          </div>

          <div>
            <label className={labelStyle}>
              Phone Number
            </label>

            <input
              type="tel"
              {...register("phone")}
              className={inputStyle}
              placeholder="Enter your phone number"
            />

            {errors.phone && (
              <p className={errorStyle}>
                Phone number is required.
              </p>
            )}
          </div>

          <div>
            <label className={labelStyle}>
              Specialisation
            </label>

            <select
              {...register("specialisation", {
                required: true,
              })}
              className={inputStyle}
              defaultValue=""
            >
              <option value="" disabled>
                Select specialisation
              </option>

              <option>Fashion Design</option>
              <option>Pattern Drafting</option>
              <option>Garment Construction</option>
              <option>Bridal Wear</option>
              <option>Fashion Illustration</option>
              <option>Textile Design</option>
              <option>Fashion Business</option>
            </select>

            {errors.specialisation && (
              <p className={errorStyle}>
                Select a specialisation.
              </p>
            )}
          </div>

          <div>
            <label className={labelStyle}>
              Years of Experience
            </label>

            <input
              type="number"
              min="0"
              max="80"
              step="1"
              {...register("experience", {
                required: true,
                min: 0,
                max: 80,
              })}
              className={inputStyle}
              placeholder="e.g. 5"
            />

            {errors.experience && (
              <p className={errorStyle}>
                Enter valid years of experience.
              </p>
            )}
          </div>

          <div>
            <label className={labelStyle}>
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("password", {
                  required: true,
                  minLength: 8,
                  maxLength: 72,
                })}
                className={`${inputStyle} pr-20`}
                placeholder="Minimum 8 characters"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 font-semibold text-[#6D1538]"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            {errors.password && (
              <p className={errorStyle}>
                Password must contain 8-72 characters.
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className={labelStyle}>
              Confirm Password
            </label>

            <div className="relative">
              <input
                type={showConfirm ? "text" : "password"}
                autoComplete="new-password"
                {...register("confirmPassword", {
                  required: true,
                  validate: (value) =>
                    value === watch("password"),
                })}
                className={`${inputStyle} pr-20`}
                placeholder="Confirm your password"
              />

              <button
                type="button"
                onClick={() => setShowConfirm(!showConfirm)}
                className="absolute right-3 top-1/2 -translate-y-1/2 font-semibold text-[#6D1538]"
              >
                {showConfirm ? "Hide" : "Show"}
              </button>
            </div>

            {errors.confirmPassword && (
              <p className={errorStyle}>
                Passwords must match.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-[#6D1538] py-3 font-semibold text-white hover:bg-[#50102A] disabled:opacity-60 md:col-span-2"
          >
            {isSubmitting
              ? "Submitting Registration..."
              : "Register as Instructor"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Already registered?{" "}
          <Link
            to="/instructor/login"
            className="font-semibold text-[#6D1538]"
          >
            Staff Login
          </Link>
        </p>
      </div>
    </main>
  );
}
