import { useState, useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  Link,
  NavLink,
  Outlet,
  Navigate,
  useParams,
  useSearchParams,
  useLocation
} from "react-router-dom";

import {
  Menu,
  X,
  ArrowRight,
  GraduationCap,
  ShoppingBag,
  Scissors,
  BookOpen,
  Users,
  CreditCard,
  Mail,
  Package,
  LayoutDashboard,
  UserRound,
  LogOut,
  ClipboardList,
  Settings
} from "lucide-react";

import { Toaster, toast } from "react-hot-toast";

import images from "./data/images";
import StudentDashboard from "./pages/student/StudentDashboard";

import "./index.css";

// ============================================
// BACKEND CONFIGURATION
// ============================================

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

async function authRequest(endpoint, data) {
  const response = await fetch(
    `${API_URL}/auth/${endpoint}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data)
    }
  );

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(
      result.message || "Authentication request failed."
    );
  }

  return result;
}

// ============================================
// STUDENT SESSION
// ============================================

function clearStudentSession() {
  sessionStorage.removeItem("geagle_student_token");
  sessionStorage.removeItem("geagle_student_user");
}

function saveStudentSession(token, user) {
  sessionStorage.setItem(
    "geagle_student_token",
    token
  );

  sessionStorage.setItem(
    "geagle_student_user",
    JSON.stringify(user)
  );
}

function StudentRoute() {
  const token = sessionStorage.getItem(
    "geagle_student_token"
  );

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <StudentDashboard />;
}

// ============================================
// PUBLIC NAVIGATION
// ============================================

const navigation = [
  ["Home", "/"],
  ["About", "/about"],
  ["Courses", "/courses"],
  ["Marketplace", "/marketplace"],
  ["Custom Orders", "/custom-order"],
  ["Contact", "/contact"]
];

// ============================================
// COURSE DATA
// ============================================

const courses = [
  {
    id: 1,
    title: "Fashion Design & Sewing",
    image: images.course1,
    description:
      "Learn garment construction, sewing and professional finishing.",
    level: "Beginner"
  },
  {
    id: 2,
    title: "Pattern Drafting",
    image: images.course2,
    description:
      "Master measurements, pattern cutting and garment fitting.",
    level: "Intermediate"
  },
  {
    id: 3,
    title: "Fashion Illustration",
    image: images.course3,
    description:
      "Develop your fashion sketching and creative design skills.",
    level: "Beginner"
  }
];

// ============================================
// MARKETPLACE DATA
// ============================================

const collections = [
  {
    id: 1,
    title: "Luxury Gowns",
    image: images.collection1
  },
  {
    id: 2,
    title: "African Fashion",
    image: images.collection2
  },
  {
    id: 3,
    title: "Traditional Menswear",
    image: images.collection3
  }
];

// ============================================
// LOGO
// ============================================

function Logo() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2 shrink-0"
    >
      <img
        src="/images/logo.png"
        alt="G'EAGLE Academy Logo"
        className="
          w-12 h-12
          sm:w-14 sm:h-14
          lg:w-16 lg:h-16
          xl:w-20 xl:h-20
          object-contain
        "
      />

      <div className="leading-tight">
        <h2
          className="
            text-xl
            lg:text-2xl
            xl:text-3xl
            font-bold text-burgundy
          "
        >
          G'EAGLE
        </h2>

        <p
          className="
            text-[10px]
            lg:text-xs
            xl:text-sm
            text-gray-600
          "
        >
          Fashion Designing Academy
        </p>
      </div>
    </Link>
  );
}

// ============================================
// RESPONSIVE NAVBAR
// ============================================

function Navbar() {
  const [open, setOpen] = useState(false);

  const location = useLocation();

  const loggedIn = Boolean(
    sessionStorage.getItem("geagle_student_token")
  );

  const portalPath = loggedIn
    ? "/student/dashboard"
    : "/login";

  const portalLabel = loggedIn
    ? "Student Dashboard"
    : "Student Login";

  // Close mobile menu when changing pages.
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">

      <div
        className="
          mx-auto
          w-full
          max-w-[1600px]
          px-4
          sm:px-6
          lg:px-5
          xl:px-8
          2xl:px-12
          flex items-center justify-between
          gap-3
          py-3
        "
      >
        <Logo />

        {/* LAPTOP AND DESKTOP NAVIGATION */}

        <nav
          className="
            hidden lg:flex
            items-center
            justify-end
            gap-4
            xl:gap-6
            2xl:gap-7
          "
          aria-label="Main navigation"
        >
          {navigation.map(([name, path]) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `
                  whitespace-nowrap
                  text-sm
                  xl:text-base
                  font-medium
                  transition-colors
                  ${
                    isActive
                      ? "text-burgundy font-bold"
                      : "text-charcoal hover:text-burgundy"
                  }
                `
              }
            >
              {name}
            </NavLink>
          ))}

          <Link
            to={portalPath}
            className="
              inline-flex
              items-center
              justify-center
              whitespace-nowrap
              rounded-lg
              bg-burgundy
              text-white
              px-3
              py-2.5
              xl:px-5
              text-xs
              xl:text-sm
              font-semibold
              hover:opacity-90
              transition
            "
          >
            {portalLabel}
          </Link>
        </nav>

        {/* MOBILE AND TABLET HAMBURGER */}

        <button
          type="button"
          className="
            lg:hidden
            flex items-center justify-center
            w-11 h-11
            rounded-lg
            text-burgundy
            hover:bg-gray-100
          "
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? (
            <X size={28} />
          ) : (
            <Menu size={28} />
          )}
        </button>
      </div>

      {/* MOBILE AND TABLET DROPDOWN */}

      {open && (
        <nav
          id="mobile-navigation"
          className="
            lg:hidden
            px-6
            pt-2
            pb-6
            flex flex-col
            gap-2
            bg-white
            border-t
            border-gray-100
          "
          aria-label="Mobile navigation"
        >
          {navigation.map(([name, path]) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `
                  px-4 py-3
                  rounded-lg
                  font-medium
                  ${
                    isActive
                      ? "bg-burgundy text-white"
                      : "text-charcoal hover:bg-gray-100"
                  }
                `
              }
            >
              {name}
            </NavLink>
          ))}

          <Link
            to={portalPath}
            className="btn-primary mt-2 text-center"
            onClick={() => setOpen(false)}
          >
            {portalLabel}
          </Link>
        </nav>
      )}

    </header>
  );
}

// ============================================
// FOOTER
// ============================================

function Footer() {
  return (
    <footer className="bg-charcoal text-white py-12">

      <div className="content-container grid md:grid-cols-3 gap-8">

        <div>
          <h2 className="text-3xl text-gold font-bold">
            G'EAGLE
          </h2>

          <p className="mt-3 text-gray-300">
            Fashion Designing Academy
          </p>

          <p className="mt-4 text-gray-400">
            Empowering creativity through professional
            fashion education and design.
          </p>
        </div>

        <div>
          <h3 className="text-xl text-gold mb-4">
            Quick Links
          </h3>

          <div className="flex flex-col gap-2">
            {navigation.map(([name, path]) => (
              <Link
                key={path}
                to={path}
                className="hover:text-gold transition"
              >
                {name}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xl text-gold mb-4">
            Academy Portal
          </h3>

          <div className="flex flex-col gap-2">

            <Link to="/register">
              Student Registration
            </Link>

            <Link to="/login">
              Student Login
            </Link>

            <Link to="/instructor/register">
              Instructor Registration
            </Link>

            <Link to="/admin/login">
              Staff Login
            </Link>

            <Link to="/custom-order">
              Custom Orders
            </Link>

          </div>
        </div>

      </div>

      <p
        className="
          text-center
          text-gray-400
          border-t border-gray-700
          mt-8 pt-5 px-4
        "
      >
        © {new Date().getFullYear()} G'EAGLE Fashion
        Designing Academy. All rights reserved.
      </p>

    </footer>
  );
}

// ============================================
// PUBLIC LAYOUT
// ============================================

function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col">

      <Navbar />

      <main className="flex-1">
        <Outlet />
      </main>

      <Footer />

    </div>
  );
}

// ============================================
// HOME PAGE
// ============================================

function Home() {
  const features = [
    {
      title: "Fashion Academy",
      icon: GraduationCap,
      text:
        "Professional fashion training for aspiring designers.",
      link: "/courses"
    },
    {
      title: "Fashion Marketplace",
      icon: ShoppingBag,
      text:
        "Discover beautiful African fashion collections.",
      link: "/marketplace"
    },
    {
      title: "Custom Designs",
      icon: Scissors,
      text:
        "Request a unique outfit made to your measurements.",
      link: "/custom-order"
    }
  ];

  return (
    <>
      <section
        className="
          min-h-[520px]
          md:min-h-[620px]
          flex items-center
          bg-cover bg-center bg-burgundy
        "
        style={{
          backgroundImage: `
            linear-gradient(
              90deg,
              rgba(35,10,20,.9),
              rgba(35,10,20,.3)
            ),
            url("${images.hero}")
          `
        }}
      >
        <div className="content-container text-white py-20">

          <p
            className="
              uppercase
              tracking-[0.25em]
              text-gold
              font-semibold mb-5
            "
          >
            G'EAGLE Fashion Designing Academy
          </p>

          <h1
            className="
              text-4xl
              md:text-6xl
              xl:text-7xl
              font-bold
              max-w-3xl
              leading-tight
            "
          >
            Where Creativity Meets Fashion Excellence
          </h1>

          <p
            className="
              text-lg
              md:text-xl
              max-w-xl
              mt-6
              text-gray-200
            "
          >
            Learn professional fashion designing, discover
            beautiful African fashion and turn your
            creativity into a successful business.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">

            <Link to="/courses" className="btn-gold">
              Explore Courses <ArrowRight size={18} />
            </Link>

            <Link to="/register" className="btn-primary">
              Enroll Now
            </Link>

          </div>
        </div>
      </section>

      <section className="content-container py-20">

        <div className="text-center mb-12">
          <p className="section-label">Our Services</p>

          <h2 className="section-title mt-2">
            Discover G'EAGLE
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">

          {features.map(
            ({ title, icon: Icon, text, link }) => (
              <Link
                key={title}
                to={link}
                className="panel hover:shadow-lg transition"
              >
                <Icon
                  size={38}
                  className="text-burgundy mb-5"
                />

                <h3 className="text-2xl font-bold">
                  {title}
                </h3>

                <p className="text-gray-600 mt-3">
                  {text}
                </p>

                <span
                  className="
                    flex items-center gap-2
                    text-burgundy font-semibold mt-5
                  "
                >
                  Learn More <ArrowRight size={16} />
                </span>

              </Link>
            )
          )}

        </div>
      </section>

      <section className="bg-white py-20">

        <div
          className="
            content-container
            grid md:grid-cols-2
            items-center gap-10
          "
        >
          <img
            src={images.training}
            alt="Fashion design training"
            className="
              w-full h-96
              object-cover rounded-2xl
            "
          />

          <div>
            <p className="section-label">
              About the Academy
            </p>

            <h2 className="section-title mt-3">
              Build Your Fashion Career
            </h2>

            <p className="text-gray-600 mt-5 leading-relaxed">
              G'EAGLE Fashion Designing Academy is dedicated
              to developing creative talents through practical
              fashion education, professional training and
              entrepreneurial skills.
            </p>

            <Link
              to="/about"
              className="btn-primary mt-6"
            >
              About the Academy
            </Link>
          </div>

        </div>
      </section>

      <section className="bg-burgundy text-white py-20">

        <div className="content-container text-center">

          <h2 className="text-4xl font-bold">
            Start Your Fashion Journey
          </h2>

          <p className="mt-4 text-lg">
            Develop your talent and become a professional designer.
          </p>

          <Link
            to="/register"
            className="btn-gold mt-6"
          >
            Register Today
          </Link>

        </div>
      </section>
    </>
  );
}

// ============================================
// ABOUT PAGE
// ============================================

function About() {
  return (
    <section className="content-container py-16">

      <p className="section-label">Who We Are</p>

      <h1 className="section-title mt-2">
        About G'EAGLE
      </h1>

      <div
        className="
          grid md:grid-cols-2
          gap-10 mt-10 items-center
        "
      >
        <img
          src={images.about}
          alt="Fashion design studio"
          className="w-full h-96 object-cover rounded-2xl"
        />

        <div>
          <h2 className="text-3xl font-bold text-burgundy">
            Our Academy
          </h2>

          <p className="mt-4 text-gray-600 leading-relaxed">
            G'EAGLE Fashion Designing Academy provides
            fashion education, practical training and
            creative opportunities for aspiring designers.
          </p>

          <h3 className="text-2xl font-bold text-burgundy mt-6">
            Our Mission
          </h3>

          <p className="mt-3 text-gray-600">
            To empower students with professional fashion
            skills and the confidence to build successful
            fashion businesses.
          </p>
        </div>

      </div>
    </section>
  );
}

// ============================================
// COURSES PAGE
// ============================================

function Courses() {
  return (
    <section className="content-container py-16">

      <p className="section-label">Academy Training</p>

      <h1 className="section-title mt-2">
        Our Courses
      </h1>

      <p className="text-gray-600 mt-3">
        Explore our professional fashion training programmes.
      </p>

      <div className="grid md:grid-cols-3 gap-6 mt-10">

        {courses.map((course) => (
          <article
            key={course.id}
            className="
              bg-white rounded-2xl
              overflow-hidden shadow-sm
            "
          >
            <img
              src={course.image}
              alt={course.title}
              className="w-full h-60 object-cover"
            />

            <div className="p-6">

              <p className="text-sm text-burgundy font-semibold">
                {course.level}
              </p>

              <h2 className="text-2xl font-bold mt-2">
                {course.title}
              </h2>

              <p className="text-gray-600 mt-3">
                {course.description}
              </p>

              <Link
                to={`/register?course=${course.id}`}
                className="btn-primary mt-5"
              >
                Enroll Now
              </Link>

            </div>
          </article>
        ))}

      </div>
    </section>
  );
}

// ============================================
// MARKETPLACE PAGE
// ============================================

function Marketplace() {
  return (
    <section className="content-container py-16">

      <p className="section-label">
        Fashion Marketplace
      </p>

      <h1 className="section-title mt-2">
        Explore Our Collections
      </h1>

      <div className="grid md:grid-cols-3 gap-6 mt-10">

        {collections.map((item) => (
          <article
            key={item.id}
            className="
              bg-white rounded-2xl
              overflow-hidden shadow-sm
            "
          >
            <img
              src={item.image}
              alt={item.title}
              className="w-full h-80 object-cover"
            />

            <div className="p-6">

              <h2 className="text-2xl font-bold">
                {item.title}
              </h2>

              <Link
                to="/custom-order"
                className="btn-primary mt-4"
              >
                Request Design
              </Link>

            </div>
          </article>
        ))}

      </div>
    </section>
  );
}

// ============================================
// CUSTOM ORDER PAGE
// ============================================

function CustomOrder() {
  function submitOrder(e) {
    e.preventDefault();

    toast(
      "Preview only. Order has not been submitted."
    );
  }

  return (
    <section className="content-container py-16">

      <p className="section-label">Bespoke Fashion</p>

      <h1 className="section-title mt-2">
        Custom Clothing Orders
      </h1>

      <div className="grid md:grid-cols-2 gap-8 mt-8">

        <img
          src={images.customOrder}
          alt="Custom fashion design"
          className="
            w-full h-full max-h-[600px]
            object-cover rounded-2xl
          "
        />

        <form
          onSubmit={submitOrder}
          className="panel space-y-4"
        >
          <h2 className="text-2xl font-bold text-burgundy">
            Request a Custom Outfit
          </h2>

          <input
            className="form-input"
            placeholder="Full name"
            required
          />

          <input
            className="form-input"
            type="email"
            placeholder="Email address"
            required
          />

          <input
            className="form-input"
            type="tel"
            placeholder="Phone number"
            required
          />

          <select
            className="form-input"
            required
            defaultValue=""
          >
            <option value="" disabled>
              Select outfit type
            </option>

            <option>Female Gown</option>
            <option>Traditional Wear</option>
            <option>Agbada</option>
            <option>Corporate Wear</option>
            <option>Bridal Wear</option>
          </select>

          <textarea
            className="form-input"
            rows="4"
            placeholder="Describe your design and measurements"
            required
          />

          <label className="block text-sm font-semibold">
            Reference picture
          </label>

          <input
            type="file"
            accept="image/*"
            className="form-input"
          />

          <button className="btn-primary w-full">
            Submit Order Request
          </button>

        </form>
      </div>
    </section>
  );
}

// ============================================
// CONTACT PAGE
// ============================================

function Contact() {
  return (
    <section className="content-container py-16">

      <p className="section-label">Get In Touch</p>

      <h1 className="section-title mt-2">
        Contact Us
      </h1>

      <div className="grid md:grid-cols-2 gap-8 mt-8">

        <img
          src={images.contact}
          alt="Fashion academy"
          className="w-full h-96 object-cover rounded-2xl"
        />

        <form
          className="panel space-y-4"
          onSubmit={(e) => {
            e.preventDefault();

            toast(
              "Preview only. Enquiry has not been submitted."
            );
          }}
        >
          <h2 className="text-2xl font-bold text-burgundy">
            Send an Enquiry
          </h2>

          <input
            className="form-input"
            placeholder="Full name"
            required
          />

          <input
            className="form-input"
            type="email"
            placeholder="Email address"
            required
          />

          <input
            className="form-input"
            placeholder="Subject"
            required
          />

          <textarea
            className="form-input"
            rows="5"
            placeholder="Your message"
            required
          />

          <button className="btn-primary w-full">
            Send Enquiry
          </button>

        </form>
      </div>
    </section>
  );
}

// ============================================
// STUDENT REGISTRATION
// ============================================

function Register() {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    course: searchParams.get("course") || ""
  });

  function update(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value
    }));
  }

  async function registerStudent(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      await authRequest("register/student", {
        ...form,
        name: form.name.trim(),
        email: form.email.trim().toLowerCase()
      });

      toast.success(
        "Student account created. Please log in."
      );

      navigate("/login");

    } catch (error) {
      toast.error(
        error.message || "Registration failed."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="content-container py-16">

      <form
        className="panel max-w-lg mx-auto space-y-4"
        onSubmit={registerStudent}
      >
        <h1 className="section-title">
          Student Registration
        </h1>

        <input
          className="form-input"
          name="name"
          placeholder="Full name"
          value={form.name}
          onChange={update}
          required
        />

        <input
          className="form-input"
          name="email"
          type="email"
          placeholder="Email address"
          value={form.email}
          onChange={update}
          required
        />

        <input
          className="form-input"
          name="phone"
          type="tel"
          placeholder="Phone number"
          value={form.phone}
          onChange={update}
        />

        <select
          className="form-input"
          name="course"
          value={form.course}
          onChange={update}
        >
          <option value="">
            Select course of interest
          </option>

          {courses.map((course) => (
            <option
              key={course.id}
              value={course.id}
            >
              {course.title}
            </option>
          ))}
        </select>

        <input
          className="form-input"
          name="password"
          type="password"
          placeholder="Password"
          autoComplete="new-password"
          minLength={8}
          value={form.password}
          onChange={update}
          required
        />

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={loading}
        >
          {loading
            ? "Creating account..."
            : "Create Account"}
        </button>

        <p className="text-center">
          Already registered?{" "}

          <Link
            to="/login"
            className="text-burgundy font-bold"
          >
            Login
          </Link>
        </p>

      </form>
    </section>
  );
}

// ============================================
// STUDENT LOGIN
// ============================================

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");

  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    clearStudentSession();
  }, []);

  async function loginStudent(e) {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    try {
      const result = await authRequest("login", {
        email: email.trim().toLowerCase(),
        password
      });

      const data = result.data || result;

      const token = data.token || result.token;

      const user = data.user || result.user;

      if (!token || !user) {
        throw new Error(
          "Invalid login response from backend."
        );
      }

      if (String(user.role).toUpperCase() !== "STUDENT") {
        throw new Error(
          "Please use the student account to log in."
        );
      }

      saveStudentSession(token, user);

      toast.success(
        "Welcome to your student dashboard!"
      );

      navigate("/student/dashboard", {
        replace: true
      });

    } catch (error) {
      clearStudentSession();

      toast.error(
        error.message === "Failed to fetch"
          ? "Cannot connect to the backend server."
          : error.message
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="content-container py-16">

      <form
        className="panel max-w-lg mx-auto space-y-4"
        onSubmit={loginStudent}
      >
        <div className="text-center">

          <GraduationCap
            size={48}
            className="mx-auto text-burgundy"
          />

          <h1 className="section-title mt-3">
            Student Login
          </h1>

          <p className="text-gray-600 mt-2">
            Access your G'EAGLE student portal.
          </p>

        </div>

        <input
          className="form-input"
          type="email"
          placeholder="Email address"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          className="form-input"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={loading}
        >
          {loading
            ? "Logging in..."
            : "Login to Dashboard"}
        </button>

        <p className="text-center">
          New student?{" "}

          <Link
            to="/register"
            className="text-burgundy font-bold"
          >
            Create Account
          </Link>
        </p>

      </form>
    </section>
  );
}

// ============================================
// ADMIN MENU
// ============================================

const adminMenu = [
  ["Dashboard", "/admin/dashboard", LayoutDashboard],
  ["Students", "/admin/students", Users],
  ["Instructors", "/admin/instructors", UserRound],
  ["Courses", "/admin/courses", BookOpen],
  ["Payments", "/admin/payments", CreditCard],
  ["Marketplace", "/admin/marketplace", ShoppingBag],
  ["Orders", "/admin/orders", Package],
  ["Enquiries", "/admin/enquiries", Mail],
  ["Settings", "/admin/settings", Settings]
];

// ============================================
// STAFF LOGIN PREVIEW
// ============================================

function StaffLogin() {
  const [role, setRole] = useState("instructor");

  const navigate = useNavigate();

  return (
    <main
      className="
        min-h-screen bg-ivory
        flex items-center justify-center p-5
      "
    >
      <form
        className="panel w-full max-w-md space-y-4"
        onSubmit={(e) => {
          e.preventDefault();

          toast(
            "Preview only. No authentication performed."
          );

          navigate(
            role === "instructor"
              ? "/instructor/dashboard"
              : "/admin/dashboard"
          );
        }}
      >
        <div className="text-center">

          <LayoutDashboard
            size={45}
            className="mx-auto text-burgundy"
          />

          <h1 className="section-title mt-3">
            Staff Portal
          </h1>

          <p className="text-gray-600">
            Administrator and instructor preview
          </p>

        </div>

        <select
          className="form-input"
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="instructor">
            Instructor
          </option>

          <option value="admin">
            Administrator
          </option>
        </select>

        <button className="btn-primary w-full">
          Preview Dashboard
        </button>

        <p className="text-sm text-gray-600">
          Preview only. Staff authentication is paused.
        </p>

        <Link
          className="text-burgundy font-bold"
          to="/instructor/register"
        >
          Instructor Registration
        </Link>

        <Link to="/" className="block">
          Back to Website
        </Link>

      </form>
    </main>
  );
}

// ============================================
// INSTRUCTOR REGISTRATION PREVIEW
// ============================================

function InstructorRegister() {
  const [sent, setSent] = useState(false);

  return (
    <main
      className="
        min-h-screen bg-ivory
        flex items-center justify-center p-5
      "
    >
      <form
        className="panel w-full max-w-lg space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
        }}
      >
        <h1 className="section-title">
          Instructor Registration
        </h1>

        <p className="text-gray-600">
          Join G'EAGLE Fashion Designing Academy.
        </p>

        {sent && (
          <p className="text-burgundy">
            Preview complete. No account was created or saved.
          </p>
        )}

        <input
          className="form-input"
          placeholder="Full name"
          required
        />

        <input
          className="form-input"
          type="email"
          placeholder="Email address"
          required
        />

        <input
          className="form-input"
          type="tel"
          placeholder="Phone number"
          required
        />

        <select
          className="form-input"
          defaultValue=""
          required
        >
          <option value="" disabled>
            Choose specialisation
          </option>

          <option>Fashion Design</option>
          <option>Pattern Drafting</option>
          <option>Garment Construction</option>
          <option>Bridal Wear</option>
          <option>Fashion Illustration</option>
          <option>Textile Design</option>
          <option>Fashion Business</option>
        </select>

        <input
          className="form-input"
          type="number"
          min="0"
          placeholder="Years of experience"
          required
        />

        <button className="btn-primary w-full">
          Preview Registration
        </button>

        <p className="text-sm text-gray-600">
          Demo only. No account will be created.
        </p>

        <Link
          className="text-burgundy font-bold"
          to="/admin/login"
        >
          Staff Login
        </Link>

      </form>
    </main>
  );
}

// ============================================
// ADMINISTRATOR LAYOUT PREVIEW
// ============================================

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div
      className="
        min-h-screen
        flex flex-col lg:flex-row
        bg-ivory
      "
    >
      <aside
        className="
          bg-burgundy text-white
          lg:w-64 lg:shrink-0 p-5
        "
      >
        <div className="flex items-center justify-between">

          <div>
            <h1 className="text-2xl font-bold text-gold">
              G'EAGLE
            </h1>

            <p className="text-sm">
              Administrator Portal
            </p>
          </div>

          <button
            type="button"
            className="lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle admin menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>

        <nav
          className={`
            ${menuOpen ? "flex" : "hidden"}
            lg:flex flex-col gap-2 mt-6
          `}
        >
          {adminMenu.map(([name, path, Icon]) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `
                  flex items-center gap-3
                  px-4 py-3 rounded-lg
                  ${
                    isActive
                      ? "bg-gold text-charcoal"
                      : "hover:bg-white/10"
                  }
                `
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}

          <Link
            to="/admin/login"
            className="flex items-center gap-3 px-4 py-3"
          >
            <LogOut size={19} />
            Staff Login
          </Link>

          <Link
            to="/"
            className="px-4 py-3"
          >
            Back to Website
          </Link>

        </nav>
      </aside>

      <main className="flex-1 p-5 md:p-8 min-w-0">

        <p className="mb-5 text-sm text-gray-600">
          Frontend preview — not authenticated.
        </p>

        <Outlet />

      </main>
    </div>
  );
}

// ============================================
// ADMIN DASHBOARD PREVIEW
// ============================================

function Dashboard() {
  const stats = [
    ["Registered Students", Users],
    ["Active Courses", BookOpen],
    ["Pending Payments", CreditCard],
    ["Custom Orders", Package],
    ["Instructors", UserRound],
    ["Enquiries", Mail]
  ];

  return (
    <div>

      <p className="section-label">
        Administration
      </p>

      <h1 className="section-title mt-2">
        Dashboard Overview
      </h1>

      <p className="text-gray-600 mt-2">
        Manage academy activities from one central dashboard.
      </p>

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 mt-8">

        {stats.map(([name, Icon]) => (
          <div key={name} className="panel">

            <Icon
              size={30}
              className="text-burgundy mb-3"
            />

            <p className="text-gray-600">
              {name}
            </p>

            <h2 className="text-4xl text-burgundy font-bold mt-2">
              —
            </h2>

          </div>
        ))}

      </div>

      <div className="panel mt-8">

        <h2 className="text-2xl font-bold text-burgundy">
          Recent Activity
        </h2>

        <p className="text-gray-500 mt-4">
          Backend connection pending.
        </p>

      </div>
    </div>
  );
}

// ============================================
// ADMIN MANAGEMENT PREVIEW
// ============================================

function Management() {
  const { section } = useParams();

  const titles = {
    students: "Student Management",
    instructors: "Instructor Management",
    courses: "Course Management",
    payments: "Payment Verification",
    marketplace: "Marketplace Management",
    orders: "Custom Order Management",
    enquiries: "Customer Enquiries",
    settings: "Academy Settings"
  };

  return (
    <div>

      <p className="section-label">
        Administration
      </p>

      <h1 className="section-title mt-2">
        {titles[section] || "Management"}
      </h1>

      <div className="panel mt-8">

        <ClipboardList
          size={36}
          className="text-burgundy"
        />

        <h2 className="text-xl font-bold mt-4">
          {titles[section] || "Management"}
        </h2>

        <p className="text-gray-600 mt-2">
          No records available yet. Backend integration pending.
        </p>

      </div>
    </div>
  );
}

// ============================================
// INSTRUCTOR DASHBOARD PREVIEW
// ============================================

function InstructorDashboard() {
  const [section, setSection] = useState("Overview");

  const [menuOpen, setMenuOpen] = useState(false);

  const [file, setFile] = useState(null);

  const [title, setTitle] = useState("");

  const sections = [
    "Overview",
    "My Courses",
    "My Students",
    "Class Schedule",
    "Upload & Send Materials",
    "Assignments",
    "Student Progress",
    "My Profile"
  ];

  return (
    <div className="min-h-screen bg-ivory lg:flex">

      <aside
        className="
          bg-burgundy text-white p-5
          lg:w-64 lg:shrink-0
        "
      >
        <div className="flex justify-between items-center">

          <div>
            <h2 className="text-2xl font-bold text-gold">
              G'EAGLE
            </h2>

            <p>Instructor Portal</p>
          </div>

          <button
            type="button"
            className="lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle instructor menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>

        <nav
          className={`
            ${menuOpen ? "flex" : "hidden"}
            lg:flex flex-col gap-2 mt-5
          `}
        >
          {sections.map((name) => (
            <button
              key={name}
              onClick={() => {
                setSection(name);
                setMenuOpen(false);
              }}
              className={`
                text-left rounded-lg p-3
                ${
                  section === name
                    ? "bg-gold text-charcoal"
                    : "hover:bg-white/10"
                }
              `}
            >
              {name}
            </button>
          ))}

          <Link to="/admin/login" className="p-3">
            Exit Portal
          </Link>

        </nav>
      </aside>

      <main className="flex-1 p-5 md:p-8 min-w-0">

        <h1 className="section-title">
          {section}
        </h1>

        <p className="text-gray-600 mt-2">
          Frontend preview — not authenticated.
        </p>

        {section === "Overview" ? (
          <>
            <div className="panel mt-6 bg-burgundy text-white">

              <h2 className="text-2xl font-bold">
                Welcome to your Instructor Dashboard
              </h2>

              <p className="mt-2">
                Manage your courses and teaching materials.
              </p>

            </div>

            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-6">

              {[
                "Assigned Courses",
                "Students",
                "Upcoming Classes",
                "Materials"
              ].map((name) => (
                <div className="panel" key={name}>

                  <p>{name}</p>

                  <strong className="text-3xl text-burgundy">
                    —
                  </strong>

                </div>
              ))}

            </div>

            <button
              className="btn-primary mt-6"
              onClick={() =>
                setSection("Upload & Send Materials")
              }
            >
              Upload & Send Materials
            </button>
          </>

        ) : section === "Upload & Send Materials" ? (

          <form
            className="panel mt-6 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();

              toast(
                "Preview only. Material was not uploaded or sent."
              );

              setFile(null);
              setTitle("");
              e.currentTarget.reset();
            }}
          >
            <h2 className="text-xl font-bold text-burgundy">
              Share Teaching Material
            </h2>

            <input
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Material title"
              required
            />

            <select
              className="form-input"
              required
              defaultValue=""
            >
              <option value="" disabled>
                Select course
              </option>

              {courses.map((course) => (
                <option
                  key={course.id}
                  value={course.id}
                >
                  {course.title}
                </option>
              ))}
            </select>

            <label className="block font-semibold">
              Upload Picture, PDF or Video
            </label>

            <input
              className="form-input"
              type="file"
              accept="image/*,application/pdf,video/*"
              onChange={(e) =>
                setFile(e.target.files?.[0] || null)
              }
              required
            />

            {file && (
              <p className="text-sm">
                Selected: {file.name}
              </p>
            )}

            <textarea
              className="form-input"
              placeholder="Message to students"
              rows="3"
            />

            <p className="text-gray-600">
              Recipient: enrolled students of the selected course
              (preview).
            </p>

            <button className="btn-primary">
              Preview Send
            </button>

          </form>

        ) : (

          <div className="panel mt-6">
            <p>
              No records available yet.
              Backend integration is pending.
            </p>
          </div>

        )}

      </main>
    </div>
  );
}

// ============================================
// APPLICATION ROUTES
// ============================================

export default function App() {
  return (
    <BrowserRouter>

      <Toaster position="top-right" />

      <Routes>

        {/* PUBLIC WEBSITE */}

        <Route element={<PublicLayout />}>

          <Route index element={<Home />} />

          <Route path="about" element={<About />} />

          <Route path="courses" element={<Courses />} />

          <Route
            path="marketplace"
            element={<Marketplace />}
          />

          <Route
            path="custom-order"
            element={<CustomOrder />}
          />

          <Route
            path="contact"
            element={<Contact />}
          />

          <Route
            path="login"
            element={<Login />}
          />

          <Route
            path="register"
            element={<Register />}
          />

        </Route>

        {/* STUDENT PORTAL */}

        <Route
          path="/student/dashboard"
          element={<StudentRoute />}
        />

        {/* STAFF PORTAL */}

        <Route
          path="/admin/login"
          element={<StaffLogin />}
        />

        <Route
          path="/instructor/register"
          element={<InstructorRegister />}
        />

        <Route
          path="/instructor/dashboard"
          element={<InstructorDashboard />}
        />

        {/* ADMINISTRATOR PORTAL */}

        <Route path="/admin" element={<AdminLayout />}>

          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<Dashboard />}
          />

          <Route
            path=":section"
            element={<Management />}
          />

        </Route>

        {/* FALLBACK */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </BrowserRouter>
  );
}

