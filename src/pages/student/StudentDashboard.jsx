import StudentAssignments from "./StudentAssignments";
import StudentPayments from "./StudentPayments";
import MaterialViewer from "./MaterialViewer";

import { useState, useEffect } from "react";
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
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
  FileText,
  Video,
  Image as ImageIcon
} from "lucide-react";

const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000/api";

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

function formatDate(date) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function formatPrice(price) {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2
  }).format(amount);
}

function getMaterialIcon(type) {
  if (type === "VIDEO") return Video;
  if (type === "IMAGE") return ImageIcon;
  return FileText;
}

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [section, setSection] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);

  const [student, setStudent] = useState(null);
  const [enrolments, setEnrolments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [materials, setMaterials] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = sessionStorage.getItem("geagle_student_token");

  function logout() {
    sessionStorage.removeItem("geagle_student_token");
    sessionStorage.removeItem("geagle_student_user");

    navigate("/login", { replace: true });
  }

  async function loadStudentData() {
    if (!token) {
      logout();
      return;
    }

    setLoading(true);
    setError("");

    try {
      const headers = {
        Authorization: `Bearer ${token}`
      };

      const endpoints = [
        `${API_URL}/student/dashboard`,
        `${API_URL}/student/courses`,
        `${API_URL}/student/materials`
      ];

      const responses = await Promise.all(
        endpoints.map((url) =>
          fetch(url, { headers })
        )
      );

      const results = await Promise.all(
        responses.map(async (response) => {
          const data = await response.json();

          if (response.status === 401 || response.status === 403) {
            throw new Error("SESSION_EXPIRED");
          }

          if (!response.ok || data.success === false) {
            throw new Error(
              data.message || "Unable to load student information."
            );
          }

          return data;
        })
      );

      const dashboardData = results[0];
      const courseData = results[1];
      const materialData = results[2];

      setStudent(dashboardData.student);
      setEnrolments(dashboardData.enrolments || []);
      setCourses(courseData.courses || []);
      setMaterials(materialData.materials || []);

    } catch (err) {
      if (err.message === "SESSION_EXPIRED") {
        logout();
        return;
      }

      setError(
        err.message || "Unable to connect to the academy server."
      );

    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudentData();
  }, []);

  function selectSection(name) {
    setSection(name);
    setMenuOpen(false);
  }

  const enrolledCourses = enrolments.map(
    (item) => item.course
  ).filter(Boolean);

  const availableCourses = courses.filter(
    (course) => !course.enrolled
  );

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
            Logout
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

          <div className="flex gap-3 flex-wrap">

            <button
              type="button"
              onClick={loadStudentData}
              disabled={loading}
              className="flex items-center gap-2 border border-[#650c2b] text-[#650c2b] rounded-lg px-4 py-2 hover:bg-[#650c2b] hover:text-white transition disabled:opacity-50"
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <Link
              to="/"
              className="border border-[#650c2b] text-[#650c2b] rounded-lg px-4 py-2 hover:bg-[#650c2b] hover:text-white transition"
            >
              Academy Website
            </Link>

          </div>

        </div>

        {/* LOADING */}

        {loading && (

          <div className="bg-white rounded-xl p-10 text-center shadow-sm">

            <RefreshCw
              className="animate-spin text-[#650c2b] mx-auto"
              size={35}
            />

            <p className="mt-4 text-gray-600">
              Loading your student information...
            </p>

          </div>

        )}

        {/* ERROR */}

        {!loading && error && (

          <div className="bg-white border border-red-200 rounded-xl p-6">

            <div className="flex items-center gap-3 text-red-700">

              <AlertCircle size={25} />

              <h2 className="font-bold text-lg">
                Unable to load student information
              </h2>

            </div>

            <p className="text-gray-600 mt-3">
              {error}
            </p>

            <button
              type="button"
              onClick={loadStudentData}
              className="mt-5 bg-[#650c2b] text-white px-5 py-3 rounded-lg"
            >
              Try Again
            </button>

          </div>

        )}

        {/* DASHBOARD CONTENT */}

        {!loading && !error && student && (

          <>

            {/* OVERVIEW */}

            {section === "Overview" && (

              <>

                <section className="bg-[#650c2b] text-white rounded-2xl p-6 md:p-10 shadow-lg">

                  <p className="uppercase tracking-widest text-[#e4bb64] text-sm font-semibold">
                    G'EAGLE Fashion Designing Academy
                  </p>

                  <h2 className="text-3xl md:text-4xl font-bold mt-3">
                    Welcome, {student.fullName}
                  </h2>

                  <p className="text-gray-200 mt-4 max-w-2xl leading-relaxed">
                    Welcome to your learning space. Access your courses,
                    training materials and academy information here.
                  </p>

                  <button
                    type="button"
                    onClick={() => selectSection("Available Courses")}
                    className="mt-6 bg-[#e4bb64] text-[#302117] px-6 py-3 rounded-lg font-semibold hover:opacity-90"
                  >
                    Explore Courses
                  </button>

                </section>

                {/* REAL STATISTICS */}

                <div className="grid sm:grid-cols-2 gap-5 mt-8">

                  {[
                    {
                      title: "Enrolled Courses",
                      value: enrolledCourses.length,
                      icon: BookOpen
                    },
                    {
                      title: "Learning Materials",
                      value: materials.length,
                      icon: FolderOpen
                    }
                  ].map(({ title, value, icon: Icon }) => (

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
                        {value}
                      </h3>

                    </div>

                  ))}

                </div>

                {/* ACCOUNT STATUS */}

                <section className="mt-8 bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]">

                  <h2 className="text-xl font-bold text-[#650c2b]">
                    Account Information
                  </h2>

                  <div className="flex flex-wrap gap-4 mt-5">

                    <div>
                      <p className="text-sm text-gray-500">
                        Account status
                      </p>

                      <p className="flex items-center gap-2 font-semibold text-green-700 mt-1">
                        <CheckCircle size={17} />
                        {student.approval}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500">
                        Registration date
                      </p>

                      <p className="font-semibold mt-1">
                        {formatDate(student.createdAt)}
                      </p>
                    </div>

                  </div>

                </section>

                {/* RECENT COURSES */}

                <section className="mt-8 bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]">

                  <h2 className="text-xl font-bold text-[#650c2b]">
                    My Recent Courses
                  </h2>

                  {enrolledCourses.length === 0 ? (

                    <p className="text-gray-500 mt-4">
                      You have not enrolled in any courses yet.
                    </p>

                  ) : (

                    <div className="grid md:grid-cols-2 gap-4 mt-5">

                      {enrolledCourses.slice(0, 4).map((course) => (

                        <div
                          key={course.id}
                          className="border border-[#eee4d8] rounded-lg p-4"
                        >

                          <h3 className="font-bold text-[#650c2b]">
                            {course.title}
                          </h3>

                          <p className="text-sm text-gray-600 mt-2">
                            {course.description}
                          </p>

                        </div>

                      ))}

                    </div>

                  )}

                </section>

              </>

            )}

            {/* MY PROFILE */}

            {section === "My Profile" && (

              <section className="bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]">

                <UserRound
                  size={42}
                  className="text-[#650c2b]"
                />

                <h2 className="text-2xl font-bold text-[#650c2b] mt-4">
                  Student Information
                </h2>

                <div className="space-y-5 mt-6">

                  {[
                    ["Full Name", student.fullName],
                    ["Email Address", student.email],
                    ["Phone Number", student.phone || "Not provided"],
                    ["Student ID", student.id],
                    ["Account Role", student.role],
                    ["Account Status", student.approval],
                    ["Registration Date", formatDate(student.createdAt)]
                  ].map(([label, value]) => (

                    <div
                      key={label}
                      className="border-b border-gray-200 pb-3"
                    >

                      <p className="text-sm text-gray-500">
                        {label}
                      </p>

                      <p className="font-semibold text-gray-800 mt-1 break-all">
                        {value}
                      </p>

                    </div>

                  ))}

                </div>

              </section>

            )}

            {/* MY COURSES */}

            {section === "My Courses" && (

              <section className="bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]">

                <h2 className="text-2xl font-bold text-[#650c2b]">
                  My Enrolled Courses
                </h2>

                {enrolledCourses.length === 0 ? (

                  <div className="text-center py-12">

                    <BookOpen
                      size={45}
                      className="mx-auto text-[#650c2b]"
                    />

                    <p className="text-gray-600 mt-4">
                      You have not enrolled in a course yet.
                    </p>

                    <button
                      type="button"
                      onClick={() => selectSection("Available Courses")}
                      className="mt-5 bg-[#650c2b] text-white px-5 py-3 rounded-lg"
                    >
                      Browse Courses
                    </button>

                  </div>

                ) : (

                  <div className="grid md:grid-cols-2 gap-5 mt-6">

                    {enrolledCourses.map((course) => (

                      <div
                        key={course.id}
                        className="border border-[#eee4d8] rounded-xl overflow-hidden"
                      >

                        {course.imageUrl && (

                          <img
                            src={course.imageUrl}
                            alt={course.title}
                            className="w-full h-48 object-cover"
                          />

                        )}

                        <div className="p-5">

                          <h3 className="font-bold text-xl text-[#650c2b]">
                            {course.title}
                          </h3>

                          <p className="text-gray-600 mt-2">
                            {course.description}
                          </p>

                          <p className="text-sm text-gray-500 mt-3">
                            {formatPrice(course.price)}
                          </p>

                          <span className="inline-flex items-center gap-2 mt-4 text-green-700 font-semibold text-sm">
                            <CheckCircle size={17} />
                            Enrolled
                          </span>

                        </div>

                      </div>

                    ))}

                  </div>

                )}

              </section>

            )}

            {/* AVAILABLE COURSES */}

            {section === "Available Courses" && (

              <section className="bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]">

                <h2 className="text-2xl font-bold text-[#650c2b]">
                  Academy Courses
                </h2>

                <p className="text-gray-600 mt-2">
                  Browse the courses currently listed in the academy.
                </p>

                {courses.length === 0 ? (

                  <p className="text-gray-500 mt-6">
                    No courses have been added to the database yet.
                  </p>

                ) : (

                  <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5 mt-6">

                    {courses.map((course) => (

                      <div
                        key={course.id}
                        className="border border-[#eee4d8] rounded-xl overflow-hidden"
                      >

                        {course.imageUrl && (

                          <img
                            src={course.imageUrl}
                            alt={course.title}
                            className="w-full h-44 object-cover"
                          />

                        )}

                        <div className="p-5">

                          <h3 className="font-bold text-lg text-[#650c2b]">
                            {course.title}
                          </h3>

                          <p className="text-gray-600 text-sm mt-2">
                            {course.description}
                          </p>

                          <p className="font-bold text-[#650c2b] mt-4">
                            {formatPrice(course.price)}
                          </p>

                          {course.enrolled ? (

                            <span className="inline-block mt-4 bg-green-100 text-green-800 px-4 py-2 rounded-lg text-sm font-semibold">
                              Already Enrolled
                            </span>

                          ) : (

                            <span className="inline-block mt-4 bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm">
                              Not enrolled
                            </span>

                          )}

                        </div>

                      </div>

                    ))}

                  </div>

                )}

              </section>

            )}

            {/* LEARNING MATERIALS */}

            {section === "Learning Materials" && (

              <section className="bg-white rounded-xl p-6 shadow-sm border border-[#eee4d8]">

                <h2 className="text-2xl font-bold text-[#650c2b]">
                  Learning Materials
                </h2>

                <p className="text-gray-600 mt-2">
                  Materials shared by your instructors for your enrolled courses.
                </p>

                {materials.length === 0 ? (

                  <div className="text-center py-12">

                    <FolderOpen
                      size={45}
                      className="mx-auto text-[#650c2b]"
                    />

                    <p className="text-gray-500 mt-4">
                      No learning materials are available yet.
                    </p>

                  </div>

                ) : (

                  <div className="space-y-4 mt-6">

                    {materials.map((material) => {

                      const Icon = getMaterialIcon(material.type);

                      return (

                        <div
                          key={material.id}
                          className="border border-[#eee4d8] rounded-xl p-5"
                        >

                          <div className="flex items-start gap-4">

                            <div className="bg-[#f7e9ed] p-3 rounded-lg">

                              <Icon
                                size={25}
                                className="text-[#650c2b]"
                              />

                            </div>

                            <div className="flex-1 min-w-0">

                              <h3 className="font-bold text-[#650c2b]">
                                {material.title}
                              </h3>

                              <p className="text-sm text-gray-600 mt-1">
                                {material.description || "No description provided."}
                              </p>

                              <div className="text-sm text-gray-500 mt-3 space-y-1">

                                <p>
                                  Course: {material.course?.title || "Not specified"}
                                </p>

                                <p>
                                  Instructor: {material.instructor?.fullName || "Not specified"}
                                </p>

                                <p>
                                  Type: {material.type}
                                </p>

                                <p>
                                  Added: {formatDate(material.createdAt)}
                                </p>

                              </div>

                              <MaterialViewer
  material={material}
  token={token}
/>

                            </div>

                          </div>

                        </div>

                      );

                    })}

                  </div>

                )}

              </section>

            )}

            {section === "Payments" && (
              <StudentPayments courses={courses} token={token} />
            )}

            {section === "Assignments" && (
              <StudentAssignments token={token} />
            )}

            {/* OTHER SECTIONS */}

            {[
              "Class Schedule",
              "Assignments",
              "Course Progress"
            ].includes(section) && (

              <section className="bg-white rounded-xl p-8 shadow-sm border border-[#eee4d8]">

                <div className="w-14 h-14 rounded-xl bg-[#f7e9ed] flex items-center justify-center">

                  {(() => {
                    const Icon = studentMenu.find(
                      (item) => item.name === section
                    )?.icon || Clock;

                    return <Icon className="text-[#650c2b]" size={28} />;
                  })()}

                </div>

                <h2 className="text-2xl font-bold text-[#650c2b] mt-4">
                  {section}
                </h2>

                <p className="text-gray-600 mt-3">

                </p>

              </section>

            )}

            {/* MARKETPLACE */}

            {section === "Marketplace" && (

              <section className="bg-white rounded-xl p-8 shadow-sm border border-[#eee4d8]">

                <ShoppingBag
                  size={45}
                  className="text-[#650c2b]"
                />

                <h2 className="text-2xl font-bold text-[#650c2b] mt-4">
                  Fashion Marketplace
                </h2>

                <p className="text-gray-600 mt-3">
                  Explore fashion products and collections from the academy.
                </p>

                <Link
                  to="/marketplace"
                  className="inline-block mt-5 bg-[#650c2b] text-white px-5 py-3 rounded-lg"
                >
                  Visit Marketplace
                </Link>

              </section>

            )}

          </>

        )}

      </main>

    </div>
  );
}
