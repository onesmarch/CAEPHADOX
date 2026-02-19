
-- Feedback/suggestions table
CREATE TABLE public.feedback (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT,
  email TEXT,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'suggestion' CHECK (type IN ('document_request', 'category_request', 'general', 'suggestion')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can submit feedback" ON public.feedback FOR INSERT WITH CHECK (true);
CREATE POLICY "Only authenticated can view feedback" ON public.feedback FOR SELECT USING (auth.uid() IS NOT NULL);

-- Site settings table for admin customization (logo, theme)
CREATE TABLE public.site_settings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Only authenticated can manage settings" ON public.site_settings FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);

-- Add download_count to documents for trending
ALTER TABLE public.documents ADD COLUMN download_count INTEGER NOT NULL DEFAULT 0;

-- Insert default settings
INSERT INTO public.site_settings (key, value) VALUES 
  ('theme_preset', 'default'),
  ('logo_url', '');
