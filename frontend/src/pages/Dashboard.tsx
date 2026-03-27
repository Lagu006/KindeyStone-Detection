import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnalysisRecord, analyzeImage, getAnalysisHistory, getProfile } from "@/lib/api";
import { clearAuth, getCurrentUser } from "@/lib/auth";

function DashboardPage() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [currentResult, setCurrentResult] = useState<AnalysisRecord | null>(null);
  const [status, setStatus] = useState("Loading your profile...");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const user = getCurrentUser();

  useEffect(() => {
    if (!user) {
      navigate("/login", { replace: true });
      return;
    }

    async function loadDashboard() {
      try {
        await getProfile();
        const response = await getAnalysisHistory();
        setHistory(response.analyses);
        setStatus("");
      } catch {
        clearAuth();
        navigate("/login", { replace: true });
      }
    }

    void loadDashboard();
  }, [navigate, user]);

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  async function handleAnalyze() {
    if (!selectedFile) {
      setStatus("Please choose an image first.");
      return;
    }

    setStatus("");
    setIsAnalyzing(true);

    try {
      const response = await analyzeImage(selectedFile.name);
      setCurrentResult(response.analysis);
      setHistory((previous) => [response.analysis, ...previous]);
      setStatus("Analysis saved successfully.");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Unable to analyze image.");
    } finally {
      setIsAnalyzing(false);
    }
  }

  function handleLogout() {
    clearAuth();
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-700">Dashboard</p>
            <h1 className="text-2xl font-bold">Kidney Stone Clarity</h1>
            <p className="text-sm text-slate-500">Signed in as {user?.name}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-4 py-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-6">
          <div className="rounded-3xl bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">Upload a scan</h2>
            <p className="mt-2 text-sm text-slate-500">
              This simple MERN version sends the image file name to the backend, then stores a demo
              analysis record in MongoDB.
            </p>

            <label className="mt-5 flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed border-cyan-300 bg-cyan-50 px-6 py-12 text-center transition hover:border-cyan-400 hover:bg-cyan-100">
              <span className="text-lg font-semibold text-cyan-900">Choose kidney scan image</span>
              <span className="mt-2 text-sm text-cyan-800">PNG, JPG or any image file for demo flow</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0] || null;
                  setSelectedFile(file);
                }}
              />
            </label>

            {selectedFile ? (
              <div className="mt-5 grid gap-4 rounded-3xl border border-slate-200 p-4 sm:grid-cols-[180px_1fr]">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Selected scan preview"
                    className="h-44 w-full rounded-2xl object-cover"
                  />
                ) : null}
                <div>
                  <p className="text-sm font-semibold text-slate-800">{selectedFile.name}</p>
                  <p className="mt-1 text-sm text-slate-500">
                    Size: {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                  <button
                    type="button"
                    onClick={handleAnalyze}
                    disabled={isAnalyzing}
                    className="mt-4 rounded-2xl bg-cyan-600 px-4 py-3 font-semibold text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {isAnalyzing ? "Analyzing..." : "Analyze and Save"}
                  </button>
                </div>
              </div>
            ) : null}

            {status ? (
              <p className="mt-4 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">{status}</p>
            ) : null}
          </div>

          {currentResult ? (
            <div className="rounded-3xl bg-slate-950 p-6 text-white shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold">Latest analysis</h2>
                  <p className="mt-1 text-sm text-slate-300">{currentResult.imageName}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    currentResult.detected ? "bg-rose-500/20 text-rose-200" : "bg-emerald-500/20 text-emerald-200"
                  }`}
                >
                  {currentResult.detected ? "Stone detected" : "No stone detected"}
                </span>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Confidence</p>
                  <p className="mt-1 text-lg font-semibold">{currentResult.confidence}%</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Stone size</p>
                  <p className="mt-1 text-lg font-semibold">{currentResult.stoneSize}</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Location</p>
                  <p className="mt-1 text-lg font-semibold">{currentResult.stoneLocation}</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-sm text-slate-400">Type</p>
                  <p className="mt-1 text-lg font-semibold">{currentResult.stoneType}</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-cyan-400/10 p-4 text-sm text-cyan-100">
                {currentResult.recommendation}
              </div>
            </div>
          ) : null}
        </section>

        <aside className="rounded-3xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">Analysis history</h2>
          <p className="mt-2 text-sm text-slate-500">Every record below comes from the Express API and MongoDB.</p>

          <div className="mt-5 space-y-4">
            {history.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 p-5 text-sm text-slate-500">
                No analysis records yet. Upload an image and create your first entry.
              </div>
            ) : (
              history.map((item) => (
                <div key={item._id} className="rounded-2xl border border-slate-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-slate-800">{item.imageName}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        item.detected ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {item.detected ? "Detected" : "Clear"}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-slate-600">
                    <p>Confidence: {item.confidence}%</p>
                    <p>Size: {item.stoneSize}</p>
                    <p>Location: {item.stoneLocation}</p>
                    <p>Type: {item.stoneType}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}

export default DashboardPage;
