"use client";

import React, { useState } from "react";
import { Lang } from "@/lib/i18n";

interface GearItem {
  slot: string;
  slotLabel: string;
  name: string;
  base: string;
  rarity: "unique" | "rare";
  icon: string;
  rune?: string;
  implicit?: string[];
  mods: string[];
  noteTh: string;
  noteEn: string;
}

const GEAR_SETS: Record<"mid" | "endgame", Record<string, GearItem>> = {
  mid: {
    weapon1: {
      slot: "weapon1",
      slotLabel: "Main Hand",
      name: "Viper's Pledge",
      base: "Bloodletting Dagger (Lv 39)",
      rarity: "unique",
      icon: "🗡️",
      rune: "Iron Rune (+20% Physical Damage)",
      implicit: ["Ambushing Hits inflict Corrupted Blood (21–37% of Damage)"],
      mods: [
        "(120–140)% increased Physical Damage",
        "+(3–6)% to Critical Hit Chance",
        "50% chance to inflict Bleeding on Hit",
        "Dagger Projectiles Chain from Bleeding targets"
      ],
      noteTh: "หรือใช้ Bloodletting Dagger Rare ที่มี +2 Melee Skills + Phys DPS 130+",
      noteEn: "Or a Rare Bloodletting Dagger with +2 Melee Skills & 130+ Phys DPS"
    },
    weapon2: {
      slot: "weapon2",
      slotLabel: "Off Hand",
      name: "Gloom Hunger",
      base: "Obsidian Dagger (Lv 33+)",
      rarity: "rare",
      icon: "⚔️",
      rune: "Iron Rune (+20% Physical Damage)",
      implicit: ["Ambushing Hits inflict Bleeding"],
      mods: [
        "100%+ increased Physical Damage",
        "Adds Physical Damage to Attacks",
        "+18–25% Critical Hit Chance",
        "Gain Life & Mana per Enemy Killed"
      ],
      noteTh: "เน้น Physical ล้วน + Base Crit สูง เพื่อให้คู่กับ Brutality II",
      noteEn: "Focus on pure Physical + high Base Crit to pair with Brutality II"
    },
    helmet: {
      slot: "helmet",
      slotLabel: "Helmet",
      name: "Wings of Caelyn",
      base: "Rusted Greathelm",
      rarity: "unique",
      icon: "🪖",
      rune: "Lesser Body Rune (+30 Life)",
      mods: [
        "+26 to Dexterity",
        "Gain 1 Rage on Melee Hit (+30% More Attack Dmg at 30 Rage)",
        "Every Rage grants 1% increased Stun Threshold"
      ],
      noteTh: "หมวกเก็บเวลเทพสุดของสายมีด เก็บ Rage ฟรี +30% More Damage!",
      noteEn: "Best leveling melee helmet — free 30 Rage (+30% More Attack Damage)!"
    },
    body: {
      slot: "body",
      slotLabel: "Body Armour",
      name: "Shadowscale Coat",
      base: "EV / ES Hybrid Coat (Lv 36+)",
      rarity: "rare",
      icon: "🥋",
      rune: "Desert Rune (+12% Fire Res) + Glacial Rune (+12% Cold Res)",
      mods: [
        "500+ Evasion Rating / 150+ Energy Shield",
        "+60–90 to Maximum Life",
        "+20–35% Fire / Cold / Lightning Resistance",
        "Gain Deflection Rating from Evasion"
      ],
      noteTh: "เน้นอุดรูกันธาตุไม่ให้ติดลบ + เลือดเยอะๆ สำหรับผ่าน Trial 2–3",
      noteEn: "Fix negative resistances + high Life for Trial 2 & 3"
    },
    amulet: {
      slot: "amulet",
      slotLabel: "Amulet",
      name: "Revered Resin",
      base: "Amber Amulet",
      rarity: "unique",
      icon: "📿",
      implicit: ["+13 to Strength"],
      mods: [
        "+55 to Maximum Life",
        "23% increased Flask Life Recovery Rate",
        "Life Flasks gain 0.33 charges per Second"
      ],
      noteTh: "ช่วยรีชาร์จขวดเลือดตอนสู้บอสยาวๆ หรือเปลี่ยนเป็นสร้อย +1/+2 Melee Skills",
      noteEn: "Sustains Life Flasks on long bosses; swap to +1/+2 Melee Skills later"
    },
    ring1: {
      slot: "ring1",
      slotLabel: "Left Ring",
      name: "Ruby Ring of Shadows",
      base: "Ruby Ring",
      rarity: "rare",
      icon: "💍",
      implicit: ["+20–30% to Fire Resistance"],
      mods: [
        "+60 to Maximum Life",
        "Adds Physical Damage to Attacks",
        "+20% to Lightning or Cold Resistance",
        "Increased Mana Regeneration Rate"
      ],
      noteTh: "ช่วยดันกันไฟให้พ้นติดลบ โดยเฉพาะตอนสู้ Mektul & Trial of Chaos",
      noteEn: "Caps Fire Res for Act 3 bosses (Mektul) & Trial of Chaos"
    },
    ring2: {
      slot: "ring2",
      slotLabel: "Right Ring",
      name: "Topaz / Sapphire Ring",
      base: "Topaz Ring",
      rarity: "rare",
      icon: "💍",
      implicit: ["+20–30% to Lightning Resistance"],
      mods: [
        "Adds Physical Damage to Attacks",
        "+50 to Maximum Life",
        "+20% to Cold Resistance",
        "+Evasion Rating"
      ],
      noteTh: "เน้น Flat Physical Damage + กันน้ำแข็ง/สายฟ้า",
      noteEn: "Look for Flat Physical Damage + Cold/Lightning Res"
    },
    gloves: {
      slot: "gloves",
      slotLabel: "Gloves",
      name: "Dreadfist",
      base: "Bolstered Mitts (Lv 27)",
      rarity: "unique",
      icon: "🧤",
      mods: [
        "(60–100)% increased Armour",
        "(20–30)% increased Critical Damage Bonus",
        "Critical Hits Impale 1 times"
      ],
      noteTh: "หรือใช้ถุงมือ Rare ที่มี Attack Speed + Flat Phys + Life + Res",
      noteEn: "Or Rare Gloves with Attack Speed + Flat Phys + Life + Res"
    },
    belt: {
      slot: "belt",
      slotLabel: "Belt",
      name: "Viper Strap",
      base: "Wide / Utility Belt",
      rarity: "rare",
      icon: "🎗️",
      implicit: ["1–2 Charm Slots"],
      mods: [
        "+60 to Maximum Life",
        "+20–30% Elemental Resistances",
        "Increased Flask Charges Gained"
      ],
      noteTh: "เน้นเลือด + กันธาตุ + ช่องใส่ Charm กันพิษ/แช่แข็ง",
      noteEn: "Prioritize Life + Resistances + Freeze/Poison Charm slots"
    },
    boots: {
      slot: "boots",
      slotLabel: "Boots",
      name: "Phantom Treads",
      base: "EV / ES Boots",
      rarity: "rare",
      icon: "🥾",
      mods: [
        "20–25% increased Movement Speed",
        "+50 to Maximum Life",
        "+20% Cold / Lightning Resistance",
        "+Evasion Rating"
      ],
      noteTh: "Movement Speed สำคัญมากสำหรับหลบท่าบอสบนจอย PS5",
      noteEn: "Movement Speed is mandatory for dodging boss slams"
    }
  },
  endgame: {
    weapon1: {
      slot: "weapon1",
      slotLabel: "Main Hand (BiS)",
      name: "Belmund's Bane",
      base: "Winged Dagger (Lv 61)",
      rarity: "unique",
      icon: "🗡️",
      rune: "2x Greater Iron Rune (+40% Phys)",
      implicit: ["Grants Skill: Level 14 Batwing Brume"],
      mods: [
        "(200–300)% increased Physical Damage",
        "+(5–7.5)% to Critical Hit Chance",
        "Hits with this Weapon Impale 5 times",
        "Projectile Attacks Chain an additional time"
      ],
      noteTh: "มีด Endgame ในฝัน! ฟันทีเดียวแปะ Impale 5 สแต็ก แล้วกดกระชากเงาระเบิดบอสหาย",
      noteEn: "Endgame BiS! 5x Impale per hit + huge Base Crit for Shadow Extraction bursts"
    },
    weapon2: {
      slot: "weapon2",
      slotLabel: "Off Hand (BiS)",
      name: "Monarch's Fang",
      base: "Top-Tier Kris / Winged Dagger",
      rarity: "rare",
      icon: "⚔️",
      rune: "2x Greater Iron Rune",
      mods: [
        "450–600+ Physical DPS",
        "+3 to Level of all Melee Skills",
        "+20% Attack Speed & High Local Crit",
        "+35% Critical Damage Bonus"
      ],
      noteTh: "มีด Rare ระดับสูงเพื่อดึง +3 Melee Skills และดัน DPS ทะลุเพดาน",
      noteEn: "High-tier Rare Dagger for +3 Melee Skills & massive Crit Multi"
    },
    helmet: {
      slot: "helmet",
      slotLabel: "Helmet (BiS)",
      name: "Eclipse Hood",
      base: "Top EV/ES Hooded Mask",
      rarity: "rare",
      icon: "🪖",
      rune: "Soul Core of Azcapa / Defense",
      mods: [
        "350+ Energy Shield (คอมโบโหนด Subterfuge Mask!)",
        "+90 to Maximum Life",
        "+30% Chaos Resistance",
        "Increased Critical Hit Chance / Cooldown Recovery"
      ],
      noteTh: "เปลี่ยนมาใส่หมวก ES สูงๆ เพื่อคูณกับโหนด Subterfuge Mask (+1 EV ต่อ 1 ES บนหมวก)",
      noteEn: "High-ES Helmet scales Evasion via Subterfuge Mask notable"
    },
    body: {
      slot: "body",
      slotLabel: "Body Armour (BiS)",
      name: "Monarch's Shroud",
      base: "Top EV/ES Hybrid Garb",
      rarity: "rare",
      icon: "🥋",
      rune: "2x Greater Iron / Resistance Soul Core",
      mods: [
        "1,500+ Evasion / 550+ Energy Shield",
        "+120 to Maximum Life",
        "+35% Chaos Resistance + Elemental Res",
        "Deflection Rating from Evasion"
      ],
      noteTh: "เกราะ Hybrid ตัวท็อป ผสานกับ Nightguard (Embrace the Night) ถึกสุดๆ",
      noteEn: "Top EV/ES Hybrid armour paired with Embrace the Night (Nightguard)"
    },
    amulet: {
      slot: "amulet",
      slotLabel: "Amulet (BiS)",
      name: "Shadow Sovereign Talisman",
      base: "Stellar / Jade Amulet",
      rarity: "rare",
      icon: "📿",
      implicit: ["Anoint: Preemptive Strike / Cruel Fate"],
      mods: [
        "+3 to Level of all Melee Skills",
        "+35% Critical Damage Bonus",
        "+90 to Maximum Life & Attributes",
        "+25% All Elemental Resistances"
      ],
      noteTh: "+3 Melee Skills คือออปที่เพิ่มดาเมจให้ทั้ง Blade of Night & Shadow Extraction มากที่สุด",
      noteEn: "+3 Melee Skills is the biggest single DPS multiplier for Endgame"
    },
    ring1: {
      slot: "ring1",
      slotLabel: "Left Ring (BiS)",
      name: "Breach Ring of Execution",
      base: "Breach Ring",
      rarity: "rare",
      icon: "💍",
      mods: [
        "T1 Adds Physical Damage to Attacks",
        "+80 to Maximum Life",
        "+30% Chaos Resistance",
        "+35% Fire & Cold Resistance"
      ],
      noteTh: "Breach Ring ปั๊ม Quality ได้ถึง 50% ดัน Flat Phys & Res สูงสุด",
      noteEn: "50% Quality Breach Ring for max Flat Physical & Chaos Res"
    },
    ring2: {
      slot: "ring2",
      slotLabel: "Right Ring (BiS)",
      name: "Breach Ring of Shadows",
      base: "Breach Ring",
      rarity: "rare",
      icon: "💍",
      mods: [
        "T1 Adds Physical Damage to Attacks",
        "+15% Attack Speed / Accuracy",
        "+80 to Maximum Life",
        "Cap 75% All Elemental Resistances"
      ],
      noteTh: "เติมกันธาตุให้ตัน 75% ทุกธาตุ + Flat Phys",
      noteEn: "Caps all Elemental Resistances at 75% + Flat Physical"
    },
    gloves: {
      slot: "gloves",
      slotLabel: "Gloves (BiS)",
      name: "Atziri's Acuity / BiS Rare",
      base: "Moulded Mitts / EV-ES Gloves",
      rarity: "unique",
      icon: "🧤",
      mods: [
        "Leech 10% of Physical Attack Damage as Life",
        "Vaal Pact (ดูดเลือดทันที!)",
        "หรือ Rare: T1 Attack Speed + T1 Flat Phys + Crit Multi"
      ],
      noteTh: "Atziri's Acuity ช่วยดูดเลือดทันทีตอนชน Pinnacle Boss หรือใช้ถุงมือ Rare Crit/AS",
      noteEn: "Instant Leech via Vaal Pact for Pinnacle Bosses, or Rare AS/Phys/Crit gloves"
    },
    belt: {
      slot: "belt",
      slotLabel: "Belt (BiS)",
      name: "Ingenuity",
      base: "Utility Belt",
      rarity: "unique",
      icon: "🎗️",
      implicit: ["2–3 Charm Slots"],
      mods: [
        "Instant Life/Mana Flask Recovery synergy",
        "Massive Ring & Charm bonus scaling"
      ],
      noteTh: "เข็มขัด Endgame ยอดนิยมของ PoE 2 หรือใช้ Headhunter สำหรับฟาร์ม Breach/Delirium",
      noteEn: "Premier Endgame belt, or swap to Headhunter for Breach/Delirium mapping"
    },
    boots: {
      slot: "boots",
      slotLabel: "Boots (BiS)",
      name: "Monarch's Stride",
      base: "Top EV/ES Boots",
      rarity: "rare",
      icon: "🥾",
      mods: [
        "35% increased Movement Speed",
        "+100 to Maximum Life",
        "+30% Chaos & Elemental Resistance",
        "High Evasion & Energy Shield"
      ],
      noteTh: "35% Movement Speed ทำให้วิ่งและกลิ้งหลบใน T16+ พริ้วมาก",
      noteEn: "35% MS for ultra-fast T16+ mapping and boss dodging"
    }
  }
};

export default function EquipmentPaperdoll({ lang }: { lang: Lang }) {
  const [tier, setTier] = useState<"mid" | "endgame">("mid");
  const [hovered, setHovered] = useState<GearItem | null>(null);
  const items = GEAR_SETS[tier];

  const renderSlot = (item: GearItem, tall = false) => {
    const isUnique = item.rarity === "unique";
    return (
      <div
        key={item.slot}
        onMouseEnter={() => setHovered(item)}
        onClick={() => setHovered(item)}
        className={`group relative flex cursor-pointer flex-col items-center justify-center rounded-xl border p-2.5 text-center transition duration-150 ${
          tall ? "min-h-[124px]" : "min-h-[82px]"
        } ${
          isUnique
            ? "border-amber-600/70 bg-gradient-to-b from-amber-950/45 to-[#0b0908]/95 hover:border-amber-400 hover:shadow-lg hover:shadow-amber-500/20"
            : "border-yellow-500/45 bg-gradient-to-b from-yellow-950/30 to-[#0a0c14]/95 hover:border-yellow-300 hover:shadow-lg hover:shadow-yellow-500/15"
        } ${hovered?.slot === item.slot ? "ring-2 ring-cyan-400" : ""}`}
      >
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
          {item.slotLabel}
        </div>
        <div className="my-1 text-2xl transition group-hover:scale-110">{item.icon}</div>
        <div
          className={`line-clamp-1 text-xs font-bold ${
            isUnique ? "text-amber-400" : "text-yellow-200"
          }`}
        >
          {item.name}
        </div>
      </div>
    );
  };

  const activeItem = hovered || items.weapon1;

  return (
    <div className="sys-panel rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-rpg text-lg font-bold text-amber-300">
            🛡️ {lang === "th" ? "ช่องอุปกรณ์สวมใส่สไตล์ poe.ninja (ชี้/คลิกเพื่อดู Stat)" : "Equipment Paperdoll (Hover / Click to Inspect Stats)"}
          </h3>
          <p className="text-xs text-slate-400">
            {lang === "th"
              ? "สีส้ม = Unique แนะนำ • สีเหลือง = Rare แนะนำ (เอาเมาส์ชี้แต่ละช่องเพื่อดูออปชันเหมือนในเกม)"
              : "Copper = Recommended Unique • Gold = Rare Priority (Hover any slot for PoE 2 tooltip)"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => { setTier("mid"); setHovered(null); }}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              tier === "mid"
                ? "border border-cyan-400 bg-cyan-500/20 text-white"
                : "border border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            ⚔️ {lang === "th" ? "ช่วงเก็บเวล / Act 3–6" : "Leveling / Mid-Game"}
          </button>
          <button
            type="button"
            onClick={() => { setTier("endgame"); setHovered(null); }}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              tier === "endgame"
                ? "border border-amber-400 bg-amber-500/20 text-amber-200"
                : "border border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            👑 Endgame BiS (Lv 61+)
          </button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
        {/* poe.ninja-style Paperdoll Grid */}
        <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-slate-800/90 bg-[#05070e]/90 p-3.5">
          {/* Column 1: Main Hand, Ring 1, Gloves */}
          <div className="flex flex-col gap-2.5">
            {renderSlot(items.weapon1, true)}
            {renderSlot(items.ring1)}
            {renderSlot(items.gloves)}
          </div>
          {/* Column 2: Helmet, Amulet, Body, Belt */}
          <div className="flex flex-col gap-2.5">
            {renderSlot(items.helmet)}
            {renderSlot(items.amulet)}
            {renderSlot(items.body, true)}
            {renderSlot(items.belt)}
          </div>
          {/* Column 3: Off Hand, Ring 2, Boots */}
          <div className="flex flex-col gap-2.5">
            {renderSlot(items.weapon2, true)}
            {renderSlot(items.ring2)}
            {renderSlot(items.boots)}
          </div>
        </div>

        {/* Authentic PoE 2 In-Game Item Tooltip Panel */}
        <div
          className={`flex flex-col justify-between overflow-hidden rounded-xl border-2 bg-[#07080d] shadow-2xl ${
            activeItem.rarity === "unique" ? "border-amber-600/80" : "border-yellow-500/60"
          }`}
        >
          <div>
            {/* PoE Header */}
            <div
              className={`border-b px-4 py-3 text-center ${
                activeItem.rarity === "unique"
                  ? "border-amber-700/60 bg-gradient-to-b from-amber-950/90 to-amber-950/40"
                  : "border-yellow-700/60 bg-gradient-to-b from-yellow-950/80 to-yellow-950/30"
              }`}
            >
              <div
                className={`font-rpg text-lg font-extrabold ${
                  activeItem.rarity === "unique" ? "text-amber-400" : "text-yellow-200"
                }`}
              >
                {activeItem.name}
              </div>
              <div className="text-xs text-slate-300">{activeItem.base}</div>
            </div>

            {/* Mods Body */}
            <div className="space-y-3 p-4 text-center text-sm">
              {activeItem.rune && (
                <div className="rounded-md border border-amber-500/35 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-300">
                  ◈ Rune: {activeItem.rune}
                </div>
              )}

              {activeItem.implicit && (
                <div className="border-b border-slate-800 pb-2.5 text-xs text-sky-300">
                  {activeItem.implicit.map((imp, i) => (
                    <div key={i}>{imp}</div>
                  ))}
                </div>
              )}

              <div className="space-y-1 text-[13px] font-medium text-[#88a8ff]">
                {activeItem.mods.map((m, i) => (
                  <div key={i}>{m}</div>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-slate-800 bg-slate-950/80 px-4 py-3 text-xs text-emerald-300">
            💡 {lang === "th" ? activeItem.noteTh : activeItem.noteEn}
          </div>
        </div>
      </div>
    </div>
  );
}
