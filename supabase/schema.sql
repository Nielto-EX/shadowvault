-- ShadowVault Supabase Schema (Free Tier Friendly)
create table if not exists public.builds (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  author text not null default 'Anonymous Exile',
  game_class text not null,
  ascendancy text not null default '',
  patch text not null default '1.0',
  summary_en text not null default '',
  summary_th text not null default '',
  skills jsonb not null default '[]'::jsonb,
  gear_notes_en text not null default '',
  gear_notes_th text not null default '',
  tree_nodes jsonb not null default '[]'::jsonb,
  upvotes integer not null default 0,
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.builds enable row level security;

-- Public read access for SEO & visitors
create policy "Public read builds"
  on public.builds for select
  using (true);

-- Anyone can publish a build (can be tightened to authenticated users later)
create policy "Public insert builds"
  on public.builds for insert
  with check (true);

-- Allow upvoting builds
create policy "Public update upvotes"
  on public.builds for update
  using (true);

-- Seed Build #1: Jin-Woo Cringly
insert into public.builds (slug, title, author, game_class, ascendancy, patch, summary_en, summary_th, skills, gear_notes_en, gear_notes_th, upvotes, featured)
values (
  'jin-woo-cringly',
  'Jin-Woo Cringly',
  'Nielto-EX',
  'Shadow',
  'Infiltrator / Assassin',
  '1.0',
  'Sung Jin-Woo (Solo Leveling) Shadow Monarch dual-dagger build for PoE 2 v1.0.',
  'บิลด์ซงจินอู (Solo Leveling) สายมีดคู่ล่องหน + กองทัพร่างเงาสำหรับ PoE 2 v1.0',
  '["Blade of Night (Ambush + Brutality + Concentrated Effect + Close Combat)","Shroud (Second Wind + Persistence)","Whirling Blades (Impale + Blind + Faster Attacks)","Ethereal Knives / มีดเวทมนตร์ (Impale + Scattershot + Execute)","Spirit: Ghost Dance / เต้นรำภูตผี + Wind Dancer / ลมร่ายรำ + Herald of Plague / เฮรัลด์แห่งโรคระบาด"]'::jsonb,
  'Dual High-Crit Kris Knives + EV/ES Hybrid Armour + Time-Lost Jewels.',
  'มีดคู่ Kris Knife เบสคริสูง + เกราะ EV/ES Hybrid + Time-Lost Jewels',
  128,
  true
) on conflict (slug) do nothing;
