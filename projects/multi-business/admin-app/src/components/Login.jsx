import { useState } from "react";
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../firebase";
import { Mail, LockKeyhole, ArrowRight } from "lucide-react";
import { Brand, Spinner } from "./ui";

const errorText = (code = "") => {
  if (
    code.includes("invalid-credential") ||
    code.includes("wrong-password") ||
    code.includes("user-not-found")
  )
    return "Email or password is not correct.";
  if (code.includes("too-many-requests"))
    return "Too many attempts. Please wait a few minutes and try again.";
  if (code.includes("network")) return "No internet connection.";
  return "Could not sign in. Please try again.";
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    setInfo("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setError(errorText(err.code));
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setError("");
    setInfo("");
    if (!email.trim())
      return setError("Type your email first, then tap “Forgot password?”.");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo(
        "We sent you an email to reset your password. Please check your inbox and spam folder.",
      );
    } catch (err) {
      setError(errorText(err.code));
    }
  };

  return (
    <main className="login">
      <div className="login-card anim-fade">
        <Brand />
        <h1 className="mt-7 text-center text-[28px]">Welcome back</h1>
        <p className="mt-1 text-center text-ink/75">
          Sign in to manage your website.
        </p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">
              Email address
            </span>
            <div className="relative">
              <Mail className="login-icon" />
              <input
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input pl-11"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold">Password</span>
            <div className="relative">
              <LockKeyhole className="login-icon" />
              <input
                type={show ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input pl-11 pr-20"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-1.5 top-1/2 h-10 -translate-y-1/2 rounded-lg px-3 text-sm font-semibold text-brand-dark"
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>
          </label>

          {error && (
            <p
              role="alert"
              className="rounded-xl bg-[#b4141a] px-4 py-3 text-sm font-semibold text-white"
            >
              {error}
            </p>
          )}
          {info && (
            <p
              role="alert"
              className="rounded-xl bg-brand-dark px-4 py-3 text-sm font-semibold text-white"
            >
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-primary w-full text-base"
          >
            {busy ? (
              <Spinner />
            ) : (
              <>
                Sign in <ArrowRight size={19} />
              </>
            )}
          </button>
          <button
            type="button"
            onClick={reset}
            className="w-full py-2.5 text-sm font-semibold text-brand-dark hover:underline"
          >
            Forgot password?
          </button>
        </form>
      </div>
    </main>
  );
}
