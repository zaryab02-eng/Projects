import { useApp } from "../../context/useApp";
export default function DashboardHeader({ title, children }) {
  const { user } = useApp();
  return (
    <section className="mb-6 flex items-center justify-between gap-5 rounded-3xl bg-[#105d56] px-5 sm:px-8 py-6 sm:py-7 text-white">
      <div className="min-w-0">
        <p className="text-teal-100 text-sm font-medium mb-1">
          Welcome, {user.role === "admin" ? "Teacher" : "Student"} · {user.name}
        </p>
        <h1>{title}</h1>
        {children}
      </div>
      <img src="/study.svg" alt="" className="hidden md:block w-56 lg:w-64" />
    </section>
  );
}
