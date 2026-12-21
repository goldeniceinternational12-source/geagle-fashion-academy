import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [menu, setMenu] = useState(false);

  const links = [
    ["Home", "/"],
    ["About", "/about"],
    ["Courses", "/courses"],
    ["Marketplace", "/marketplace"],
    ["Custom Orders", "/custom-order"],
    ["Contact", "/contact"],
  ];

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-5 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full border-2 border-gold
                          flex items-center justify-center text-burgundy font-bold">
            G
          </div>

          <div>
            <h1 className="text-xl font-serif font-bold text-burgundy">
              G'EAGLE
            </h1>
            <p className="text-xs text-charcoal">
              Fashion Designing Academy
            </p>
          </div>
        </Link>

        <nav className="hidden xl:flex items-center gap-5">
          {links.map(([name, path]) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              className={({ isActive }) =>
                isActive
                  ? "text-burgundy font-bold"
                  : "text-charcoal hover:text-burgundy"
              }
            >
              {name}
            </NavLink>
          ))}

          <Link to="/login" className="btn-primary">
            Login
          </Link>
        </nav>

        <button
          className="xl:hidden text-burgundy"
          onClick={() => setMenu(!menu)}
          aria-label="Toggle navigation"
        >
          {menu ? <X /> : <Menu />}
        </button>
      </div>

      {menu && (
        <nav className="xl:hidden px-6 pb-5 flex flex-col gap-4">
          {links.map(([name, path]) => (
            <Link key={path} to={path} onClick={() => setMenu(false)}>
              {name}
            </Link>
          ))}
          <Link to="/login" onClick={() => setMenu(false)}>
            Login
          </Link>
        </nav>
      )}
    </header>
  );
}