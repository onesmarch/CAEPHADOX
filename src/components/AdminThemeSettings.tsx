import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Palette, Upload, X, Check } from "lucide-react";
import { toast } from "sonner";

const THEME_PRESETS = [
  { id: "default", name: "Deep Blue", primary: "224 76% 33%", secondary: "160 84% 39%", accent: "25 95% 53%" },
  { id: "ocean", name: "Ocean", primary: "200 80% 40%", secondary: "180 60% 45%", accent: "340 80% 55%" },
  { id: "forest", name: "Forest", primary: "150 60% 30%", secondary: "90 50% 45%", accent: "30 90% 50%" },
  { id: "sunset", name: "Sunset", primary: "15 80% 50%", secondary: "340 70% 50%", accent: "45 95% 55%" },
  { id: "royal", name: "Royal Purple", primary: "270 60% 45%", secondary: "200 70% 50%", accent: "45 90% 55%" },
];

const AdminThemeSettings = () => {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  const { data: settings = [] } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*");
      return data || [];
    },
  });

  const getSetting = (key: string) => settings.find((s) => s.key === key)?.value || "";
  const currentTheme = getSetting("theme_preset") || "default";
  const currentLogo = getSetting("logo_url");

  const updateSetting = async (key: string, value: string) => {
    const { error } = await supabase
      .from("site_settings")
      .update({ value, updated_at: new Date().toISOString() })
      .eq("key", key);
    if (error) {
      toast.error("Failed to update setting");
    } else {
      queryClient.invalidateQueries({ queryKey: ["site_settings"] });
      toast.success("Setting updated");
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file");
      return;
    }
    setUploading(true);
    const path = `logo-${Date.now()}.${file.name.split(".").pop()}`;
    const { error } = await supabase.storage.from("documents").upload(path, file);
    if (error) {
      toast.error("Failed to upload logo");
      setUploading(false);
      return;
    }
    const { data } = supabase.storage.from("documents").getPublicUrl(path);
    await updateSetting("logo_url", data.publicUrl);
    setUploading(false);
  };

  const removeLogo = () => updateSetting("logo_url", "");

  return (
    <div className="rounded-xl border bg-card p-6 mb-6 shadow-card">
      <h2 className="font-display font-bold text-lg text-card-foreground mb-4 flex items-center gap-2">
        <Palette className="h-5 w-5 text-accent" />
        Theme & Branding
      </h2>

      {/* Color presets */}
      <p className="text-sm text-muted-foreground mb-3">Color Scheme</p>
      <div className="flex flex-wrap gap-2 mb-6">
        {THEME_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => updateSetting("theme_preset", preset.id)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
              currentTheme === preset.id
                ? "border-primary bg-primary/10 text-primary"
                : "border-border text-muted-foreground hover:border-primary/40"
            }`}
          >
            <div className="flex gap-1">
              <div className="h-4 w-4 rounded-full" style={{ background: `hsl(${preset.primary})` }} />
              <div className="h-4 w-4 rounded-full" style={{ background: `hsl(${preset.secondary})` }} />
              <div className="h-4 w-4 rounded-full" style={{ background: `hsl(${preset.accent})` }} />
            </div>
            {preset.name}
            {currentTheme === preset.id && <Check className="h-3.5 w-3.5" />}
          </button>
        ))}
      </div>

      {/* Logo upload */}
      <p className="text-sm text-muted-foreground mb-3">Site Logo</p>
      <div className="flex items-center gap-4">
        {currentLogo ? (
          <div className="relative">
            <img src={currentLogo} alt="Logo" className="h-12 w-12 rounded-lg object-contain border bg-background p-1" />
            <button
              onClick={removeLogo}
              className="absolute -top-1.5 -right-1.5 rounded-full bg-destructive p-0.5 text-destructive-foreground"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : null}
        <label className="flex items-center gap-2 rounded-lg border-2 border-dashed border-accent/30 bg-accent/5 px-4 py-3 cursor-pointer transition-colors hover:bg-accent/10 hover:border-accent/50">
          <Upload className="h-4 w-4 text-accent" />
          <span className="text-sm font-medium text-accent">
            {uploading ? "Uploading..." : "Upload Logo"}
          </span>
          <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" disabled={uploading} />
        </label>
      </div>
    </div>
  );
};

export default AdminThemeSettings;
