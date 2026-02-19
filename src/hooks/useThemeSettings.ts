import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect } from "react";

const THEME_PRESETS: Record<string, { primary: string; secondary: string; accent: string }> = {
  default: { primary: "224 76% 33%", secondary: "160 84% 39%", accent: "25 95% 53%" },
  ocean: { primary: "200 80% 40%", secondary: "180 60% 45%", accent: "340 80% 55%" },
  forest: { primary: "150 60% 30%", secondary: "90 50% 45%", accent: "30 90% 50%" },
  sunset: { primary: "15 80% 50%", secondary: "340 70% 50%", accent: "45 95% 55%" },
  royal: { primary: "270 60% 45%", secondary: "200 70% 50%", accent: "45 90% 55%" },
};

export const useThemeSettings = () => {
  const { data: settings = [] } = useQuery({
    queryKey: ["site_settings"],
    queryFn: async () => {
      const { data } = await supabase.from("site_settings").select("*");
      return data || [];
    },
  });

  const getSetting = (key: string) => settings.find((s: any) => s.key === key)?.value || "";
  const themePreset = getSetting("theme_preset") || "default";
  const logoUrl = getSetting("logo_url");

  useEffect(() => {
    const preset = THEME_PRESETS[themePreset];
    if (!preset) return;
    const root = document.documentElement;
    const isDark = root.classList.contains("dark");

    // Only override light-mode primary/secondary/accent; dark mode gets slightly lighter versions
    if (!isDark) {
      root.style.setProperty("--primary", preset.primary);
      root.style.setProperty("--secondary", preset.secondary);
      root.style.setProperty("--accent", preset.accent);
      root.style.setProperty("--ring", preset.primary);
      root.style.setProperty("--sidebar-background", preset.primary);
      root.style.setProperty("--sidebar-accent", preset.primary.replace(/(\d+)%\)?\s*$/, (_, p) => `${Math.min(100, parseInt(p) + 7)}%`));
    } else {
      // Lighten for dark mode
      const lighten = (hsl: string) => hsl.replace(/(\d+)%\s*$/, (_, p) => `${Math.min(100, parseInt(p) + 22)}%`);
      root.style.setProperty("--primary", lighten(preset.primary));
      root.style.setProperty("--secondary", preset.secondary);
      root.style.setProperty("--accent", preset.accent);
      root.style.setProperty("--ring", lighten(preset.primary));
    }

    // Update gradient CSS vars
    root.style.setProperty("--gradient-primary", `linear-gradient(135deg, hsl(${preset.primary}), hsl(${preset.primary.replace(/(\d+)%\s*$/, (_, p) => `${Math.min(100, parseInt(p) + 12)}%`)}))`);
    root.style.setProperty("--gradient-secondary", `linear-gradient(135deg, hsl(${preset.secondary}), hsl(${preset.secondary.replace(/(\d+)%\s*$/, (_, p) => `${Math.min(100, parseInt(p) + 11)}%`)}))`);
    root.style.setProperty("--gradient-accent", `linear-gradient(135deg, hsl(${preset.accent}), hsl(${preset.accent.replace(/(\d+)%\s*$/, (_, p) => `${Math.min(100, parseInt(p) + 10)}%`)}))`);
  }, [themePreset]);

  return { logoUrl, themePreset };
};
