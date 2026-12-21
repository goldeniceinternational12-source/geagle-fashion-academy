import { NavLink, Outlet, Link } from "react-router-dom";
import {
  LayoutDashboard, Users, GraduationCap, BookOpen,
  CreditCard, ShoppingBag, Package, Mail, LogOut
} from "lucide-react";

const menu = [
  ["Dashboard", "/admin", LayoutDashboard],
  ["Students", "/admin/students", Users],
  ["Instructors", "/admin/instructors", GraduationCap],
  ["Courses", "/admin/courses", BookOpen],
  ["Payments", "/admin/payments", CreditCard],
  ["Marketplace", "/admin/marketplace", ShoppingBag],
  ["Orders", "/admin/orders", Package],
  ["Enquiries", "/admin/enquiries", Mail],
];

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-ivory flex flex-col md:flex-row">
      <aside className="bg-burgundy text-white md:w-64 p-5">
        <h1 className="text-2xl font-serif text-gold font-bold">
          G'EAGLE
        </h1>

        <p className="text-sm mb-6">Administrator Portal</p>

        <nav className="flex flex-wrap md:flex-col gap-2">
          {menu.map(([name, path, Icon]) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg ${
                  isActive ? "bg-gold text-charcoal" : "hover:bg-white/10"
                }`
              }
            >
              <Icon size={19} />
              {name}
            </NavLink>
          ))}

          <Link to="/" className="flex items-center gap-3 px-4 py-3">
            <LogOut size={19} /> Back to Website
          </Link>
        </nav>
      </aside>

      <main className="flex-1 p-5 md:p-8 min-w-0">
        <Outlet />
      </main>
    </div>
  );
}