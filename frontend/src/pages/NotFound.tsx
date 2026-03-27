import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 text-white">
      <div className="max-w-md rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">404</p>
        <h1 className="mt-3 text-3xl font-bold">Page not found</h1>
        <p className="mt-3 text-slate-400">
          The page you requested does not exist in this simplified MERN rebuild.
        </p>
        <Link
          to="/login"
          className="mt-6 inline-flex rounded-2xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950"
        >
          Go to login
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
