import CustomerOrderForm from "./pages/CustomerOrderForm";
import OrderManagement from "./admin/pages/OrderManagement";
import EnquiryManagement from "./admin/pages/EnquiryManagement";
import AdminPasswordSettings from "./AdminPasswordSettings";
import InstructorAssignments from "./pages/instructor/InstructorAssignments";
import PaymentManagement from "./admin/pages/PaymentManagement";
import StudentManagement from "./admin/pages/StudentManagement";
import CourseManagement from "./admin/pages/CourseManagement";
import InstructorInterviewPortal from "./pages/instructor/InterviewPortal";
import InstructorManagement from "./admin/pages/InstructorManagement";
import { useParams as useInterviewParams } from "react-router-dom";
import { CalendarDays as InterviewCalendarIcon } from "lucide-react";
import InterviewManagement from "./admin/pages/InterviewManagement";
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

import RealInstructorLogin from "./pages/instructor/InstructorLogin";
import RealInstructorRegister from "./pages/instructor/InstructorRegister";
import StudentDashboard from "./pages/student/StudentDashboard";
import AdminLogin from "./admin/pages/AdminLogin";

import images from "./data/images";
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
  sessionStorage.setItem("geagle_student_token", token);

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
// ADMIN SESSION
// ============================================

function AdminRoute() {
  const token = sessionStorage.getItem(
    "geagle_admin_token"
  );

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

function clearAdminSession() {
  sessionStorage.removeItem("geagle_admin_token");
  sessionStorage.removeItem("geagle_admin_user");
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
// PUBLIC WEBSITE LOGO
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
        className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 xl:w-20 xl:h-20 object-contain"
      />

      <div className="leading-tight">
        <h2 className="text-xl lg:text-2xl xl:text-3xl font-bold text-burgundy">
          G'EAGLE
        </h2>

        <p className="text-[10px] lg:text-xs xl:text-sm text-gray-600">
          Fashion Designing Academy
        </p>
      </div>
    </Link>
  );
}

// ============================================
// STAFF PORTAL LOGO
// NOT CLICKABLE - NO WEBSITE REDIRECTION
// ============================================

function StaffLogo({ portalName }) {
  return (
    <div className="flex items-center gap-3">
      <img
        src="/images/logo.png"
        alt="G'EAGLE Academy Logo"
        className="w-16 h-16 object-contain rounded-lg bg-white p-1"
      />

      <div>
        <h2 className="text-2xl font-bold text-gold">
          G'EAGLE
        </h2>

        <p className="text-sm text-white">
          {portalName}
        </p>
      </div>
    </div>
  );
}

// ============================================
// RESPONSIVE PUBLIC NAVBAR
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

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      <div className="mx-auto w-full max-w-[1600px] px-4 sm:px-6 lg:px-5 xl:px-8 2xl:px-12 flex items-center justify-between gap-3 py-3">

        <Logo />

        <nav
          className="hidden lg:flex items-center justify-end gap-4 xl:gap-6 2xl:gap-7"
          aria-label="Main navigation"
        >
          {navigation.map(([name, path]) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                `whitespace-nowrap text-sm xl:text-base font-medium transition-colors ${
                  isActive
                    ? "text-burgundy font-bold"
                    : "text-charcoal hover:text-burgundy"
                }`
              }
            >
              {name}
            </NavLink>
          ))}

          <Link
            to={portalPath}
            className="inline-flex items-center justify-center whitespace-nowrap rounded-lg bg-burgundy text-white px-3 py-2.5 xl:px-5 text-xs xl:text-sm font-semibold hover:opacity-90 transition"
          >
            {portalLabel}
          </Link>
        </nav>

        <button
          type="button"
          className="lg:hidden flex items-center justify-center w-11 h-11 rounded-lg text-burgundy hover:bg-gray-100"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-navigation"
          className="lg:hidden px-6 pt-2 pb-6 flex flex-col gap-2 bg-white border-t border-gray-100"
          aria-label="Mobile navigation"
        >
          {navigation.map(([name, path]) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `px-4 py-3 rounded-lg font-medium ${
                  isActive
                    ? "bg-burgundy text-white"
                    : "text-charcoal hover:bg-gray-100"
                }`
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

            <Link to="/instructor/login">
              Instructor Login
            </Link>

            <Link to="/admin/login">
              Administrator Login
            </Link>

            <Link to="/custom-order">
              Custom Orders
            </Link>
          </div>
        </div>
      </div>

      <p className="text-center text-gray-400 border-t border-gray-700 mt-8 pt-5 px-4">
        &copy; {new Date().getFullYear()} G'EAGLE Fashion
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
      text: "Professional fashion training for aspiring designers.",
      link: "/courses"
    },
    {
      title: "Fashion Marketplace",
      icon: ShoppingBag,
      text: "Discover beautiful African fashion collections.",
      link: "/marketplace"
    },
    {
      title: "Custom Designs",
      icon: Scissors,
      text: "Request a unique outfit made to your measurements.",
      link: "/custom-order"
    }
  ];

  return (
    <>
      <section
        className="min-h-[520px] md:min-h-[620px] flex items-center bg-cover bg-center bg-burgundy"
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
          <p className="uppercase tracking-[0.25em] text-gold font-semibold mb-5">
            G'EAGLE Fashion Designing Academy
          </p>

          <h1 className="text-4xl md:text-6xl xl:text-7xl font-bold max-w-3xl leading-tight">
            Where Creativity Meets Fashion Excellence
          </h1>

          <p className="text-lg md:text-xl max-w-xl mt-6 text-gray-200">
            Learn professional fashion designing, discover
            beautiful African fashion and turn your creativity
            into a successful business.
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
          {features.map(({ title, icon: Icon, text, link }) => (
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

              <span className="flex items-center gap-2 text-burgundy font-semibold mt-5">
                Learn More <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white py-20">
        <div className="content-container grid md:grid-cols-2 items-center gap-10">
          <img
            src={images.training}
            alt="Fashion design training"
            className="w-full h-96 object-cover rounded-2xl"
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

          <Link to="/register" className="btn-gold mt-6">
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

      <div className="grid md:grid-cols-2 gap-10 mt-10 items-center">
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
            className="bg-white rounded-2xl overflow-hidden shadow-sm"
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
            className="bg-white rounded-2xl overflow-hidden shadow-sm"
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
  return <CustomerOrderForm image={images.customOrder} />;
}

// ============================================
// CONTACT PAGE
// ============================================

function Contact() {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    const enquiryData = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message")
    };

    try {
      setSubmitting(true);

      const response = await fetch(`${API_URL}/enquiries`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(enquiryData)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to submit your enquiry.");
      }

      toast.success("Your enquiry has been submitted successfully.");
      form.reset();
    } catch (error) {
      console.error("Enquiry submission:", error);
      toast.error(error.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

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
          onSubmit={handleSubmit}
        >
          <h2 className="text-2xl font-bold text-burgundy">
            Send an Enquiry
          </h2>

          <input
            className="form-input"
            name="name"
            placeholder="Full name"
            required
          />

          <input
            className="form-input"
            name="email"
            type="email"
            placeholder="Email address"
            required
          />

          <input
            className="form-input"
            name="subject"
            placeholder="Subject"
            required
          />

          <textarea
            className="form-input"
            name="message"
            rows="5"
            placeholder="Your message"
            required
          />

          <button
            type="submit"
            className="btn-primary w-full"
            disabled={submitting}
          >
            {submitting ? "Sending..." : "Send Enquiry"}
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

  const [showPassword, setShowPassword] = useState(false);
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
        fullName: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim(),
        password: form.password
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

        <div className="relative">
          <input
            className="form-input pr-20"
            name="password"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            autoComplete="new-password"
            minLength={8}
            value={form.password}
            onChange={update}
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-burgundy font-semibold text-sm"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={loading}
        >
          {loading ? "Creating account..." : "Create Account"}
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

  const [showPassword, setShowPassword] = useState(false);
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

      toast.success("Welcome to your student dashboard!");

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
          <img
            src="/images/logo.png"
            alt="G'EAGLE Academy Logo"
            className="w-24 h-24 object-contain mx-auto"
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

        <div className="relative">
          <input
            className="form-input pr-20"
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-burgundy font-semibold text-sm"
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login to Dashboard"}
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
  ["Interviews", "/admin/interviews", InterviewCalendarIcon],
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
// ADMINISTRATOR LAYOUT
// NO BACK TO WEBSITE
// ============================================

function AdminLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  function logout() {
    clearAdminSession();

    navigate("/admin/login", {
      replace: true
    });

    toast.success("Administrator logged out.");
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-ivory">

      <aside className="bg-burgundy text-white lg:w-72 lg:shrink-0 p-5">

        <div className="flex items-center justify-between gap-2">

          <StaffLogo portalName="Super Admin Portal" />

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
          className={`${
            menuOpen ? "flex" : "hidden"
          } lg:flex flex-col gap-2 mt-6`}
        >
          {adminMenu.map(([name, path, Icon]) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg ${
                  isActive
                    ? "bg-gold text-charcoal"
                    : "hover:bg-white/10"
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}

          <div className="border-t border-white/20 mt-3 pt-3">
            <button
              type="button"
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/10 rounded-lg"
            >
              <LogOut size={19} />
              Logout
            </button>
          </div>

        </nav>
      </aside>

      <main className="flex-1 p-5 md:p-8 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}

// ============================================
// ADMIN DASHBOARD
// ============================================

function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    pendingPayments: 0,
    totalInstructors: 0,
    totalEnquiries: 0,
    customOrders: null
  });

  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const token = sessionStorage.getItem("geagle_admin_token");

        if (!token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch(
          `${API_URL}/admin/dashboard-stats`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load dashboard statistics.");
        }

        setStats(data.stats);
        setActivity(data.activity || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  const cards = [
    ["Registered Students", stats.totalStudents, Users],
    ["Active Courses", stats.totalCourses, BookOpen],
    ["Pending Payments", stats.pendingPayments, CreditCard],
    ["Custom Orders", stats.customOrders === null ? "Not set up" : stats.customOrders, Package],
    ["Instructors", stats.totalInstructors, UserRound],
    ["Enquiries", stats.totalEnquiries, Mail]
  ];

  return (
    <div>
      <p className="section-label">Administration</p>

      <h1 className="section-title mt-2">
        Dashboard Overview
      </h1>

      <p className="text-gray-600 mt-2">
        Manage academy activities from one central dashboard.
      </p>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mt-6">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 mt-8">
        {cards.map(([name, value, Icon]) => (
          <div key={name} className="panel">
            <Icon size={30} className="text-burgundy mb-3" />

            <p className="text-gray-600">{name}</p>

            <h2 className="text-4xl text-burgundy font-bold mt-2">
              {loading ? "..." : value}
            </h2>
          </div>
        ))}
      </div>

      <div className="panel mt-8">
        <h2 className="text-2xl font-bold text-burgundy">
          Recent Activity
        </h2>

        {loading ? (
          <p className="text-gray-500 mt-4">
            Loading recent activity...
          </p>
        ) : activity.length === 0 ? (
          <p className="text-gray-500 mt-4">
            No recent activity to display.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {activity.map((item, index) => (
              <div
                key={`${item.title}-${item.createdAt}-${index}`}
                className="border-b border-gray-100 pb-4 last:border-0"
              >
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                  <div>
                    <p className="font-semibold text-burgundy">
                      {item.title}
                    </p>

                    <p className="text-gray-600 text-sm mt-1">
                      {item.description}
                    </p>
                  </div>

                  <p className="text-gray-500 text-xs">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================
// ADMIN MANAGEMENT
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

  if (section === "settings") {
    return (
      <div>
        <p className="section-label">Administration</p>
        <h1 className="section-title mt-2">Academy Settings</h1>
        <AdminPasswordSettings />
      </div>
    );
  }

  return (
    <div>
      <p className="section-label">Administration</p>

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
          No records available yet.
        </p>
      </div>
    </div>
  );
}

// ============================================
// INSTRUCTOR DASHBOARD
// NO BACK TO WEBSITE
// ============================================

function InstructorDashboard() {
  const [section, setSection] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [assignedCourses, setAssignedCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const API_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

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

  useEffect(() => {
    async function loadCourses() {
      try {
        const token = sessionStorage.getItem(
          "geagle_instructor_token"
        );

        const response = await fetch(
          `${API_URL}/materials/courses`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load courses."
          );
        }

        setAssignedCourses(data.courses || []);
      } catch (error) {
        toast.error(error.message);
      } finally {
        setLoading(false);
      }
    }

    loadCourses();
  }, []);

  function logout() {
    sessionStorage.removeItem("geagle_instructor_token");
    sessionStorage.removeItem("geagle_instructor_user");

    navigate("/instructor/login", {
      replace: true
    });

    toast.success("Instructor logged out.");
  }

  async function sendMaterial(e) {
    e.preventDefault();

    if (!title.trim() || !courseId || !file) {
      toast.error("Enter a title, select a course and choose a file.");
      return;
    }

    if (file.size > 100 * 1024 * 1024) {
      toast.error("File must not exceed 100 MB.");
      return;
    }

    const form = e.currentTarget;
    const token = sessionStorage.getItem(
      "geagle_instructor_token"
    );

    const formData = new FormData();

    formData.append("title", title.trim());
    formData.append("courseId", courseId);
    formData.append("description", description.trim());
    formData.append("file", file);

    setUploading(true);

    try {
      const response = await fetch(
        `${API_URL}/materials/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Material upload failed."
        );
      }

      toast.success("Material shared with enrolled students!");

      setTitle("");
      setDescription("");
      setFile(null);
      setCourseId("");
      form.reset();

    } catch (error) {
      toast.error(error.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ivory lg:flex">

      <aside className="bg-burgundy text-white p-5 lg:w-72 lg:shrink-0">

        <div className="flex justify-between items-center gap-2">
          <StaffLogo portalName="Instructor Portal" />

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
          className={`${
            menuOpen ? "flex" : "hidden"
          } lg:flex flex-col gap-2 mt-5`}
        >
          {sections.map((name) => (
            <button
              type="button"
              key={name}
              onClick={() => {
                setSection(name);
                setMenuOpen(false);
              }}
              className={`text-left rounded-lg p-3 ${
                section === name
                  ? "bg-gold text-charcoal"
                  : "hover:bg-white/10"
              }`}
            >
              {name}
            </button>
          ))}

          <div className="border-t border-white/20 mt-3 pt-3">
            <button
              type="button"
              onClick={logout}
              className="w-full p-3 text-left flex items-center gap-2 hover:bg-white/10 rounded-lg"
            >
              <LogOut size={18} />
              Logout
            </button>
          </div>
        </nav>
      </aside>

      <main className="flex-1 p-5 md:p-8 min-w-0">

        <h1 className="section-title">{section}</h1>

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
                ["Assigned Courses", assignedCourses.length],
                ["Students", 0],
                ["Upcoming Classes", 0],
                ["Materials", 0]
              ].map(([name, value]) => (
                <div className="panel" key={name}>
                  <p>{name}</p>
                  <strong className="text-3xl text-burgundy">
                    {value}
                  </strong>
                </div>
              ))}
            </div>

            <button
              type="button"
              className="btn-primary mt-6"
              onClick={() => setSection("Upload & Send Materials")}
            >
              Upload & Send Materials
            </button>
          </>
        ) : section === "My Courses" ? (
          <div className="panel mt-6 space-y-4">
            <h2 className="text-xl font-bold text-burgundy">
              Your Assigned Courses
            </h2>

            {loading ? (
              <p>Loading courses...</p>
            ) : assignedCourses.length === 0 ? (
              <p>No courses have been assigned to you yet.</p>
            ) : (
              assignedCourses.map((course) => (
                <div
                  key={course.id}
                  className="border rounded-xl p-4"
                >
                  <h3 className="font-bold">{course.title}</h3>
                  <p>{course.description}</p>
                </div>
              ))
            )}
          </div>
        ) : section === "Upload & Send Materials" ? (
          <form
            className="panel mt-6 space-y-4"
            onSubmit={sendMaterial}
          >
            <h2 className="text-xl font-bold text-burgundy">
              Share Teaching Material
            </h2>

            <label className="block font-semibold">
              Material Title
            </label>

            <input
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter material title"
              required
            />

            <label className="block font-semibold">
              Select Assigned Course
            </label>

            <select
              className="form-input"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              required
              disabled={loading}
            >
              <option value="" disabled>
                {loading ? "Loading courses..." : "Select course"}
              </option>

              {assignedCourses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.title}
                </option>
              ))}
            </select>

            {!loading && assignedCourses.length === 0 && (
              <p className="text-red-600">
                No assigned courses. Ask the administrator
                to assign a course to your instructor account.
              </p>
            )}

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

            <p className="text-sm text-gray-600">
              Maximum file size: 100 MB.
            </p>

            {file && (
              <p className="text-sm text-green-700">
                Selected: {file.name}
              </p>
            )}

            <label className="block font-semibold">
              Message to Students
            </label>

            <textarea
              className="form-input"
              placeholder="Add instructions or a description"
              rows="4"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <p className="text-gray-600">
              Recipient: enrolled students of the selected course.
            </p>

            <button
              type="submit"
              className="btn-primary disabled:opacity-50"
              disabled={
                uploading || loading || assignedCourses.length === 0
              }
            >
              {uploading ? "Uploading..." : "Upload & Send Material"}
            </button>
          </form>
        ) : (
                    <div className="panel mt-6">
            {section === "Assignments" ? (
              <InstructorAssignments />
            ) : (
              <p>No records available yet.</p>
            )}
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

          <Route
            path="about"
            element={<About />}
          />

          <Route
            path="courses"
            element={<Courses />}
          />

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

        {/* ADMINISTRATOR LOGIN */}

        <Route
          path="/admin/login"
          element={<AdminLogin />}
        />

        {/* INSTRUCTOR PORTAL */}

        <Route
          path="/instructor/login"
          element={<RealInstructorLogin />}
        />

        <Route
          path="/instructor/register"
          element={<RealInstructorRegister />}
        />

        <Route
          path="/instructor/dashboard"
          element={<InstructorDashboard />}
        />

        {/* ADMINISTRATOR PORTAL */}

        <Route element={<AdminRoute />}>
          <Route
            path="/admin"
            element={<AdminLayout />}
          >
            <Route
              index
              element={
                <Navigate
                  to="dashboard"
                  replace
                />
              }
            />

            <Route
              path="dashboard"
              element={<Dashboard />}
            />

            <Route
              path=":section"
              element={<AdminSectionRouter />}
            />
          </Route>
        </Route>

        {/* FALLBACK */}

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      <Route path="/instructor/interviews" element={<InstructorInterviewPortal />} />
</Routes>
    </BrowserRouter>
  );
}
function AdminSectionRouter() {
    const { section } = useInterviewParams();

    if (section === "instructors") {
        return <InstructorManagement />;
    }

    if (section === "interviews") {
        return <InterviewManagement />;
    }

    if (section === "courses") { return <CourseManagement />; }
    if (section === "students") { return <StudentManagement />; }
    if (section === "payments") { return <PaymentManagement />; }
    if (section === "orders") { return <OrderManagement />; }
    if (section === "enquiries") { return <EnquiryManagement />; }
    return <Management />;
}
