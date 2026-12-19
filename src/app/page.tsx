"use client";

import React, { useEffect, useState } from "react";
import {
  Globe,
  Plus,
  Search,
  ThumbsUp,
  ShieldCheck,
  Sparkles,
  Swords,
  Share2,
  Check,
  Flame,
  Layers,
  Shield,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import { dict, Lang } from "@/lib/i18n";
import { BuildRecord, SEED_BUILDS } from "@/lib/seedBuilds";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import PassiveTreeCanvas from "@/components/PassiveTreeCanvas";
import AscendancyTreeCanvas from "@/components/AscendancyTreeCanvas";
import EquipmentPaperdoll from "@/components/EquipmentPaperdoll";
import RichSkillSection from "@/components/RichSkillSection";

const CLASSES = ["All", "Shadow", "Witch", "Monk", "Ranger", "Warrior", "Sorceress", "Mercenary", "Huntress", "Druid"];

export default function ShadowVaultPage() {
  const [lang, setLang] = useState<Lang>("th");
  const t = dict[lang];

  const [view, setView] = useState<"hub" | "detail" | "create">("hub");
  const [detailTab, setDetailTab] = useState<"overview" | "tree" | "ascendancy" | "skills" | "gear">("overview");
  const [createStep, setCreateStep] = useState<1 | 2 | 3>(1);
  const [copiedShare, setCopiedShare] = useState(false);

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
  const [newSkills, setNewSkills] = useState("Blade of Night (Find Weakness + Brutality)\nShroud (Second Wind + Prolonged Duration)\nGhost Dance / เต้นรำภูตผี (30 Spirit)");
  const [newGear, setNewGear] = useState("");
  const [newNodes, setNewNodes] = useState<string[]>(["44683"]);
  const [saving, setSaving] = useState(false);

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

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 1800);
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
    setCreateStep(1);
    setDetailTab("overview");
    setView("detail");
  };

  const getSkillBorder = (sk: string) => {
    const low = sk.toLowerCase();
    if (low.includes("spirit") || low.includes("ghost dance") || low.includes("herald") || low.includes("wind dancer"))
      return "border-l-purple-500 bg-purple-950/20";
    if (low.includes("shroud") || low.includes("shadow") || low.includes("eclipse"))
      return "border-l-sky-400 bg-sky-950/20";
    return "border-l-emerald-400 bg-emerald-950/15";
  };

  return (
    <div className="min-h-screen text-slate-200">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-40 border-b border-purple-500/25 bg-[#04050a]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <button onClick={() => setView("hub")} className="flex items-center gap-3 text-left">
            <span className="font-tech rounded-md bg-gradient-to-br from-purple-600 via-violet-600 to-cyan-500 px-2.5 py-1 text-[11px] font-black tracking-widest text-white shadow-lg shadow-purple-600/35">
              POE2 1.0
            </span>
            <div>
              <div className="font-rpg text-lg font-extrabold tracking-widest text-white">
                SHADOWVAULT
              </div>
              <div className="text-[10px] tracking-widest text-slate-400">{t.brandSub}</div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setView("hub")}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
                view === "hub"
                  ? "border border-cyan-400/40 bg-cyan-500/15 text-cyan-200"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {t.navHub}
            </button>
            <button
              onClick={() => {
                setCreateStep(1);
                setView("create");
              }}
              className="flex items-center gap-1.5 rounded-lg border border-purple-400/60 bg-gradient-to-r from-purple-600 to-sky-600 px-4 py-1.5 text-sm font-bold text-white shadow-lg shadow-purple-600/25 transition hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              {t.navCreate.replace("+ ", "")}
            </button>
            <button
              onClick={() => setLang(lang === "en" ? "th" : "en")}
              className="font-tech flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-bold text-cyan-300 transition hover:border-cyan-400"
            >
              <Globe className="h-3.5 w-3.5" />
              {lang.toUpperCase()}
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {/* ================= VIEW 1: BUILD HUB ================= */}
        {view === "hub" && (
          <>
            <header className="relative mb-10 overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-b from-[#11152c]/90 via-[#090c1a]/95 to-[#060812]/95 px-6 py-12 text-center shadow-2xl">
              <div className="font-rpg pointer-events-none absolute inset-x-0 top-2 select-none text-7xl font-black tracking-[0.35em] text-purple-500/[0.06] sm:text-9xl">
                ARISE
              </div>

              <div className="relative z-10">
                <div className="font-tech mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-cyan-500/10 px-4 py-1 text-[11px] font-bold tracking-widest text-cyan-300 shadow-lg shadow-cyan-500/10">
                  <Sparkles className="h-3.5 w-3.5" />
                  {t.heroBadge}
                </div>
                <h1 className="font-rpg bg-gradient-to-r from-white via-cyan-200 to-purple-400 bg-clip-text text-4xl font-extrabold tracking-widest text-transparent sm:text-6xl">
                  {t.heroTitle}
                </h1>
                <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-300 sm:text-base">
                  {t.heroDesc}
                </p>

                {/* Search Input */}
                <div className="mx-auto mt-6 max-w-xl">
                  <div className="relative">
                    <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      className="w-full rounded-xl border border-purple-500/35 bg-[#060812]/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 shadow-inner focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Quick Class Filter Pills */}
                <div className="mt-5 flex flex-wrap justify-center gap-1.5">
                  {CLASSES.map((c) => (
                    <button
                      key={c}
                      onClick={() => setClassFilter(c)}
                      className={`rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                        classFilter === c
                          ? "border border-cyan-400 bg-cyan-500/20 text-white shadow-md shadow-cyan-500/20"
                          : "border border-slate-800 bg-slate-900/70 text-slate-400 hover:border-purple-500/50 hover:text-white"
                      }`}
                    >
                      {c === "All" ? t.allClasses : c}
                    </button>
                  ))}
                </div>
              </div>
            </header>

            {/* Build Cards Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredBuilds.map((b) => (
                <div
                  key={b.id}
                  onClick={() => {
                    setSelectedBuild(b);
                    setDetailTab("overview");
                    setView("detail");
                  }}
                  className="sys-panel group cursor-pointer overflow-hidden rounded-2xl p-5 transition duration-200 hover:-translate-y-1.5 hover:border-cyan-400/70"
                >
                  {/* Subtle Shadow Crest Watermark */}
                  <img
                    src="/poe2/assets/background-shadow.webp"
                    alt=""
                    className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 opacity-15 transition duration-300 group-hover:scale-110 group-hover:opacity-25"
                  />

                  <div className="relative z-10">
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="rounded-md border border-purple-400/50 bg-purple-600/25 px-2.5 py-0.5 text-[11px] font-bold text-purple-200">
                        {b.game_class} • {b.ascendancy}
                      </span>
                      <span className="font-tech rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        v{b.patch}
                      </span>
                    </div>

                    {b.featured && (
                      <div className="font-tech mb-1 inline-flex items-center gap-1 text-[10px] font-bold tracking-widest text-cyan-400">
                        <Flame className="h-3 w-3 text-amber-400" />
                        {t.featured}
                      </div>
                    )}

                    <h2 className="font-rpg text-xl font-extrabold text-white transition group-hover:text-cyan-300">
                      {b.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-400">by {b.author}</p>

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-slate-300">
                      {lang === "th" ? b.summary_th : b.summary_en}
                    </p>

                    {/* Mini Rating Bars */}
                    <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl border border-slate-800/80 bg-[#05070f]/75 p-2.5 text-[10px]">
                      <div>
                        <div className="mb-1 flex justify-between text-slate-400">
                          <span>Clear Speed</span>
                          <span className="font-bold text-cyan-300">9.5</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                          <div className="h-full w-[95%] rounded-full bg-gradient-to-r from-purple-500 to-cyan-400" />
                        </div>
                      </div>
                      <div>
                        <div className="mb-1 flex justify-between text-slate-400">
                          <span>Boss DPS</span>
                          <span className="font-bold text-amber-300">9.0</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-slate-800">
                          <div className="h-full w-[90%] rounded-full bg-gradient-to-r from-amber-500 to-rose-400" />
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3">
                      <button
                        onClick={(e) => handleUpvote(b, e)}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-cyan-400 hover:text-cyan-300"
                      >
                        <ThumbsUp className="h-3.5 w-3.5" />
                        {b.upvotes}
                      </button>
                      <span className="text-xs font-bold text-cyan-400 group-hover:underline">
                        {t.viewBuild} →
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ================= VIEW 2: BUILD DETAIL ================= */}
        {view === "detail" && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setView("hub")}
                className="text-sm font-semibold text-cyan-400 hover:underline"
              >
                {t.backToHub}
              </button>
              <button
                onClick={handleShare}
                className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
              >
                {copiedShare ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
                {copiedShare ? (lang === "th" ? "คัดลอกลิงก์แล้ว!" : "Link Copied!") : (lang === "th" ? "แชร์บิลด์นี้" : "Share Build")}
              </button>
            </div>

            {/* Build Hero Card */}
            <div className="sys-panel overflow-hidden rounded-2xl p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="mb-2 inline-flex items-center gap-2 rounded-md border border-purple-400/50 bg-purple-600/25 px-3 py-0.5 text-xs font-bold text-purple-200">
                    <Swords className="h-3.5 w-3.5" />
                    {selectedBuild.game_class} — {selectedBuild.ascendancy} • Patch {selectedBuild.patch}
                  </div>
                  <h1 className="font-rpg text-3xl font-extrabold text-white sm:text-4xl">
                    {selectedBuild.title}
                  </h1>
                  <p className="mt-1 text-sm text-slate-400">Created by {selectedBuild.author}</p>
                </div>
                <button
                  onClick={(e) => handleUpvote(selectedBuild, e)}
                  className="flex items-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2 text-sm font-bold text-cyan-300 transition hover:bg-cyan-500/25"
                >
                  <ThumbsUp className="h-4 w-4" />
                  {t.upvotes}: {selectedBuild.upvotes}
                </button>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                {lang === "th" ? selectedBuild.summary_th : selectedBuild.summary_en}
              </p>
            </div>

            {/* Sticky Detail Section Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
              {(
                [
                  { id: "overview", label: lang === "th" ? "⚡ ภาพรวมทั้งหมด" : "⚡ Full Overview" },
                  { id: "tree", label: lang === "th" ? "🗺️ Passive Tree" : "🗺️ Passive Tree" },
                  { id: "ascendancy", label: lang === "th" ? "👑 คลาสเสริม (1–4)" : "👑 Ascendancy (1–4)" },
                  { id: "skills", label: lang === "th" ? "💎 สกิล & สกิลวิญญาณ" : "💎 Skills & Spirit" },
                  { id: "gear", label: lang === "th" ? "🛡️ ของสวมใส่ & Endgame" : "🛡️ Gear & Endgame" }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setDetailTab(tab.id)}
                  className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                    detailTab === tab.id
                      ? "border border-cyan-400/60 bg-cyan-500/20 text-white shadow-lg shadow-cyan-500/15"
                      : "border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {(detailTab === "overview" || detailTab === "ascendancy") && (
              <AscendancyTreeCanvas lang={lang} />
            )}

            {(detailTab === "overview" || detailTab === "tree") && (
              <div>
                <h2 className="font-rpg mb-3 text-lg font-bold text-white">{t.treeTitle}</h2>
                <PassiveTreeCanvas
                  lang={lang}
                  allocatedNodes={selectedBuild.tree_nodes}
                  showPhaseTabs={selectedBuild.slug === "jin-woo-cringly"}
                />
              </div>
            )}

            {(detailTab === "overview" || detailTab === "skills") && (
              selectedBuild.slug === "jin-woo-cringly" ? (
                <RichSkillSection lang={lang} />
              ) : (
                <div className="sys-panel rounded-2xl p-5">
                  <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-cyan-300">
                    <Layers className="h-4 w-4" />
                    {t.skillsSection}
                  </h3>
                  <ul className="space-y-2.5 text-sm text-slate-200">
                    {selectedBuild.skills.map((sk, idx) => (
                      <li
                        key={idx}
                        className={`rounded-lg border border-slate-800/80 border-l-4 px-3.5 py-2.5 ${getSkillBorder(sk)}`}
                      >
                        {sk}
                      </li>
                    ))}
                  </ul>
                </div>
              )
            )}

            {(detailTab === "overview" || detailTab === "gear") && (
              selectedBuild.slug === "jin-woo-cringly" ? (
                <EquipmentPaperdoll lang={lang} />
              ) : (
                <div className="sys-panel rounded-2xl p-5">
                  <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-amber-300">
                    <Shield className="h-4 w-4" />
                    {t.gearSection}
                  </h3>
                  <div className="rounded-xl border border-amber-500/30 bg-amber-950/15 p-4 text-sm leading-relaxed text-slate-200">
                    {lang === "th" ? selectedBuild.gear_notes_th : selectedBuild.gear_notes_en}
                  </div>
                </div>
              )
            )}
          </div>
        )}

        {/* ================= VIEW 3: 3-STEP BUILD CREATOR WIZARD ================= */}
        {view === "create" && (
          <form onSubmit={handlePublish} className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-rpg text-2xl font-extrabold text-white">{t.createTitle}</h1>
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

            {/* Step Progress Bar */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { step: 1 as const, title: lang === "th" ? "1. ข้อมูลบิลด์ & คลาส" : "1. Info & Class" },
                { step: 2 as const, title: lang === "th" ? "2. อัพ Passive Tree" : "2. Passive Tree" },
                { step: 3 as const, title: lang === "th" ? "3. สกิล ของ & เผยแพร่" : "3. Skills & Publish" }
              ].map((s) => (
                <button
                  key={s.step}
                  type="button"
                  onClick={() => setCreateStep(s.step)}
                  className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition sm:text-sm ${
                    createStep === s.step
                      ? "border-cyan-400 bg-cyan-500/20 text-white shadow-lg shadow-cyan-500/15"
                      : createStep > s.step
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                      : "border-slate-800 bg-slate-900/70 text-slate-500"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>

            {/* Step 1: Info & Class */}
            {createStep === 1 && (
              <div className="sys-panel grid gap-4 rounded-2xl p-6 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">{t.buildName} *</label>
                  <input
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. Frostblade Shadow 1.0"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">{t.authorName}</label>
                  <input
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="Your IGN"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">{t.classLabel}</label>
                  <select
                    value={newClass}
                    onChange={(e) => setNewClass(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  >
                    {CLASSES.filter((c) => c !== "All").map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">{t.ascLabel}</label>
                  <input
                    value={newAsc}
                    onChange={(e) => setNewAsc(e.target.value)}
                    placeholder="e.g. Infiltrator / Assassin"
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold text-slate-300">{t.summaryLabel}</label>
                  <textarea
                    rows={3}
                    value={newSummary}
                    onChange={(e) => setNewSummary(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Step 2: Interactive 4,916-Node Tree */}
            {createStep === 2 && (
              <PassiveTreeCanvas
                lang={lang}
                allocatedNodes={newNodes}
                editable={true}
                onChangeNodes={setNewNodes}
              />
            )}

            {/* Step 3: Skills & Gear */}
            {createStep === 3 && (
              <div className="sys-panel grid gap-4 rounded-2xl p-6 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-cyan-300">{t.skillsLabel}</label>
                  <textarea
                    rows={6}
                    value={newSkills}
                    onChange={(e) => setNewSkills(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-amber-300">{t.gearSection}</label>
                  <textarea
                    rows={6}
                    value={newGear}
                    onChange={(e) => setNewGear(e.target.value)}
                    placeholder="Weapons, Armour, Runes, Endgame tips..."
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Wizard Navigation Buttons */}
            <div className="flex items-center justify-between">
              {createStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setCreateStep((createStep - 1) as 1 | 2 | 3)}
                  className="flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-bold text-slate-200 hover:border-cyan-400"
                >
                  <ChevronLeft className="h-4 w-4" />
                  {lang === "th" ? "ย้อนกลับ" : "Back"}
                </button>
              ) : (
                <div />
              )}

              {createStep < 3 ? (
                <button
                  type="button"
                  onClick={() => setCreateStep((createStep + 1) as 1 | 2 | 3)}
                  className="flex items-center gap-1 rounded-xl bg-gradient-to-r from-purple-600 to-sky-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg hover:brightness-110"
                >
                  {lang === "th" ? "ขั้นตอนถัดไป" : "Next Step"}
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-gradient-to-r from-purple-600 via-violet-600 to-cyan-500 px-6 py-3 text-sm font-black text-white shadow-xl shadow-purple-500/30 hover:brightness-110 disabled:opacity-50"
                >
                  {saving ? t.publishing : t.publishBtn}
                </button>
              )}
            </div>
          </form>
        )}
      </main>

      <footer className="mt-16 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <div className="mb-1 inline-flex items-center gap-1.5 text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          {t.keepAliveBadge} ({isSupabaseConfigured ? "Supabase Connected" : "Local Mode Ready"})
        </div>
        <div className="font-rpg tracking-wider">SHADOWVAULT • Path of Exile 2 (v1.0) International Build Hub (EN / TH)</div>
      </footer>
    </div>
  );
}
