CREATE TABLE public.live_scrap_rates (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  category text NOT NULL,
  material text NOT NULL UNIQUE,
  rate numeric NOT NULL,
  unit text NOT NULL DEFAULT 'kg',
  description text NOT NULL DEFAULT '',
  market_rate numeric,
  margin_percent numeric,
  trend text NOT NULL DEFAULT 'stable',
  sort_order integer NOT NULL DEFAULT 0,
  updated_by text NOT NULL DEFAULT 'seed',
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.live_scrap_rates TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.live_scrap_rates TO authenticated;
GRANT ALL ON public.live_scrap_rates TO service_role;
ALTER TABLE public.live_scrap_rates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view live rates" ON public.live_scrap_rates FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can insert live rates" ON public.live_scrap_rates FOR INSERT TO authenticated WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins can update live rates" ON public.live_scrap_rates FOR UPDATE TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
CREATE POLICY "Admins can delete live rates" ON public.live_scrap_rates FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE TABLE public.rate_suggestions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  batch_id uuid NOT NULL,
  category text NOT NULL,
  material text NOT NULL,
  unit text NOT NULL DEFAULT 'kg',
  current_rate numeric,
  market_rate numeric NOT NULL,
  suggested_rate numeric NOT NULL,
  margin_percent numeric NOT NULL,
  reasoning text,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
GRANT SELECT, UPDATE ON public.rate_suggestions TO authenticated;
GRANT ALL ON public.rate_suggestions TO service_role;
ALTER TABLE public.rate_suggestions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view rate suggestions" ON public.rate_suggestions FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Admins can review rate suggestions" ON public.rate_suggestions FOR UPDATE TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE TABLE public.rate_settings (
  id boolean NOT NULL PRIMARY KEY DEFAULT true CHECK (id),
  target_margin_percent numeric NOT NULL DEFAULT 25,
  auto_apply boolean NOT NULL DEFAULT false,
  last_run_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.rate_settings TO anon;
GRANT SELECT, UPDATE ON public.rate_settings TO authenticated;
GRANT ALL ON public.rate_settings TO service_role;
ALTER TABLE public.rate_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view rate settings" ON public.rate_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins can update rate settings" ON public.rate_settings FOR UPDATE TO authenticated USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));
INSERT INTO public.rate_settings (id) VALUES (true);

INSERT INTO public.live_scrap_rates (category, material, rate, unit, description, sort_order) VALUES
('Metal','Aluminium',140,'kg','Cans, foils, utensils',1),
('Metal','Copper',600,'kg','Wires, pipes, coins',2),
('Metal','Brass',380,'kg','Taps, decorative items',3),
('Metal','Steel',35,'kg','Appliances, furniture',4),
('Metal','Iron',28,'kg','Cast iron, gates, grills',5),
('Industrial','MS Scrap',32,'kg','Mild steel sheets, bars, angles',6),
('Industrial','Transformers',55,'kg','Electrical transformers, cores',7),
('Industrial','Machinery Scrap',40,'kg','Old machines, parts, motors',8),
('Industrial','Industrial Cables',220,'kg','Power cables, armoured cables',9),
('Industrial','Motors',70,'kg','Electric motors, pumps',10),
('Industrial','Radiators',100,'kg','AC radiators, auto radiators',11),
('Industrial','Lead Batteries',80,'kg','UPS batteries, auto batteries',12),
('Paper','Newspaper',14,'kg','Old newspapers, magazines',13),
('Paper','Cardboard',10,'kg','Boxes, packaging',14),
('Paper','Books',12,'kg','Old books, notebooks',15),
('Paper','Office Paper',16,'kg','A4 sheets, documents',16),
('Plastic','PET Bottles',20,'kg','Water bottles, containers',17),
('Plastic','HDPE',25,'kg','Drums, pipes, containers',18),
('Plastic','PVC',18,'kg','Pipes, cables, profiles',19),
('Electronics','Mobile Phones',599,'piece','Old smartphones, tablets',20),
('Electronics','Laptops',1000,'piece','Old laptops, notebooks',21),
('Electronics','Computer Scrap',50,'kg','CPUs, monitors, keyboards',22),
('Electronics','PCB Boards',150,'kg','Circuit boards, motherboards',23);