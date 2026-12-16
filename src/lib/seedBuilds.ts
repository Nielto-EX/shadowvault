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
    ascendancy: "Infiltrator / Assassin",
    patch: "1.0",
    featured: true,
    upvotes: 128,
    summary_en:
      "Sung Jin-Woo (Solo Leveling) Shadow Monarch dual-dagger build for PoE 2 v1.0. Chain Shroud stealth into Blade of Night ambush bursts, summon Shades to mirror your strikes, stack Impale with Ethereal Knives without breaking stealth, and survive with Embrace the Night (Nightguard) or Ghost Dance + Wind Dancer.",
    summary_th:
      "บิลด์ซงจินอู (Solo Leveling) สายมีดคู่ล่องหน + กองทัพร่างเงาสำหรับ PoE 2 v1.0 วนคอมโบ Shroud ➜ Blade of Night ฟันระเบิด Ambush, ยิงมีดเวทมนตร์ (Ethereal Knives) จากพรางตัวไม่หลุด Stealth เพื่อแปะเงาทิ่มแทง (Impale) และเอาตัวรอดด้วยคีย์สโตน Embrace the Night (Nightguard) หรือสกิลวิญญาณ เต้นรำภูตผี + ลมร่ายรำ",
    skills: [
      "Blade of Night (Find Weakness + Brutality + Concentrated Effect + Close Combat + Unsteady Tempo)",
      "Shroud (Second Wind + Prolonged Duration)",
      "Whirling Blades (Impale + Blind + Rapid Attacks)",
      "Ethereal Knives / มีดเวทมนตร์ (Impale + Scattershot + Execute)",
      "Viper Strike (Deadly Poison + Acute Affliction + Execute)",
      "Spirit: Ghost Dance / เต้นรำภูตผี (30 Spirit) + Wind Dancer / ลมร่ายรำ (30 Spirit) + Herald of Plague / เฮรัลด์แห่งโรคระบาด (30 Spirit) — *Skip if using Embrace the Night (0 Spirit)*"
    ],
    gear_notes_en:
      "Weapons: Dual High-Crit Kris Knives / Skinning Knives with Greater Iron Runes. Armour: Evasion/Energy Shield hybrid (Hooded Mask, Marabout Garb, Buckled Wraps). Endgame: Cap 75% Ele Res + 40-75% Chaos Res, +3 Melee/Dagger Skills Amulet, and Time-Lost Jewels.",
    gear_notes_th:
      "อาวุธ: มีดคู่ Kris Knife / Skinning Knife เบสคริสูง + Greater Iron Runes | เกราะ: สายผสม Evasion/Energy Shield (Hooded Mask, Marabout Garb, Buckled Wraps) | Endgame: ดันกันธาตุ 75% + Chaos Res 40-75%, สร้อย +3 เลเวลสกิลมีด และ Time-Lost Jewels",
    tree_nodes: [] // Auto-populated from official GGG Endgame 89-point path in tree_data.json
  }
];
