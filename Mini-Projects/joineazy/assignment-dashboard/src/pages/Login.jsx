import { useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { accounts, demoPassword } from "../utils/auth";
import { useApp } from "../context/useApp";

export default function Login() {
  const { login } = useApp();
  const [email, setEmail] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  function submit(e) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    if (!login(email, password))
      setError("Incorrect email or password. Check the demo details below.");
  }
  return (
    <main className="min-h-svh grid place-items-center p-3 sm:p-8">
      <div className="grid w-full max-w-4xl md:grid-cols-[0.9fr_1.1fr] rounded-3xl overflow-hidden bg-white shadow-xl shadow-teal-950/10 border border-slate-200">
        <div className="flex md:flex-col items-center justify-between md:items-start bg-[#105d56] text-white px-5 py-3 md:p-10">
          <div className="flex items-center gap-2 font-bold tracking-tight text-xl">
            <img src="/favicon.svg" width="36" alt="" />
            Joineazy
          </div>
          <img src="/study.svg" className="w-24 md:w-full md:my-10" alt="" />
          <div className="hidden md:block">
            <p className="text-2xl font-bold tracking-tight">
              Assignment dashboard
            </p>
            <p className="text-teal-100 mt-2 leading-6">
              Share coursework, track deadlines and see who has submitted.
            </p>
          </div>
        </div>
        <form
          className="min-w-0 p-5 sm:p-10 md:p-12 self-center"
          onSubmit={submit}
        >
          <h1>Welcome back</h1>
          <p className="text-slate-600 text-sm mt-2 mb-6">
            Sign in with your school account.
          </p>
          <label className="grid text-sm gap-2">
            Email address
            <select
              required
              value={email}
              autoComplete="username"
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              className="w-full"
            >
              <option value="" disabled>
                Select a demo email
              </option>
              {["admin", "student"].map((role) => (
                <optgroup
                  key={role}
                  label={role === "admin" ? "Teachers" : "Students"}
                >
                  {accounts
                    .filter((a) => a.role === role)
                    .map((a) => (
                      <option key={a.id} value={a.email}>
                        {a.email}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
          <label htmlFor="password" className="block mt-5 text-sm">
            Password
          </label>
          <div className="relative mt-2">
            <input
              id="password"
              name="password"
              className="w-full pr-12 text-sm"
              type={visible ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Enter password"
              onChange={() => setError("")}
            />
            <button
              className="icon absolute right-1 top-1/2 -translate-y-1/2"
              type="button"
              onClick={() => setVisible(!visible)}
              aria-label={visible ? "Hide password" : "Show password"}
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {error && (
            <p role="alert" className="text-red-700 text-sm mt-3">
              {error}
            </p>
          )}
          <button className="btn primary w-full mt-6 min-h-11">
            <LogIn size={17} />
            Sign in
          </button>
          <p className="mt-5 rounded-xl bg-mist p-4 text-sm text-slate-700">
            Demo password for all accounts{" "}
            <strong className="text-pine select-all">{demoPassword}</strong>
          </p>
        </form>
      </div>
    </main>
  );
}
