import { useState, useEffect } from "react";
import { FileText } from "lucide-react";

const SplashOverlay = () => {
  const [phase, setPhase] = useState<"visible" | "fading" | "gone">("visible");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("fading"), 1600);
    const t2 = setTimeout(() => setPhase("gone"), 2200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-opacity duration-500 ${
        phase === "fading" ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="animate-scale-in flex flex-col items-center gap-4">
        <div className="gradient-primary rounded-2xl p-5 shadow-elevated">
          <FileText className="h-12 w-12 text-primary-foreground" />
        </div>
        <h1 className="font-display text-4xl font-bold tracking-tight text-foreground animate-fade-in">
          CAEPHADOX
        </h1>
        <div className="h-1 w-24 rounded-full gradient-primary animate-fade-in" style={{ animationDelay: "0.3s", animationFillMode: "both" }} />
      </div>
    </div>
  );
};

export default SplashOverlay;
