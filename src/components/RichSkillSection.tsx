"use client";

import React from "react";
import { Lang } from "@/lib/i18n";

interface SkillGroup {
  icon: string;
  nameTh: string;
  nameEn: string;
  role: string;
  color: "dex" | "int" | "spirit";
  supports: { name: string; color: "red" | "green" | "blue" }[];
  descTh: string;
  descEn: string;
}

const JINWOO_SKILLS: SkillGroup[] = [
  {
    icon: "🌙",
    nameTh: "คมมีดราตรี",
    nameEn: "Blade of Night",
    role: "Main Clear / Ambush",
    color: "dex",
    supports: [
      { name: "Brutality II", color: "red" },
      { name: "Find Weakness", color: "blue" },
      { name: "Close Combat I", color: "green" },
      { name: "Heft / Unsteady Tempo", color: "red" }
    ],
    descTh: "สกิลฟันหลักหลังออกจากอำพรางกาย (Ambush) เคลียร์ฝูงมอนหายทั้งจอและทิ้ง Darkness Remnant",
    descEn: "Primary Ambush AoE strike out of Shroud. Wipes packs and drops Darkness Remnants."
  },
  {
    icon: "👤",
    nameTh: "อำพรางกาย",
    nameEn: "Shroud",
    role: "Stealth Loop",
    color: "int",
    supports: [
      { name: "Cooldown Recovery I", color: "blue" },
      { name: "Conceal", color: "blue" },
      { name: "Second Wind", color: "green" }
    ],
    descTh: "กดล่องหนข้างๆ ฝูงมอน (คูลดาวน์รีเซ็ตทันทีเมื่อฆ่ามอน) เพื่อวนฟันคมมีดราตรีต่อเนื่อง",
    descEn: "Enter Stealth near packs (resets on kill) to chain Blade of Night ambushes."
  },
  {
    icon: "🌀",
    nameTh: "รำมีดพุ่ง",
    nameEn: "Whirling Blades",
    role: "Blind + Impale",
    color: "dex",
    supports: [
      { name: "Rapid Attacks I", color: "green" },
      { name: "Surprise Attack (Blind)", color: "green" },
      { name: "Impale", color: "green" }
    ],
    descTh: "ปามีดเป็นพัดแปะตาบอด (Blind ➜ กระตุ้น Stolen Sight) และสะสม Impale จากระยะปลอดภัย",
    descEn: "Fan of knives applying Blind (triggers Stolen Sight) and stacking Impale safely."
  },
  {
    icon: "💀",
    nameTh: "กระชากเงา",
    nameEn: "Shadow Extraction",
    role: "Boss Finisher",
    color: "int",
    supports: [
      { name: "Execute I", color: "red" },
      { name: "Concentrated Area", color: "blue" }
    ],
    descTh: "ท่ากดระเบิดปิดฉากบอส ดึงดาเมจ Impale/Darkness มาระเบิดเป็นก้อนใหญ่",
    descEn: "Boss finisher detonating stacked Impale & Darkness for massive burst."
  },
  {
    icon: "🐍",
    nameTh: "ฟาดอสรพิษ",
    nameEn: "Viper Strike",
    role: "Boss Spam / Gap Closer",
    color: "dex",
    supports: [
      { name: "Deadly Poison I", color: "green" },
      { name: "Execute I", color: "red" }
    ],
    descTh: "สแปมตีบอสเดี่ยวไวมาก + พุ่งเกาะติดบอสอัตโนมัติ (พิษสเกลจาก Physical ของมีดคู่เราด้วย!)",
    descEn: "Fast single-target boss spam with built-in dash (scales directly off dagger Physical DPS)."
  },
  {
    icon: "🛡️",
    nameTh: "แพะรับบาป",
    nameEn: "Scapegoat",
    role: "Shade Tank (Perfect Crime)",
    color: "spirit",
    supports: [
      { name: "Prolonged Duration", color: "red" },
      { name: "Second Wind", color: "green" },
      { name: "Meat Shield", color: "blue" },
      { name: "Volatile Shades", color: "blue" }
    ],
    descTh: "เรียกร่างเงาช่วยดึงมอน + รับดาเมจแทนเรา 20% (คอมโบกับ Perfect Crime)",
    descEn: "Summons Shade decoy that absorbs 20% of Hit damage via Perfect Crime."
  }
];

const gemColorMap = {
  red: "border-rose-500/60 bg-rose-950/50 text-rose-200",
  green: "border-emerald-500/60 bg-emerald-950/50 text-emerald-200",
  blue: "border-sky-500/60 bg-sky-950/50 text-sky-200"
};

export default function RichSkillSection({ lang }: { lang: Lang }) {
  return (
    <div className="space-y-5">
      {/* Visual Combo Rotation Strip */}
      <div className="sys-panel rounded-2xl p-5">
        <h3 className="font-rpg mb-3 text-base font-bold text-cyan-300">
          ⚡ {lang === "th" ? "คอมโบกดสกิลสไตล์ซงจินอู (ดูภาพเข้าใจทันที)" : "Visual Combat Rotation"}
        </h3>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { icon: "🛡️", label: lang === "th" ? "1. แพะรับบาป" : "1. Scapegoat", sub: "Taunt + 20% DR" },
            { icon: "🌀", label: lang === "th" ? "2. รำมีดพุ่ง" : "2. Whirling Blades", sub: "Blind + Impale" },
            { icon: "👤", label: lang === "th" ? "3. อำพรางกาย" : "3. Shroud", sub: "Stealth" },
            { icon: "🌙", label: lang === "th" ? "4. คมมีดราตรี" : "4. Blade of Night", sub: "Ambush Burst" },
            { icon: "💀", label: lang === "th" ? "5. กระชากเงา / ฟาดอสรพิษ" : "5. Extraction / Viper", sub: "Boss Finisher" }
          ].map((step, idx, arr) => (
            <React.Fragment key={idx}>
              <div className="flex items-center gap-2 rounded-xl border border-purple-500/40 bg-[#080b18] px-3 py-2">
                <span className="text-xl">{step.icon}</span>
                <div>
                  <div className="font-bold text-white">{step.label}</div>
                  <div className="text-[10px] text-cyan-300">{step.sub}</div>
                </div>
              </div>
              {idx < arr.length - 1 && <span className="font-black text-purple-400">➜</span>}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Visual Linked Gem Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {JINWOO_SKILLS.map((sk, idx) => (
          <div
            key={idx}
            className="sys-panel rounded-2xl p-4 transition hover:border-cyan-400/60"
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-2xl shadow-inner ${
                  sk.color === "dex"
                    ? "border-emerald-400/60 bg-emerald-950/60"
                    : sk.color === "int"
                    ? "border-sky-400/60 bg-sky-950/60"
                    : "border-purple-400/60 bg-purple-950/60"
                }`}
              >
                {sk.icon}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <div className="font-bold text-white">
                    {lang === "th" ? `${sk.nameTh} (${sk.nameEn})` : sk.nameEn}
                  </div>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    {sk.role}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {lang === "th" ? sk.descTh : sk.descEn}
                </p>

                {/* Linked Support Gem Pills */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {sk.supports.map((sup, sIdx) => (
                    <span
                      key={sIdx}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${gemColorMap[sup.color]}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {sup.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
