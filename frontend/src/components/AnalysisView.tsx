import { useEffect, useState } from "react";
import { Scan, CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

interface AnalysisResult {
  detected: boolean;
  confidence: number;
  size: string;
  location: string;
  type: string;
  recommendation: string;
}

interface AnalysisViewProps {
  imagePreview: string;
  onReset: () => void;
}

const AnalysisView = ({ imagePreview, onReset }: AnalysisViewProps) => {
  const [stage, setStage] = useState<"scanning" | "done">("scanning");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          return 100;
        }
        return p + 2;
      });
    }, 60);

    const timeout = setTimeout(() => {
      const detected = Math.random() > 0.35;
      setResult({
        detected,
        confidence: detected ? 85 + Math.floor(Math.random() * 12) : 92 + Math.floor(Math.random() * 7),
        size: detected ? `${(3 + Math.random() * 9).toFixed(1)}mm` : "N/A",
        location: detected
          ? ["Left Kidney - Lower Pole", "Right Kidney - Upper Pole", "Left Ureter", "Right Kidney - Mid Pole"][
              Math.floor(Math.random() * 4)
            ]
          : "N/A",
        type: detected
          ? ["Calcium Oxalate", "Uric Acid", "Struvite", "Cystine"][Math.floor(Math.random() * 4)]
          : "N/A",
        recommendation: detected
          ? "Consult a urologist for further evaluation. Consider additional imaging."
          : "No immediate action required. Routine follow-up recommended.",
      });
      setStage("done");
    }, 3200);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, []);

  return (
    <div className="grid gap-6 sm:gap-8 grid-cols-1 md:grid-cols-2">
      {/* Image Panel */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card aspect-square md:aspect-auto">
        <img src={imagePreview} alt="Scan" className="h-full w-full object-cover" />
        {stage === "scanning" && (
          <div className="absolute inset-0 bg-primary/5">
            <div className="absolute left-0 right-0 h-1 bg-primary/60 animate-scan-line" />
          </div>
        )}
      </div>

      {/* Results Panel */}
      <div className="flex flex-col gap-6">
        {stage === "scanning" ? (
          <div className="flex flex-col items-center justify-center gap-4 sm:gap-6 rounded-2xl border border-border bg-card p-6 sm:p-8 h-full min-h-[250px]">
            <div className="relative">
              <Scan className="h-16 w-16 text-primary animate-pulse" />
              <div className="absolute inset-0 rounded-full border-2 border-primary animate-pulse-ring" />
            </div>
            <h3 className="text-xl font-semibold text-foreground">Analyzing Image...</h3>
            <Progress value={progress} className="w-full max-w-xs" />
            <p className="text-sm text-muted-foreground">
              Running AI detection model
            </p>
          </div>
        ) : result ? (
          <div className="flex flex-col gap-4 animate-fade-in-up">
            {/* Status Banner */}
            <div
              className={`flex items-center gap-3 rounded-xl p-4 ${
                result.detected
                  ? "bg-destructive/10 text-destructive"
                  : "bg-success/10 text-success"
              }`}
            >
              {result.detected ? (
                <AlertTriangle className="h-6 w-6 shrink-0" />
              ) : (
                <CheckCircle2 className="h-6 w-6 shrink-0" />
              )}
              <div>
                <h3 className="font-bold text-lg">
                  {result.detected ? "Kidney Stone Detected" : "No Kidney Stone Detected"}
                </h3>
                <p className="text-sm opacity-80">
                  Confidence: {result.confidence}%
                </p>
              </div>
            </div>

            {/* Details */}
            <div className="rounded-xl border border-border bg-card p-6 space-y-4">
              <h4 className="font-semibold text-foreground flex items-center gap-2">
                <Info className="h-4 w-4 text-primary" />
                Analysis Details
              </h4>
              {[
                ["Size", result.size],
                ["Location", result.location],
                ["Type", result.type],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between border-b border-border pb-2 last:border-0">
                  <span className="text-sm text-muted-foreground">{label}</span>
                  <span className="text-sm font-medium text-foreground">{value}</span>
                </div>
              ))}
            </div>

            {/* Recommendation */}
            <div className="rounded-xl border border-primary/20 bg-accent p-4">
              <p className="text-sm text-accent-foreground">
                <strong>Recommendation:</strong> {result.recommendation}
              </p>
            </div>

            <p className="text-xs text-muted-foreground italic">
              ⚠ This is an AI-assisted analysis for demonstration purposes only. Always consult a qualified medical professional.
            </p>

            <Button onClick={onReset} variant="outline" className="mt-2">
              Analyze Another Image
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default AnalysisView;
