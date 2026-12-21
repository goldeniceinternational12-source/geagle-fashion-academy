import { Link } from "react-router-dom";
import { ArrowRight, Scissors, GraduationCap, ShoppingBag } from "lucide-react";

export default function Home() {
  return (
    <>
      <section
        className="relative min-h-[620px] flex items-center bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(35,10,20,.88), rgba(35,10,20,.25)), url('/images/hero.jpg')",
          backgroundColor: "#6D1538",
        }}
      >
        <div className="max-w-7xl mx-auto px-6 py-24 text-white w-full">
          <p className="uppercase tracking-[0.3em] text-gold font-semibold mb-5">
            G'EAGLE Fashion Designing Academy
          </p>

          <h1 className="text-5xl md:text-7xl font-serif font-bold max-w-3xl leading-tight">
            Where Creativity Meets Fashion Excellence
          </h1>

          <p className="text-lg md:text-xl max-w-xl mt-6 text-gray-200">
            Learn professional fashion designing, discover
            beautiful Nigerian fashion and turn your creativity
            into a successful business.
          </p>

          <div className="flex flex-wrap gap-4 mt-8">
            <Link to="/courses" className="btn-primary">
              Explore Courses <ArrowRight size={18} />
            </Link>

            <Link to="/register" className="btn-outline">
              Enroll Now
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <p className="section-label">WHAT WE OFFER</p>
          <h2 className="section-title">
            Discover G'EAGLE
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: GraduationCap,
              title: "Fashion Academy",
              text: "Develop practical fashion skills through structured training.",
              link: "/courses",
            },
            {
              icon: ShoppingBag,
              title: "Fashion Marketplace",
              text: "Explore beautifully designed Nigerian fashion pieces.",
              link: "/marketplace",
            },
            {
              icon: Scissors,
              title: "Custom Designs",
              text: "Request a unique outfit made to your measurements.",
              link: "/custom-order",
            },
          ].map(({ icon: Icon, title, text, link }) => (
            <Link
              key={title}
              to={link}
              className="bg-white rounded-2xl p-8 border border-gold/30
                         shadow-sm hover:shadow-lg transition"
            >
              <Icon size={38} className="text-burgundy mb-5" />
              <h3 className="text-2xl font-serif font-bold">
                {title}
              </h3>
              <p className="text-gray-600 mt-3">{text}</p>
              <span className="flex items-center gap-2 text-burgundy font-semibold mt-5">
                Learn more <ArrowRight size={16} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-burgundy text-white py-20">
        <div className="max-w-4xl mx-auto text-center px-6">
          <h2 className="text-4xl font-serif font-bold">
            Start Your Fashion Journey
          </h2>
          <p className="mt-4 text-lg">
            Build your skills, develop your talent and
            become a professional fashion designer.
          </p>
          <Link to="/register" className="btn-primary mt-7">
            Register Today <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}