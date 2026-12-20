"use client";

import React, { useState } from "react";
import { ThumbsUp, Share2, Check, Swords, Shield, Flame, Sparkles, BookOpen, Layers, Map } from "lucide-react";
import { Lang } from "@/lib/i18n";
import { BuildRecord } from "@/lib/seedBuilds";
import PassiveTreeCanvas from "@/components/PassiveTreeCanvas";
import AscendancyTreeCanvas from "@/components/AscendancyTreeCanvas";
import EquipmentPaperdoll from "@/components/EquipmentPaperdoll";
import RichSkillSection from "@/components/RichSkillSection";

type LoadoutKey = "act1" | "act3" | "act5" | "maps";

interface LoadoutPreset {
  label: string;
  level: string;
  dps: string;
  life: number;
  es: number;
  evasion: string;
  spirit: string;
  str: number;
  dex: number;
  int: number;
  res: [number, number, number, number];
  guideTh: string[];
  guideEn: string[];
}

const LOADOUTS: Record<LoadoutKey, LoadoutPreset> = {
  act1: {
    label: "Act 1–2",
    level: "Lv 1–28",
    dps: "450 – 900",
    life: 480,
    es: 85,
    evasion: "650 (14%)",
    spirit: "30 / 30",
    str: 18,
    dex: 88,
    int: 34,
    res: [30, 30, 45, 0],
    guideTh: [
      "เก็บเวลช่วงแรกด้วย คมมีดราตรี (Blade of Night) + อำพรางกาย (Shroud Lv 1 เพื่อประหยัดมานา)",
      "แวะเช็คร้าน Vendor ทุกครั้งที่เลเวลอัพ หามีดคู่ที่มี % Physical Damage แล้วเจาะรูยัด Iron Rune",
      "ฆ่าบอส King in the Mists (Act 1) เอา +30 Spirit ฟรี แล้วเปิด เต้นรำภูตผี (Ghost Dance)",
      "อัพ Tree โหนดแรกๆ: Mindful Awareness (EV/ES) ➜ Blur (วิ่งไว) ➜ Crashing Wave (คริ)"
    ],
    guideEn: [
      "Level with Blade of Night + Shroud (keep Shroud at Lv 1 to save Mana).",
      "Check town Vendors every level-up for higher Physical DPS daggers + socket Iron Runes.",
      "Defeat King in the Mists (Act 1) for +30 Spirit and activate Ghost Dance.",
      "Early Passive Tree: Mindful Awareness ➜ Blur ➜ Crashing Wave."
    ]
  },
  act3: {
    label: "Act 3–4",
    level: "Lv 28–48",
    dps: "1,800 – 3,500",
    life: 860,
    es: 180,
    evasion: "1,850 (22%)",
    spirit: "60 / 60",
    str: 32,
    dex: 135,
    int: 52,
    res: [60, 50, 65, 10],
    guideTh: [
      "เก็บ +30 Spirit ฟรีจากแม่มด Ignagduk (Azak Bog, Act 3) รวมเป็น 60 Spirit เปิด เต้นรำภูตผี + ลมร่ายรำ คู่กัน",
      "เปลี่ยนมีดคู่เป็นเบส Lv 33–40 (Obsidian / Bloodletting Dagger) หรือซื้อ Viper's Pledge (Lv 39)",
      "เช็คกันไฟ/กันน้ำแข็งห้ามติดลบ! ใส่ Ruby Ring + ยัด Desert/Glacial Rune ลงเสื้อก่อนสู้ Mektul & Trial 2",
      "คอมโบสู้บอส: รำมีดพุ่ง (แปะ Blind + Impale) ➜ อำพรางกาย ➜ คมมีดราตรี ➜ Eclipse ➜ กระชากเงา / ฟาดอสรพิษ"
    ],
    guideEn: [
      "Kill Ignagduk (Azak Bog, Act 3) for +30 Spirit (60 total) to run Ghost Dance + Wind Dancer.",
      "Upgrade to Lv 33–40 Obsidian/Bloodletting Daggers (or Viper's Pledge at Lv 39).",
      "Fix negative Fire/Cold Res with Ruby Ring + Desert/Glacial Runes before Mektul & Trial 2.",
      "Boss Rotation: Whirling Blades (Blind/Impale) ➜ Shroud ➜ Blade of Night ➜ Eclipse ➜ Shadow Extraction."
    ]
  },
  act5: {
    label: "Act 5–6",
    level: "Lv 48–65",
    dps: "5,500 – 9,500",
    life: 1250,
    es: 360,
    evasion: "4,200 (34%)",
    spirit: "120 / 120",
    str: 65,
    dex: 150,
    int: 78,
    res: [75, 75, 75, 25],
    guideTh: [
      "เจาะรูที่ 4 ให้ Blade of Night (Greater Jeweller's Orb) ใส่ Brutality II + Magnified Area II + Rapid Attacks I + Heft",
      "หา Mana Leech บนแหวน/ถุงมือ หรือรูน Greater Mind Rune เพื่อสแปมสกิลได้ไม่ขาดมานา",
      "ผ่าน Trial 3 (6 แต้ม) และเตรียมตัวจับมีด Endgame Belmund's Bane ที่ Lv 61 (ฟันทีเดียว Impale 5 สแต็ก!)",
      "ดันกันธาตุทั้ง 3 ธาตุให้ตัน 75% ก่อนเข้า Endgame Maps"
    ],
    guideEn: [
      "4-link Blade of Night (Greater Jeweller's Orb): Brutality II + Magnified Area II + Rapid Attacks I + Heft.",
      "Get Mana Leech on Ring/Gloves or Greater Mind Rune for smooth sustain.",
      "Complete Trial 3 (6 Ascendancy pts) and prepare for Belmund's Bane at Lv 61 (5x Impale on hit).",
      "Cap all 3 Elemental Resistances at 75% before entering Endgame Maps."
    ]
  },
  maps: {
    label: "Endgame",
    level: "Lv 65–95+",
    dps: "12,500 – 25,000+",
    life: 1550,
    es: 520,
    evasion: "6,800 (44%)",
    spirit: "180 / 188",
    str: 93,
    dex: 160,
    int: 95,
    res: [75, 75, 75, 65],
    guideTh: [
      "อัปโหนดคริใหญ่บน Tree ครบ (Preemptive Strike + Cruel Fate + Subterfuge Mask) + ใส่ Time-Lost Jewel",
      "หา Spirit เพิ่มบนเสื้อ (+40–50) และสร้อย (+35–45) เพื่อเปิด Jagged Edge + Grim Bargain + Wind Dancer + Ghost Dance",
      "หากเล่นสาย Assassin Low Life: ใส่เข็มขัด Coward's Legacy แล้วเปลี่ยน Brutality II เป็น Execute III ระเบิดบอสหายในพริบตา",
      "ฟาร์ม Breach, Ritual, Delirium และ Pinnacle Bosses ด้วยความเร็วแสง!"
    ],
    guideEn: [
      "Allocate Endgame Crit/Defense Notables (Preemptive Strike, Cruel Fate, Subterfuge Mask) + Time-Lost Jewel.",
      "Stack Spirit on Body Armour & Amulet to run Jagged Edge + Grim Bargain + Wind Dancer + Ghost Dance.",
      "Optional Assassin Low-Life Tech: Equip Coward's Legacy belt and swap Brutality II to Execute III.",
      "Blast Breach, Ritual, Delirium, and Pinnacle Bosses effortlessly."
    ]
  }
};

interface Props {
  lang: Lang;
  build: BuildRecord;
  onBack: () => void;
  onUpvote: (b: BuildRecord, e: React.MouseEvent) => void;
}

export default function SolvedExilePlanner({ lang, build, onBack, onUpvote }: Props) {
  const [loadout, setLoadout] = useState<LoadoutKey>("act3");
  const [tab, setTab] = useState<"tree" | "ascendancy" | "skills" | "items" | "guide">("tree");
  const [copied, setCopied] = useState(false);

  const cur = LOADOUTS[loadout];
  const isJinWoo = build.slug === "jin-woo-cringly";

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-4">
      {/* Top Planner Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-500/35 bg-[#0a0d1b]/95 px-4 py-3 shadow-xl">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onBack}
            className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:border-cyan-400"
          >
            ← {lang === "th" ? "หน้ารวมบิลด์" : "Hub"}
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-rpg text-lg font-extrabold text-white sm:text-xl">{build.title}</h1>
              <span className="rounded bg-purple-600/30 px-2 py-0.5 text-[11px] font-bold text-purple-200">
                {build.game_class} • {build.ascendancy}
              </span>
            </div>
            <div className="text-[11px] text-slate-400">
              by {build.author} • Patch {build.patch}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={(e) => onUpvote(build, e)}
            className="flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25"
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            {build.upvotes}
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-cyan-400"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
            {copied ? (lang === "th" ? "คัดลอกแล้ว!" : "Copied!") : (lang === "th" ? "แชร์ลิงก์" : "Share")}
          </button>
        </div>
      </div>

      {/* Main SolvedExile-Style Split Layout: Left Persistent Stats Sidebar + Right Workspace */}
      <div className="grid gap-4 lg:grid-cols-[270px_1fr]">
        {/* LEFT SIDEBAR: Loadout Selector + Live Stats */}
        <aside className="space-y-3">
          {/* Loadout Switcher */}
          <div className="sys-panel rounded-2xl p-3.5">
            <div className="font-tech mb-2 text-[10px] font-bold uppercase tracking-widest text-cyan-400">
              {lang === "th" ? "เลือกช่วงเลเวล (Loadout)" : "Progression Loadout"}
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(["act1", "act3", "act5", "maps"] as LoadoutKey[]).map((k) => (
                <button
                  key={k}
                  onClick={() => setLoadout(k)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                    loadout === k
                      ? "border border-cyan-400 bg-cyan-500/20 text-white shadow shadow-cyan-500/20"
                      : "border border-slate-800 bg-slate-950/80 text-slate-400 hover:text-white"
                  }`}
                >
                  {LOADOUTS[k].label}
                </button>
              ))}
            </div>
            <div className="mt-2 text-center text-[11px] font-semibold text-amber-300">
              {cur.label} • {cur.level}
            </div>
          </div>

          {/* Core Stats Box */}
          <div className="sys-panel space-y-3 rounded-2xl p-4 text-xs">
            <div className="rounded-xl border border-amber-500/35 bg-amber-950/20 p-2.5 text-center">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Main Skill DPS
              </div>
              <div className="font-tech mt-0.5 text-lg font-black text-white">{cur.dps}</div>
            </div>

            {/* Pools */}
            <div className="space-y-1.5 border-b border-slate-800 pb-3">
              <div className="flex justify-between">
                <span className="text-rose-400">❤️ Life</span>
                <span className="font-bold text-white">{cur.life.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sky-400">🛡️ Energy Shield</span>
                <span className="font-bold text-white">{cur.es.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-400">💨 Evasion</span>
                <span className="font-bold text-white">{cur.evasion}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-400">✨ Spirit</span>
                <span className="font-bold text-white">{cur.spirit}</span>
              </div>
            </div>

            {/* Attributes */}
            <div className="grid grid-cols-3 gap-1.5 border-b border-slate-800 pb-3 text-center">
              <div className="rounded-lg bg-rose-950/30 py-1.5">
                <div className="text-[10px] text-rose-400">STR</div>
                <div className="font-bold text-white">{cur.str}</div>
              </div>
              <div className="rounded-lg bg-emerald-950/30 py-1.5">
                <div className="text-[10px] text-emerald-400">DEX</div>
                <div className="font-bold text-white">{cur.dex}</div>
              </div>
              <div className="rounded-lg bg-sky-950/30 py-1.5">
                <div className="text-[10px] text-sky-400">INT</div>
                <div className="font-bold text-white">{cur.int}</div>
              </div>
            </div>

            {/* Resistances */}
            <div>
              <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Target Resistances
              </div>
              <div className="grid grid-cols-4 gap-1 text-center font-bold">
                <div className="rounded bg-red-950/40 py-1 text-red-400">{cur.res[0]}%</div>
                <div className="rounded bg-cyan-950/40 py-1 text-cyan-300">{cur.res[1]}%</div>
                <div className="rounded bg-yellow-950/40 py-1 text-yellow-300">{cur.res[2]}%</div>
                <div className="rounded bg-purple-950/40 py-1 text-purple-300">{cur.res[3]}%</div>
              </div>
            </div>
          </div>
        </aside>

        {/* RIGHT WORKSPACE: Top Mode Tabs + Full Content */}
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-800 bg-[#080b16] p-1.5">
            {(
              [
                { id: "tree", icon: Map, label: lang === "th" ? "Passive Tree" : "Tree" },
                { id: "ascendancy", icon: Sparkles, label: lang === "th" ? "คลาสเสริม" : "Ascendancy" },
                { id: "skills", icon: Layers, label: lang === "th" ? "สกิล & คอมโบ" : "Skills" },
                { id: "items", icon: Shield, label: lang === "th" ? "อุปกรณ์สวมใส่" : "Items" },
                { id: "guide", icon: BookOpen, label: lang === "th" ? `ไกด์ ${cur.label}` : `${cur.label} Guide` }
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition sm:text-sm ${
                    tab === item.id
                      ? "bg-gradient-to-r from-purple-600/80 to-cyan-600/80 text-white shadow-md"
                      : "text-slate-400 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {tab === "tree" && (
            <PassiveTreeCanvas
              lang={lang}
              allocatedNodes={build.tree_nodes}
              defaultPhase={loadout}
              showPhaseTabs={isJinWoo}
            />
          )}

          {tab === "ascendancy" && <AscendancyTreeCanvas lang={lang} />}

          {tab === "skills" &&
            (isJinWoo ? (
              <RichSkillSection lang={lang} />
            ) : (
              <div className="sys-panel rounded-2xl p-5">
                <ul className="space-y-2 text-sm text-slate-200">
                  {build.skills.map((s, i) => (
                    <li key={i} className="rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2">
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

          {tab === "items" &&
            (isJinWoo ? (
              <EquipmentPaperdoll lang={lang} />
            ) : (
              <div className="sys-panel rounded-2xl p-5 text-sm text-slate-300">
                {lang === "th" ? build.gear_notes_th : build.gear_notes_en}
              </div>
            ))}

          {tab === "guide" && (
            <div className="sys-panel space-y-4 rounded-2xl p-6">
              <div className="flex items-center gap-2 text-lg font-bold text-cyan-300">
                <Flame className="h-5 w-5 text-amber-400" />
                {lang === "th"
                  ? `แนวทางการเล่น & อัปเกรดช่วง ${cur.label} (${cur.level})`
                  : `${cur.label} (${cur.level}) Progression Guide`}
              </div>
              <p className="text-sm leading-relaxed text-slate-300">
                {lang === "th" ? build.summary_th : build.summary_en}
              </p>
              <ul className="space-y-2.5">
                {(lang === "th" ? cur.guideTh : cur.guideEn).map((line, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3.5 text-sm text-slate-200"
                  >
                    <span className="font-tech flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cyan-600/30 text-xs font-bold text-cyan-300">
                      {i + 1}
                    </span>
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
