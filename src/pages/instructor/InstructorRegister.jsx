import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { toast } from "react-hot-toast";

export default function InstructorRegister() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();

  const onSubmit = (data) => {
    // Frontend demonstration only.
    // Connect to the backend before accepting real registrations.
    toast.success("Registration form validated.");
  };

  const inputStyle =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#C5A46D]";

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
            <label className="mb-2 block font-medium">
              Full Name
            </label>
            <input
              {...register("fullName", { required: true })}
              className={inputStyle}
              placeholder="Enter your full name"
            />
            {errors.fullName && (
              <p className="text-sm text-red-600">Name is required</p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Email Address
            </label>
            <input
              type="email"
              {...register("email", { required: true })}
              className={inputStyle}
              placeholder="Enter your email"
            />
            {errors.email && (
              <p className="text-sm text-red-600">Email is required</p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Phone Number
            </label>
            <input
              type="tel"
              {...register("phone", { required: true })}
              className={inputStyle}
              placeholder="Enter your phone number"
            />
            {errors.phone && (
              <p className="text-sm text-red-600">Phone is required</p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Specialisation
            </label>
            <select
              {...register("specialisation", { required: true })}
              className={inputStyle}
              defaultValue=""
            >
              <option value="" disabled>Select specialisation</option>
              <option>Fashion Design</option>
              <option>Pattern Drafting</option>
              <option>Garment Construction</option>
              <option>Bridal Wear</option>
              <option>Fashion Illustration</option>
              <option>Textile Design</option>
              <option>Fashion Business</option>
            </select>
            {errors.specialisation && (
              <p className="text-sm text-red-600">Select a specialisation</p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Years of Experience
            </label>
            <input
              type="number"
              min="0"
              {...register("experience", { required: true })}
              className={inputStyle}
              placeholder="e.g. 5"
            />
            {errors.experience && (
              <p className="text-sm text-red-600">Experience is required</p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Password
            </label>
            <input
              type="password"
              {...register("password", {
                required: true,
                minLength: 8,
              })}
              className={inputStyle}
              placeholder="Minimum 8 characters"
            />
            {errors.password && (
              <p className="text-sm text-red-600">
                Enter at least 8 characters
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block font-medium">
              Confirm Password
            </label>
            <input
              type="password"
              {...register("confirmPassword", {
                required: true,
                validate: (value) => value === watch("password"),
              })}
              className={inputStyle}
              placeholder="Confirm your password"
            />
            {errors.confirmPassword && (
              <p className="text-sm text-red-600">
                Passwords must match
              </p>
            )}
          </div>

          <button
            type="submit"
            className="rounded-lg bg-[#6D1538] py-3 font-semibold text-white hover:bg-[#50102A] md:col-span-2"
          >
            Register as Instructor
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Already registered?{" "}
          <Link
            to="/admin/login"
            className="font-semibold text-[#6D1538]"
          >
            Staff Login
          </Link>
        </p>
      </div>
    </main>
  );
}