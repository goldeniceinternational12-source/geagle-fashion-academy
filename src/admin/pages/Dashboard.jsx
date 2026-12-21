import {
  Users, GraduationCap, CreditCard, ShoppingBag
} from "lucide-react";

export default function Dashboard() {
  const stats = [
    ["Registered Students", 0, Users],
    ["Active Courses", 0, GraduationCap],
    ["Pending Payments", 0, CreditCard],
    ["Custom Orders", 0, ShoppingBag],
  ];

  return (
    <div>
      <p className="section-label">ADMINISTRATION</p>

      <h1 className="section-title">Dashboard Overview</h1>

      <p className="text-gray-600 mt-2 mb-8">
        Manage academy operations from one central dashboard.
      </p>

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map(([name, value, Icon]) => (
          <div
            key={name}
            className="bg-white rounded-xl p-6 border border-gold/30 shadow-sm"
          >
            <Icon className="text-burgundy mb-4" size={30} />
            <p className="text-gray-600">{name}</p>
            <h2 className="text-3xl font-bold text-burgundy mt-2">
              {value}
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