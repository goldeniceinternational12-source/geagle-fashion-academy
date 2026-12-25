import { useEffect, useState } from "react";
import {
  Users,
  GraduationCap,
  CreditCard,
  ShoppingBag
} from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCourses: 0,
    pendingPayments: 0,
    customOrders: null
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStats() {
      try {
        const token = sessionStorage.getItem("geagle_admin_token");

        if (!token) {
          throw new Error("Your session has expired. Please log in again.");
        }

        const response = await fetch(
          `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/admin/dashboard-stats`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load statistics.");
        }

        setStats(data.stats);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadStats();
  }, []);

  const cards = [
    ["Registered Students", stats.totalStudents, Users],
    ["Active Courses", stats.totalCourses, GraduationCap],
    ["Pending Payments", stats.pendingPayments, CreditCard],
    [
      "Custom Orders",
      stats.customOrders === null ? "Not set up" : stats.customOrders,
      ShoppingBag
    ]
  ];

  return (
    <div>
      <p className="section-label">ADMINISTRATION</p>

      <h1 className="section-title">Dashboard Overview</h1>

      <p className="text-gray-600 mt-2 mb-8">
        Manage academy operations from one central dashboard.
      </p>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {cards.map(([name, value, Icon]) => (
          <div
            key={name}
            className="bg-white rounded-xl p-6 border border-gold/30 shadow-sm"
          >
            <Icon className="text-burgundy mb-4" size={30} />

            <p className="text-gray-600">{name}</p>

            <h2 className="text-3xl font-bold text-burgundy mt-2">
              {loading ? "..." : value}
            </h2>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl p-6 mt-8 shadow-sm">
        <h2 className="text-xl font-bold text-burgundy">
          Recent Activity
        </h2>

        <p className="text-gray-500 mt-4">
          No recent activity yet.
        </p>
      </div>
    </div>
  );
}
