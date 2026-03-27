import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCurrentUser, isLoggedIn } from "@/lib/auth";
import { login, register } from "@/lib/api";

type Mode = "login" | "register";

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isLoggedIn()) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  const submitLabel = mode === "login" ? "Sign In" : "Create Account";
  const currentUser = getCurrentUser();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!email.trim() || !password.trim() || (mode === "register" && !name.trim())) {
      setMessage("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === "login") {
        await login({ email: email.trim(), password });
      } else {
        await register({ name: name.trim(), email: email.trim(), password });
      }

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-4 py-8 lg:flex-row lg:items-center">
        <section className="max-w-xl flex-1">
          <p className="mb-3 inline-flex rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
            Simple MERN rebuild
          </p>
          <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl">
            Kidney Stone Clarity with React, Express, MongoDB and Node.js
          </h1>
          <p className="mt-4 max-w-lg text-base leading-7 text-slate-300">
            This version keeps the project easy to understand: register or login, upload an image
            name, get a demo kidney stone analysis, and save every result in MongoDB.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-sm font-semibold text-cyan-200">MongoDB</p>
              <p className="mt-2 text-sm text-slate-400">Stores users and analysis history.</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-sm font-semibold text-cyan-200">Express API</p>
              <p className="mt-2 text-sm text-slate-400">Handles auth and analysis routes.</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <p className="text-sm font-semibold text-cyan-200">React UI</p>
              <p className="mt-2 text-sm text-slate-400">Calls the backend with plain fetch logic.</p>
            </div>
          </div>
          {currentUser ? (
            <p className="mt-6 text-sm text-emerald-300">Active local session found for {currentUser.email}.</p>
          ) : null}
        </section>

        <section className="w-full max-w-md rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl shadow-cyan-950/40">
          <div className="mb-6 flex rounded-2xl bg-slate-950 p-1">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 rounded-2xl px-4 py-2 text-sm font-medium ${
                mode === "login" ? "bg-cyan-500 text-slate-950" : "text-slate-300"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 rounded-2xl px-4 py-2 text-sm font-medium ${
                mode === "register" ? "bg-cyan-500 text-slate-950" : "text-slate-300"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" ? (
              <label className="block">
                <span className="mb-2 block text-sm text-slate-300">Name</span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                  placeholder="Enter your full name"
                />
              </label>
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Email</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                placeholder="doctor@example.com"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Password</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                placeholder="Enter your password"
              />
            </label>

            {message ? (
              <p className="rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
                {message}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-2xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? "Please wait..." : submitLabel}
            </button>
          </form>

          <p className="mt-4 text-sm text-slate-400">
            Demo backend uses JWT auth and a MongoDB collection for saved analyses.
          </p>
        </section>
      </div>
    </div>
  );
}

export default AuthPage;
