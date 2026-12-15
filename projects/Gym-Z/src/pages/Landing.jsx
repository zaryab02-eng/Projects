import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import WeightPlate from "../components/ui/WeightPlate.jsx";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Spinner from "../components/ui/Spinner.jsx";
import Icon from "../components/ui/Icon.jsx";

const FEATURES = [
  { icon: "bell", text: "One-tap reminders" },
  { icon: "file", text: "PDF reports" },
  { icon: "check", text: "Works offline" },
];

export default function Landing() {
  const navigate = useNavigate();
  const { user, gym, loading } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      navigate(gym ? "/dashboard" : "/create-gym", { replace: true });
    }
  }, [loading, user, gym, navigate]);

  if (loading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-ink-900">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <Navbar />
      <main className="flex-1 grid md:grid-cols-2 items-center content-center w-full max-w-6xl mx-auto px-6 sm:px-10 py-8 gap-5 md:gap-10">
        <div className="text-center md:text-left">
          <h1 className="text-[clamp(2rem,4.6vw,3.75rem)] leading-[1.06] font-bold tracking-[-0.05em]">
            Every renewal,<br />right on time.
          </h1>
          <p className="max-w-sm mx-auto md:mx-0 text-ink-300 sm:text-lg mt-5">
            Manage gym members, track expiry dates and send reminders from one place.
          </p>
          <Link to="/login" className="mt-7 inline-flex items-center gap-3 h-12 px-7 rounded-full bg-copper-600 hover:bg-copper-700 text-white font-semibold transition active:scale-95">
            Get Started <Icon name="chevronRight" size={18} />
          </Link>
        </div>
        <div className="max-md:row-start-1 max-md:w-[min(62vw,30dvh)] mx-auto w-full max-w-md">
          <WeightPlate />
        </div>
        <div className="md:col-span-2 grid grid-cols-3 border-y border-ink-700 py-5 divide-x divide-ink-700 mt-4">
          {FEATURES.map(f => (
            <span key={f.text} className="flex flex-col sm:flex-row items-center justify-center text-center gap-2 px-1 text-xs sm:text-sm font-medium text-ink-200">
              <Icon name={f.icon} size={20} className="text-copper-400" />
              {f.text}
            </span>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
