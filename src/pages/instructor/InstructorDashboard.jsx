import { useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  CalendarDays,
  FileText,
  ClipboardList,
  TrendingUp,
  UserCircle,
  Menu,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import InstructorAssignments from "./InstructorAssignments";
import InstructorMaterials from "./InstructorMaterials";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "My Courses", icon: BookOpen },
  { name: "My Students", icon: Users },
  { name: "Class Schedule", icon: CalendarDays },
  { name: "Training Materials", icon: FileText },
  { name: "Assignments", icon: ClipboardList },
  { name: "Student Progress", icon: TrendingUp },
  { name: "My Profile", icon: UserCircle },
];

export default function InstructorDashboard() {
  const [active, setActive] = useState("Overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const stats = [
    { label: "Assigned Courses", value: 0, icon: BookOpen },
    { label: "Total Students", value: 0, icon: Users },
    { label: "Upcoming Classes", value: 0, icon: CalendarDays },
    { label: "Assignments", value: 0, icon: ClipboardList },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] lg:flex">

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "block" : "hidden"
        } w-full bg-[#6D1538] text-white lg:block lg:min-h-screen lg:w-64`}
      >
        <div className="border-b border-white/20 p-6">
          <h2 className="text-2xl font-bold text-[#C5A46D]">
            G'EAGLE
          </h2>
          <p className="text-sm">Fashion Academy</p>
          <p className="mt-3 text-xs uppercase tracking-widest">
            Instructor Portal
          </p>
        </div>

        <nav className="space-y-2 p-4">
          {menuItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              onClick={() => {
                setActive(name);
                setSidebarOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left ${
                active === name
                  ? "bg-[#C5A46D] text-[#1C1C1C]"
                  : "hover:bg-white/10"
              }`}
            >
              <Icon size={20} />
              {name}
            </button>
          ))}

          <button
            onClick={() => navigate("/admin/login")}
            className="mt-6 flex w-full items-center gap-3 rounded-lg px-4 py-3 hover:bg-white/10"
          >
            <LogOut size={20} />
            Exit Portal
          </button>
        </nav>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 p-5 md:p-8">

        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg border p-2 lg:hidden"
              aria-label="Toggle sidebar"
            >
              <Menu />
            </button>

            <h1 className="text-2xl font-bold text-[#6D1538] md:text-3xl">
              {active}
            </h1>
          </div>

          <UserCircle size={36} className="text-[#6D1538]" />
        </header>

        {active === "Overview" ? (
          <>
            <section className="mb-8 rounded-2xl bg-[#6D1538] p-6 text-white">
              <h2 className="text-2xl font-bold">
                Welcome to your Instructor Dashboard
              </h2>
              <p className="mt-2 text-[#FAF7F2]">
                Manage your courses, students and teaching activities.
              </p>
            </section>

            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map(({ label, value, icon: Icon }) => (
                <div
                  key={label}
                  className="rounded-xl border border-[#C5A46D]/30 bg-white p-5 shadow-sm"
                >
                  <Icon className="mb-3 text-[#6D1538]" size={28} />
                  <p className="text-sm text-gray-600">{label}</p>
                  <p className="text-3xl font-bold text-[#1C1C1C]">
                    {value}
                  </p>
                </div>
              ))}
            </section>

            <section className="mt-8 rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#6D1538]">
                Upcoming Classes
              </h2>
              <p className="mt-3 text-gray-500">
                No classes have been assigned yet.
              </p>
            </section>

            <section className="mt-6 rounded-xl bg-white p-6 shadow-sm">
              <h2 className="text-xl font-bold text-[#6D1538]">
                Recent Activity
              </h2>
              <p className="mt-3 text-gray-500">
                No recent activity.
              </p>
            </section>
          </>
        ) : (
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-bold text-[#6D1538]">
              {active}
            </h2>

            {active === "Assignments" ? (
              <InstructorAssignments />
            ) : active === "Training Materials" ? (
              <InstructorMaterials />
            ) : (
              <p className="mt-3 text-gray-500">
                No records available yet.
              </p>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
