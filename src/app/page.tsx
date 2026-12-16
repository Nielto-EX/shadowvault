"use client";

import React, { useEffect, useState } from "react";
import { Globe, Plus, Search, ThumbsUp, ShieldCheck, Sparkles, Swords } from "lucide-react";
import { dict, Lang } from "@/lib/i18n";
import { BuildRecord, SEED_BUILDS } from "@/lib/seedBuilds";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import PassiveTreeCanvas from "@/components/PassiveTreeCanvas";

const CLASSES = ["All", "Shadow", "Witch", "Monk", "Ranger", "Warrior", "Sorceress", "Mercenary", "Huntress", "Druid", "Duelist"];

export default function ShadowVaultPage() {
  const [lang, setLang] = useState<Lang>("th");
  const t = dict[lang];

  const [view, setView] = useState<"hub" | "detail" | "create">("hub");
  const [builds, setBuilds] = useState<BuildRecord[]>(SEED_BUILDS);
  const [selectedBuild, setSelectedBuild] = useState<BuildRecord>(SEED_BUILDS[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [classFilter, setClassFilter] = useState("All");

  // Create Build Form State
  const [newTitle, setNewTitle] = useState("");
  const [newAuthor, setNewAuthor] = useState("");
  const [newClass, setNewClass] = useState("Shadow");
  const [newAsc, setNewAsc] = useState("Infiltrator");
  const [newSummary, setNewSummary] = useState("");
  const [newSkills, setNewSkills] = useState("Blade of Night\nShroud\nGhost Dance");
  const [newGear, setNewGear] = useState("");
  const [newNodes, setNewNodes] = useState<string[]>(["44683"]);
  const [saving, setSaving] = useState(false);

  // Load community builds from Supabase (if configured) + localStorage
  useEffect(() => {
    async function loadBuilds() {
      const merged: BuildRecord[] = [...SEED_BUILDS];
      try {
        const localRaw = localStorage.getItem("shadowvault_builds");
        if (localRaw) {
          const parsed: BuildRecord[] = JSON.parse(localRaw);
          parsed.forEach((b) => {
            if (!merged.some((m) => m.id === b.id)) merged.push(b);
          });
        }
      } catch {}

      if (supabase) {
        const { data } = await supabase
          .from("builds")
          .select("*")
          .order("upvotes", { ascending: false });
        if (data && data.length > 0) {
          data.forEach((row: BuildRecord) => {
            const idx = merged.findIndex((m) => m.slug === row.slug);
            if (idx >= 0) merged[idx] = row;
            else merged.push(row);
          });
        }
      }
      setBuilds(merged);
    }
    loadBuilds();
  }, []);

  const filteredBuilds = builds.filter((b) => {
    const matchClass = classFilter === "All" || b.game_class === classFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      b.title.toLowerCase().includes(q) ||
      b.game_class.toLowerCase().includes(q) ||
      b.ascendancy.toLowerCase().includes(q) ||
      b.skills.some((s) => s.toLowerCase().includes(q));
    return matchClass && matchQ;
  });

  const handleUpvote = async (b: BuildRecord, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = builds.map((item) =>
      item.id === b.id ? { ...item, upvotes: item.upvotes + 1 } : item
    );
    setBuilds(updated);
    if (selectedBuild.id === b.id) {
      setSelectedBuild({ ...b, upvotes: b.upvotes + 1 });
    }
    if (supabase) {
      await supabase
        .from("builds")
        .update({ upvotes: b.upvotes + 1 })
        .eq("slug", b.slug);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setSaving(true);
    const slug =
      newTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "") +
      "-" +
      Math.floor(Math.random() * 9000 + 1000);

    const record: BuildRecord = {
      id: slug,
      slug,
      title: newTitle.trim(),
      author: newAuthor.trim() || "Anonymous Exile",
      game_class: newClass,
      ascendancy: newAsc,
      patch: "1.0",
      summary_en: newSummary.trim() || "Community PoE 2 v1.0 build.",
      summary_th: newSummary.trim() || "บิลด์ PoE 2 v1.0 จากคอมมูนิตี้",
      skills: newSkills
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      gear_notes_en: newGear.trim() || "Standard league gear progression.",
      gear_notes_th: newGear.trim() || "ของสวมใส่มาตรฐานตามช่วงเลเวล",
      tree_nodes: newNodes,
      upvotes: 1
    };

    if (supabase) {
      await supabase.from("builds").insert([record]);
    }
    try {
      const localRaw = localStorage.getItem("shadowvault_builds");
      const existing: BuildRecord[] = localRaw ? JSON.parse(localRaw) : [];
      localStorage.setItem("shadowvault_builds", JSON.stringify([record, ...existing]));
    } catch {}

    setBuilds([record, ...builds]);
    setSelectedBuild(record);
    setSaving(false);
    setView("detail");
  };

  return (
    <div className="min-h-screen text-slate-200">
      {/* Navbar */}
      <nav className="sticky top-0 z-40 border-b border-sky-500/25 bg-[#05060b]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <button
            onClick={() => setView("hub")}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="rounded bg-gradient-to-br from-purple-600 to-sky-500 px-2 py-0.5 text-xs font-black tracking-wider text-white shadow-lg shadow-purple-500/30">
              POE2 1.0
            </span>
            <div>
              <div className="text-base font-black tracking-widest text-white">SHADOWVAULT</div>
              <div className="text-[10px] tracking-wider text-slate-400">{t.brandSub}</div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setView("hub")}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                view === "hub" ? "bg-sky-500/20 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              {t.navHub}
            </button>
            <button
              onClick={() => setView("create")}
              className="flex items-center gap-1 rounded-lg border border-purple-500/60 bg-gradient-to-r from-purple-600/80 to-sky-600/80 px-3.5 py-1.5 text-sm font-bold text-white shadow-lg shadow-purple-500/20 hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              {t.navCreate.replace("+ ", "")}
            </button>
            <button
              onClick={() => setLang(lang === "en" ? "th" : "en")}
              className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:border-cyan-400"
            >
              <Globe className="h-3.5 w-3.5" />
              {lang.toUpperCase()}
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* VIEW 1: BUILD HUB */}
        {view === "hub" && (
          <>
            <header className="mb-10 text-center">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-4 py-1 text-xs font-bold tracking-widest text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" />
                {t.heroBadge}
              </div>
              <h1 className="bg-gradient-to-r from-white via-cyan-200 to-purple-400 bg-clip-text text-4xl font-black tracking-widest text-transparent sm:text-5xl">
                {t.heroTitle}
              </h1>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">
                {t.heroDesc}
              </p>

              {/* Search & Class Filter */}
              <div className="mx-auto mt-6 flex max-w-3xl flex-wrap items-center justify-center gap-3">
                <div className="relative flex-1 min-w-[240px]">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full rounded-xl border border-slate-700 bg-[#0b0e1c] py-2 pl-9 pr-4 text-sm text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <select
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                  className="rounded-xl border border-slate-700 bg-[#0b0e1c] px-4 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {CLASSES.map((c) => (
                    <option key={c} value={c}>
                      {c === "All" ? t.allClasses : c}
                    </option>
                  ))}
                </select>
              </div>
            </header>

            {/* Build Cards Grid */}
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredBuilds.map((b) => (
                <div
                  key={b.id}
                  onClick={() => {
                    setSelectedBuild(b);
                    setView("detail");
                  }}
                  className="group cursor-pointer rounded-2xl border border-purple-500/35 bg-gradient-to-b from-[#11162c]/95 to-[#080b16]/95 p-5 shadow-xl transition hover:-translate-y-1 hover:border-cyan-400/70"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-md border border-purple-500/50 bg-purple-500/20 px-2.5 py-0.5 text-[11px] font-bold text-purple-200">
                      {b.game_class} • {b.ascendancy}
                    </span>
                    <span className="text-xs font-semibold text-amber-300">v{b.patch}</span>
                  </div>

                  {b.featured && (
                    <div className="mb-1 text-[10px] font-black tracking-widest text-cyan-400">
                      ★ {t.featured}
                    </div>
                  )}

                  <h2 className="text-xl font-extrabold text-white group-hover:text-cyan-300">
                    {b.title}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">by {b.author}</p>

                  <p className="mt-3 line-clamp-3 text-sm text-slate-300">
                    {lang === "th" ? b.summary_th : b.summary_en}
                  </p>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-3">
                    <button
                      onClick={(e) => handleUpvote(b, e)}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" />
                      {b.upvotes}
                    </button>
                    <span className="text-xs font-bold text-cyan-400 group-hover:underline">
                      {t.viewBuild} →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* VIEW 2: BUILD DETAIL */}
        {view === "detail" && (
          <div className="space-y-6">
            <button
              onClick={() => setView("hub")}
              className="text-sm font-semibold text-cyan-400 hover:underline"
            >
              {t.backToHub}
            </button>

            <div className="rounded-2xl border border-purple-500/40 bg-[#0d1122]/90 p-6 shadow-2xl">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-md border border-purple-500/40 bg-purple-500/20 px-3 py-0.5 text-xs font-bold text-purple-200">
                    <Swords className="h-3.5 w-3.5" />
                    {selectedBuild.game_class} — {selectedBuild.ascendancy} • Patch {selectedBuild.patch}
                  </div>
                  <h1 className="text-3xl font-black text-white">{selectedBuild.title}</h1>
                  <p className="mt-1 text-sm text-slate-400">Created by {selectedBuild.author}</p>
                </div>
                <button
                  onClick={(e) => handleUpvote(selectedBuild, e)}
                  className="flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 text-sm font-bold text-cyan-300 hover:bg-cyan-500/25"
                >
                  <ThumbsUp className="h-4 w-4" />
                  {t.upvotes}: {selectedBuild.upvotes}
                </button>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                {lang === "th" ? selectedBuild.summary_th : selectedBuild.summary_en}
              </p>
            </div>

            {/* Official 4,916-Node Passive Tree */}
            <div>
              <h2 className="mb-3 text-lg font-bold text-white">{t.treeTitle}</h2>
              <PassiveTreeCanvas
                lang={lang}
                allocatedNodes={selectedBuild.tree_nodes}
                showPhaseTabs={selectedBuild.slug === "jin-woo-cringly"}
              />
            </div>

            {/* Skills & Gear */}
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-sky-500/30 bg-[#0b0f1f]/90 p-5">
                <h3 className="mb-3 text-base font-bold text-cyan-300">{t.skillsSection}</h3>
                <ul className="space-y-2 text-sm text-slate-300">
                  {selectedBuild.skills.map((sk, idx) => (
                    <li
                      key={idx}
                      className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2"
                    >
                      {sk}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-amber-500/35 bg-[#0f0e18]/90 p-5">
                <h3 className="mb-3 text-base font-bold text-amber-300">{t.gearSection}</h3>
                <p className="text-sm leading-relaxed text-slate-300">
                  {lang === "th" ? selectedBuild.gear_notes_th : selectedBuild.gear_notes_en}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: INTERACTIVE BUILD CREATOR */}
        {view === "create" && (
          <form onSubmit={handlePublish} className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-black text-white">{t.createTitle}</h1>
                <p className="text-sm text-slate-400">{t.createSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setView("hub")}
                className="text-sm font-semibold text-cyan-400 hover:underline"
              >
                {t.backToHub}
              </button>
            </div>

            <div className="grid gap-4 rounded-2xl border border-sky-500/30 bg-[#0b0e1c]/90 p-5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">{t.buildName} *</label>
                <input
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Frostblade Monk 1.0"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">{t.authorName}</label>
                <input
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="Your IGN"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">{t.classLabel}</label>
                <select
                  value={newClass}
                  onChange={(e) => setNewClass(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  {CLASSES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">{t.ascLabel}</label>
                <input
                  value={newAsc}
                  onChange={(e) => setNewAsc(e.target.value)}
                  placeholder="e.g. Infiltrator / Assassin"
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-300">{t.summaryLabel}</label>
                <textarea
                  rows={2}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">{t.skillsLabel}</label>
                <textarea
                  rows={4}
                  value={newSkills}
                  onChange={(e) => setNewSkills(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-300">{t.gearSection}</label>
                <textarea
                  rows={4}
                  value={newGear}
                  onChange={(e) => setNewGear(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <PassiveTreeCanvas
              lang={lang}
              allocatedNodes={newNodes}
              editable={true}
              onChangeNodes={setNewNodes}
            />

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-gradient-to-r from-purple-600 to-cyan-500 px-6 py-3 text-sm font-black text-white shadow-xl shadow-purple-500/25 hover:brightness-110 disabled:opacity-50"
              >
                {saving ? t.publishing : t.publishBtn}
              </button>
            </div>
          </form>
        )}
      </main>

      <footer className="mt-14 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <div className="mb-1 inline-flex items-center gap-1.5 text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          {t.keepAliveBadge} ({isSupabaseConfigured ? "Supabase Connected" : "Local Mode Ready"})
        </div>
        <div>SHADOWVAULT • Path of Exile 2 (v1.0) International Build Hub (EN / TH)</div>
      </footer>
    </div>
  );
}
