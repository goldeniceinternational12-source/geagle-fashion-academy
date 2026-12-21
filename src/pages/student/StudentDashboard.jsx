import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  UserRound,
  BookOpen,
  GraduationCap,
  FolderOpen,
  CalendarDays,
  ClipboardList,
  TrendingUp,
  CreditCard,
  ShoppingBag,
  LogOut,
  Menu,
  X
} from "lucide-react";

const studentMenu = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My Profile", icon: UserRound },
  { name: "My Courses", icon: BookOpen },
  { name: "Available Courses", icon: GraduationCap },
  { name: "Learning Materials", icon: FolderOpen },
  { name: "Class Schedule", icon: CalendarDays },
  { name: "Assignments", icon: ClipboardList },
  { name: "Course Progress", icon: TrendingUp },
  { name: "Payments", icon: CreditCard },
  { name: "Marketplace", icon: ShoppingBag }
];

const dashboardStats = [
  { title: "Enrolled Courses", icon: BookOpen },
  { title: "Learning Materials", icon: FolderOpen },
  { title: "Upcoming Classes", icon: CalendarDays },
  { title: "Assignments", icon: ClipboardList }
];

const descriptions = {
  "My Courses":
    "Your enrolled courses will appear here.",

  "Available Courses":
    "Explore courses available at the academy.",

  "Learning Materials":
    "Access pictures, PDFs and videos shared by your instructors.",

  "Class Schedule":
    "View your upcoming classes and lesson schedules.",

  "Assignments":
    "View assignments and submission deadlines.",

  "Course Progress":
    "Track your learning progress and course completion.",

  "Payments":
    "View bank transfer instructions and payment verification status.",

  "Marketplace":
    "Explore fashion products and collections."
};

export default function StudentDashboard() {
  const [section, setSection] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();

  function selectSection(name) {
    setSection(name);
    setMenuOpen(false);
  }

  function logout() {
    setSection("Overview");
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#faf7f2] lg:flex">

      {/* STUDENT SIDEBAR */}

      <aside className="bg-[#650c2b] text-white p-5 lg:w-72 lg:shrink-0">

        <div className="flex items-center justify-between">

          <div className="flex items-center gap-3">

            <img
              src="/images/logo.png"
              alt="G'EAGLE Academy Logo"
              className="w-14 h-14 object-contain"
            />

            <div>

              <h2 className="text-2xl font-bold text-[#e4bb64]">
                G'EAGLE
              </h2>

              <p className="text-sm">
                Student Portal
              </p>

            </div>

          </div>

          <button
            type="button"
            className="lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle student menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>

        <nav
          className={`${
            menuOpen ? "flex" : "hidden"
          } lg:flex flex-col gap-2 mt-8`}
        >

          {studentMenu.map(({ name, icon: Icon }) => (

            <button
              key={name}
              type="button"
              onClick={() => selectSection(name)}
              className={`flex items-center gap-3
                text-left px-4 py-3 rounded-lg transition
                ${
                  section === name
                    ? "bg-[#e4bb64] text-[#302117] font-semibold"
                    : "hover:bg-white/10"
                }`}
            >

              <Icon size={20} />

              <span>{name}</span>

            </button>

          ))}

          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 mt-4 rounded-lg hover:bg-white/10"
          >
            <LogOut size={20} />
            Back to Login
          </button>

        </nav>

      </aside>

      {/* MAIN DASHBOARD */}

      <main className="flex-1 min-w-0 p-5 md:p-8 lg:p-10">

        {/* HEADER */}

        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">

          <div>

            <p className="text-sm uppercase tracking-widest text-[#8a6230] font-semibold">
              Student Portal
            </p>

            <h1 className="text-3xl md:text-4xl font-bold text-[#650c2b] mt-2">
              {section}
            </h1>

          </div>

          <Link
            to="/"
            className="border border-[#650c2b] text-[#650c2b] rounded-lg px-4 py-2 hover:bg-[#650c2b] hover:text-white transition"
          >
            Academy Website
          </Link>

        </div>

        <p className="text-sm text-gray-500 mb-5">
          Dashboard preview — student data is not connected yet.
        </p>

        {/* OVERVIEW */}

        {section === "Overview" ? (

          <>

            <section className="bg-[#650c2b] text-white rounded-2xl p-6 md:p-10 shadow-lg">

              <p className="uppercase tracking-widest text-[#e4bb64] text-sm font-semibold">
                G'EAGLE Fashion Designing Academy
              </p>

              <h2 className="text-3xl md:text-4xl font-bold mt-3">
                Welcome to Your Student Dashboard
              </h2>

              <p className="text-gray-200 mt-4 max-w-2xl leading-relaxed">
                Your learning space for courses, fashion
                training materials, class schedules and
                academic progress.
              </p>

              <button
                type="button"
                onClick={() => selectSection("Available Courses")}
                className="mt-6 bg-[#e4bb64] text-[#302117] px-6 py-3 rounded-lg font-semibold hover:opacity-90"
              >
                Explore Courses
              </button>

            </section>

            {/* STATISTICS */}

            <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-8">

              {dashboardStats.map(({ title, icon: Icon }) => (

                <div
                  key={title}
                  className="bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]"
                >

                  <div className="w-12 h-12 rounded-lg bg-[#f7e9ed] flex items-center justify-center">

                    <Icon
                      size={26}
                      className="text-[#650c2b]"
                    />

                  </div>

                  <p className="text-gray-600 mt-4">
                    {title}
                  </p>

                  <h3 className="text-3xl font-bold text-[#650c2b] mt-2">
                    —
                  </h3>

                </div>

              ))}

            </div>

            {/* QUICK ACCESS */}

            <section className="mt-8 bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]">

              <h2 className="text-2xl font-bold text-[#650c2b]">
                Quick Access
              </h2>

              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">

                {studentMenu
                  .filter(({ name }) =>
                    [
                      "My Courses",
                      "Learning Materials",
                      "Payments"
                    ].includes(name)
                  )
                  .map(({ name, icon: Icon }) => (

                    <button
                      key={name}
                      type="button"
                      onClick={() => selectSection(name)}
                      className="flex items-center gap-3 border border-[#e5d8cb] rounded-lg p-4 text-left hover:bg-[#faf7f2] transition"
                    >

                      <Icon className="text-[#650c2b]" />

                      <span className="font-semibold">
                        {name}
                      </span>

                    </button>

                  ))}

              </div>

            </section>

            {/* RECENT ACTIVITY */}

            <section className="mt-8 bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]">

              <h2 className="text-2xl font-bold text-[#650c2b]">
                Recent Activity
              </h2>

              <p className="text-gray-500 mt-3">
                Your recent academy activities will appear here.
              </p>

            </section>

          </>

        ) : section === "My Profile" ? (

          <section className="bg-white rounded-xl p-6 shadow-sm">

            <UserRound
              size={42}
              className="text-[#650c2b]"
            />

            <h2 className="text-2xl font-bold text-[#650c2b] mt-4">
              Student Information
            </h2>

            <div className="space-y-4 mt-6">

              {["Full Name", "Email Address", "Student ID", "Account Status"].map(
                (label) => (

                  <div
                    key={label}
                    className="border-b border-gray-200 pb-3"
                  >

                    <p className="text-sm text-gray-500">
                      {label}
                    </p>

                    <p className="font-semibold text-gray-700">
                      Not loaded
                    </p>

                  </div>

                )
              )}

            </div>

          </section>

        ) : (

          <section className="bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]">

            <div className="w-14 h-14 rounded-xl bg-[#f7e9ed] flex items-center justify-center">

              {(() => {
                const Icon =
                  studentMenu.find(
                    (item) => item.name === section
                  )?.icon || BookOpen;

                return <Icon className="text-[#650c2b]" size={28} />;
              })()}

            </div>

            <h2 className="text-2xl font-bold text-[#650c2b] mt-4">
              {section}
            </h2>

            <p className="text-gray-600 mt-3">
              {descriptions[section]}
            </p>

            <p className="text-sm text-gray-500 mt-4">
              Backend connection pending.
            </p>

            {section === "Marketplace" && (

              <Link
                to="/marketplace"
                className="inline-block mt-5 bg-[#650c2b] text-white px-5 py-3 rounded-lg"
              >
                Visit Marketplace
              </Link>

            )}

          </section>

        )}

      </main>

    </div>
  );
}