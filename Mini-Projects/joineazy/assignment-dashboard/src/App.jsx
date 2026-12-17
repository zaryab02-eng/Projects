import { useApp } from "./context/useApp";
import Login from "./pages/Login";
import { LogOut } from "lucide-react";
import { AppProvider } from "./context/AppContext";
import AdminDashboard from "./pages/AdminDashboard";
import StudentDashboard from "./pages/StudentDashboard";

function Dashboard() {
  const { user, error, logout } = useApp();
  if (!user) return <Login />;

  return (
    <div className="min-h-screen">
      <header className="bg-white border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-8 py-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <img width="36" alt="" src="/favicon.svg" />
            Joineazy
          </div>
          <button className="btn" onClick={logout}>
            <LogOut size={16} />
            Log out
          </button>
        </div>
      </header>
      <main
        key={user.id}
        className="mx-auto max-w-6xl px-4 sm:px-8 py-5 sm:py-7"
      >
        {error && (
          <p role="alert" className="mb-3 text-red-700">
            {error}
          </p>
        )}
        {user.role === "admin" ? <AdminDashboard /> : <StudentDashboard />}
      </main>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}

export default App;
