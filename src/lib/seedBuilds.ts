export interface BuildRecord {
  id: string;
  slug: string;
  title: string;
  author: string;
  game_class: string;
  ascendancy: string;
  patch: string;
  summary_en: string;
  summary_th: string;
  skills: string[];
  gear_notes_en: string;
  gear_notes_th: string;
  tree_nodes: string[];
  upvotes: number;
  featured?: boolean;
  created_at?: string;
}

export const SEED_BUILDS: BuildRecord[] = [
  {
    id: "jin-woo-cringly",
    slug: "jin-woo-cringly",
    title: "Jin-Woo Cringly",
    author: "Nielto-EX",
    game_class: "Shadow",
    ascendancy: "Infiltrator (Pure Phys / Shade)",
    patch: "1.0",
    featured: true,
    upvotes: 128,
    summary_en:
      "Sung Jin-Woo (Solo Leveling) Pure Physical Crit & Shade Monarch dual-dagger build for PoE 2 v1.0. Chain Shroud stealth into Blade of Night ambush bursts, deploy Scapegoat shades to absorb 20% damage (Perfect Crime), apply Blind + Impale with Whirling Blades, detonate bosses with Shadow Extraction, and tank hits with Embrace the Night (Nightguard).",
    summary_th:
      "บิลด์ซงจินอู (Solo Leveling) สาย Pure Physical Crit + ร่างเงา (ตัดพิษและกับดักทิ้ง 100%) สำหรับ PoE 2 v1.0 วางแพะรับบาป (Scapegoat) รับดาเมจ 20% คู่กับ Perfect Crime, ปารำมีดพุ่ง (Whirling Blades) แปะตาบอด+ทิ่มแทง, วนอำพรางกาย (Shroud) ➜ คมมีดราตรี (Blade of Night) และปิดบอสด้วยกระชากเงา (Shadow Extraction) พร้อมเกราะ Nightguard จาก Embrace the Night",
    skills: [
      "คมมีดราตรี / Blade of Night (Brutality II + Find Weakness + Close Combat I + Heft/Unsteady Tempo)",
      "อำพรางกาย / Shroud (Cooldown Recovery I + Conceal + Second Wind)",
      "รำมีดพุ่ง / Whirling Blades (Rapid Attacks I + Surprise Attack [Blind] + Impale)",
      "กระชากเงา / Shadow Extraction (Execute I + Concentrated Area)",
      "แพะรับบาป / Scapegoat (Prolonged Duration + Second Wind + Meat Shield + Volatile Shades)",
      "เงาจู่โจม / Shadow Assault (Close Combat / Rage — optional mobility)"
    ],
    gear_notes_en:
      "Weapons: Dual Pure Physical Daggers (Bloodletting / Obsidian Dagger with +Melee Skills & Iron Runes). Recommended Uniques: Viper's Pledge (Lv 39), Dreadfist Gloves (Lv 27), Wings of Caelyn Helmet (Rage), and Belmund's Bane (Lv 61 — 5x Impale on hit!). Armour: EV/ES Hybrid with 75% Ele Res + 40-75% Chaos Res.",
    gear_notes_th:
      "อาวุธ: มีดคู่ Pure Physical (Bloodletting / Obsidian Dagger เน้น +Melee Skills & Iron Runes) | Unique แนะนำ: หมวก Wings of Caelyn (เก็บ Rage), มีด Viper's Pledge (Lv 39), ถุงมือ Dreadfist (Lv 27), และมีด Endgame Belmund's Bane (Lv 61 — ฟันทีเดียว Impale 5 สแต็ก!) | เกราะ: EV/ES Hybrid ดันกันธาตุ 75% + Chaos Res 40-75%",
    tree_nodes: [] // Auto-populated from official GGG Endgame 89-point path in tree_data.json
  }
];
