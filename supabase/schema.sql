-- Jalankan SQL ini di Supabase SQL Editor untuk membuat tabel data TBC Garut
CREATE TABLE IF NOT EXISTS kecamatan_tbc (
  id TEXT PRIMARY KEY,
  nama TEXT NOT NULL,
  puskesmas_utama TEXT NOT NULL,
  jumlah_desa INTEGER NOT NULL DEFAULT 0,
  terduga_suspek INTEGER NOT NULL DEFAULT 0,
  total_kasus INTEGER NOT NULL DEFAULT 0,
  sembuh INTEGER NOT NULL DEFAULT 0,
  dalam_pengobatan INTEGER NOT NULL DEFAULT 0,
  meninggal INTEGER NOT NULL DEFAULT 0,
  bulanan JSONB NOT NULL DEFAULT '[]'::jsonb,
  usia_gender JSONB NOT NULL DEFAULT '[]'::jsonb,
  tipe_kasus JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.kecamatan_tbc ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read" ON public.kecamatan_tbc;
DROP POLICY IF EXISTS "Allow public insert" ON public.kecamatan_tbc;
DROP POLICY IF EXISTS "Allow public update" ON public.kecamatan_tbc;
DROP POLICY IF EXISTS "Allow public delete" ON public.kecamatan_tbc;

REVOKE ALL ON TABLE public.kecamatan_tbc FROM anon, authenticated;
GRANT SELECT ON TABLE public.kecamatan_tbc TO anon, authenticated;

CREATE POLICY "Allow public read"
ON public.kecamatan_tbc
FOR SELECT
TO anon, authenticated
USING (true);

-- Tabel akun admin untuk login multi-admin (/admin/login)
CREATE TABLE IF NOT EXISTS public.admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, DELETE ON TABLE public.admin_users TO anon, authenticated;

DROP POLICY IF EXISTS "Allow public read admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Allow public insert admin_users" ON public.admin_users;
DROP POLICY IF EXISTS "Allow public delete admin_users" ON public.admin_users;

CREATE POLICY "Allow public read admin_users" ON public.admin_users FOR SELECT USING (true);
CREATE POLICY "Allow public insert admin_users" ON public.admin_users FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete admin_users" ON public.admin_users FOR DELETE USING (true);

-- Tabel riwayat aktivitas CRUD admin
CREATE TABLE IF NOT EXISTS public.admin_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_username TEXT NOT NULL,
  action TEXT NOT NULL, -- 'CREATE' | 'UPDATE' | 'DELETE' | 'SEED'
  target_id TEXT,
  target_name TEXT NOT NULL,
  details TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_logs ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON TABLE public.admin_logs TO anon, authenticated;

DROP POLICY IF EXISTS "Allow public read admin_logs" ON public.admin_logs;
DROP POLICY IF EXISTS "Allow public insert admin_logs" ON public.admin_logs;

CREATE POLICY "Allow public read admin_logs" ON public.admin_logs FOR SELECT USING (true);
CREATE POLICY "Allow public insert admin_logs" ON public.admin_logs FOR INSERT WITH CHECK (true);