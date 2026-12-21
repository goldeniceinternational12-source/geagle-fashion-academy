import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-charcoal text-white py-12">
      <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-3 gap-8">
        <div>
          <h2 className="text-2xl font-serif text-gold">
            G'EAGLE
          </h2>
          <p className="mt-3 text-gray-300">
            Fashion Designing Academy
          </p>
        </div>

        <div>
          <h3 className="font-bold text-gold mb-3">Quick Links</h3>
          <div className="flex flex-col gap-2">
            <Link to="/about">About Us</Link>
            <Link to="/courses">Courses</Link>
            <Link to="/marketplace">Marketplace</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold text-gold mb-3">Academy</h3>
          <div className="flex flex-col gap-2">
            <Link to="/register">Student Registration</Link>
            <Link to="/login">Student Login</Link>
            <Link to="/custom-order">Custom Orders</Link>
          </div>
        </div>
      </div>

      <p className="text-center text-gray-400 border-t border-gray-700 mt-8 pt-5">
        © {new Date().getFullYear()} G'EAGLE Fashion Designing Academy
      </p>
    </footer>
  );
}