import { useState } from "react";
import { Activity, Shield, Zap, Brain } from "lucide-react";
import ImageUploader from "@/components/ImageUploader";
import AnalysisView from "@/components/AnalysisView";

const features = [
  { icon: Brain, title: "AI-Powered", desc: "Deep learning model trained on thousands of CT scans" },
  { icon: Zap, title: "Instant Results", desc: "Get analysis results in under 5 seconds" },
  { icon: Shield, title: "HIPAA Ready", desc: "Your medical data stays private and secure" },
];

const Index = () => {
  const [imageData, setImageData] = useState<{ file: File; preview: string } | null>(null);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-lg font-bold text-foreground tracking-tight">KidneyAI</div>
              <div className="text-xs text-muted-foreground">AI kidney stone analysis portal</div>
            </div>
          </div>
          <span className="text-xs font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full">
            v1.0 Demo
          </span>
        </div>
      </header>

      <main className="container px-4 sm:px-6 py-8 sm:py-12 space-y-10 sm:space-y-16">
        {/* Hero */}
        <section className="text-center max-w-2xl mx-auto space-y-3 sm:space-y-4 px-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl">
            Kidney Stone{" "}
            <span className="text-primary">Detection</span>
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg">
            Upload a CT scan or ultrasound image for AI-powered kidney stone analysis.
            Get instant results with size, location, and type classification.
          </p>
        </section>

        {/* Features */}
        <section className="grid gap-4 sm:grid-cols-3 max-w-3xl mx-auto">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="flex flex-col items-center text-center gap-2 rounded-xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
            >
              <Icon className="h-7 w-7 text-primary" />
              <h3 className="font-semibold text-foreground text-sm">{title}</h3>
              <p className="text-xs text-muted-foreground">{desc}</p>
            </div>
          ))}
        </section>

        {/* Upload / Analysis */}
        <section className="max-w-4xl mx-auto">
          {imageData ? (
            <AnalysisView
              imagePreview={imageData.preview}
              onReset={() => setImageData(null)}
            />
          ) : (
            <ImageUploader
              onImageSelected={(file, preview) => setImageData({ file, preview })}
            />
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-12">
        <p className="text-center text-xs text-muted-foreground">
          For demonstration purposes only. Not a medical diagnostic tool. © 2026 KidneyAI
        </p>
      </footer>
    </div>
  );
};

export default Index;
