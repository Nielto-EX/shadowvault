"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Lang } from "@/lib/i18n";

interface AscNodeMap {
  [id: string]: [number, number, string, string, string[], number[] | null, number[] | null];
}

interface TreeData {
  frames: Record<string, number[] | null>;
  ascendancies?: Record<string, { nodes: AscNodeMap; edges: [string, string][] }>;
}

const ASC_TARGETS: Record<"infiltrator" | "assassin", string[]> = {
  // Exact 2 -> 4 -> 6 -> 8 pt valid prerequisites from GGG data.json!
  infiltrator: ["27091", "1226", "58418", "15622"],
  assassin: ["12799", "29307", "11312", "22050"]
};

const ASC_STEPS = {
  infiltrator: {
    th: [
      "Trial 1 (2 แต้ม): Stolen Sight — ทางผ่านบังคับสู่ Perfect Crime + ลดโอกาสติดคริของศัตรูที่ติด Blind 30%",
      "Trial 2 (4 แต้ม): Perfect Crime (ต่อจาก Stolen Sight) — ดึงดาเมจ 20% ไปลงที่ร่างเงา (แพะรับบาป / Shade) ที่ใกล้ที่สุดก่อนเข้าตัวเรา",
      "Trial 3 (6 แต้ม): Expert Planning — เพิ่ม +1 Cooldown Use ให้สกิลที่มีคูลดาวน์ (กด Shroud / แพะรับบาป ได้ต่อเนื่อง)",
      "Trial 4 (8 แต้ม): Target: Cadigan's Forge — ปลดล็อกพลัง Runeforging เสริมพลังรูน Iron Rune บนมีดคู่และเกราะช่วง Endgame"
    ],
    en: [
      "Trial 1 (2 pts): Stolen Sight — Prerequisite for Perfect Crime + Blinded enemies have 30% reduced Crit Chance",
      "Trial 2 (4 pts): Perfect Crime (via Stolen Sight) — 20% of Hit damage is taken from your nearest Shade's Life before you",
      "Trial 3 (6 pts): Expert Planning — Non-Instant Skills with Cooldowns gain +1 Cooldown Use (Shroud / Scapegoat loop)",
      "Trial 4 (8 pts): Target: Cadigan's Forge — Unlocks Runeforging to supercharge Iron Runes on your Dual Daggers"
    ]
  },
  assassin: {
    th: [
      "Trial 1 (2 แต้ม): Reaper's Touch — ทางผ่านบังคับสู่ Soul Collector + เก็บสแต็ก Reaper's Touch เมื่อฆ่ามอน Rare/Unique",
      "Trial 2 (4 แต้ม): Soul Collector (ต่อจาก Reaper's Touch) — เก็บสแต็ก Killstreak ทุกครั้งที่ฆ่ามอน ยิ่งฆ่ายิ่งไว",
      "Trial 3 (6 แต้ม): Into the Shadows — ปลดล็อกสกิล Into The Shadows เข้าสู่เงามืดสไตล์ซงจินอู",
      "Trial 4 (8 แต้ม): Lethal Venom — ทำให้พิษ (Poison) ทำดาเมจเร็วขึ้น 30% ปิดบอสไวสุดๆ"
    ],
    en: [
      "Trial 1 (2 pts): Reaper's Touch — Prerequisite for Soul Collector + Gain Reaper's Touch on Rare/Unique kills",
      "Trial 2 (4 pts): Soul Collector (via Reaper's Touch) — Gain Killstreak per Power of slain enemies for insane clear speed",
      "Trial 3 (6 pts): Into the Shadows — Grants Into The Shadows skill for Sung Jin-Woo stealth ambushes",
      "Trial 4 (8 pts): Lethal Venom — Poisons you inflict deal Damage 30% faster"
    ]
  }
};

function cleanStat(s: string) {
  return s.replace(/\[([^|\]]+)\|([^\]]+)\]/g, "$2").replace(/\[([^\]]+)\]/g, "$1");
}

function computeAllocated(nodes: AscNodeMap, edges: [string, string][], targets: string[]) {
  let startId: string | null = null;
  const adj: Record<string, string[]> = {};
  for (const id in nodes) {
    adj[id] = [];
    if (nodes[id][2] === "start") startId = id;
  }
  edges.forEach(([a, b]) => {
    if (adj[a] && adj[b]) {
      adj[a].push(b);
      adj[b].push(a);
    }
  });
  const alloc = new Set<string>(startId ? [startId] : []);
  targets.forEach((t) => {
    if (!nodes[t] || alloc.has(t)) return;
    const q = Array.from(alloc);
    const parent: Record<string, string | null> = {};
    q.forEach((x) => (parent[x] = null));
    while (q.length) {
      const cur = q.shift()!;
      if (cur === t) {
        let c: string | null = cur;
        while (c !== null) {
          alloc.add(c);
          c = parent[c];
        }
        return;
      }
      for (const nb of adj[cur] || []) {
        if (!(nb in parent)) {
          parent[nb] = cur;
          q.push(nb);
        }
      }
    }
  });
  return alloc;
}

export default function AscendancyTreeCanvas({ lang }: { lang: Lang }) {
  const [ascType, setAscType] = useState<"infiltrator" | "assassin">("infiltrator");
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const treeRef = useRef<TreeData | null>(null);
  const viewRef = useRef({ scale: 0.1, cx: 0, cy: 0, w: 0, h: 0 });
  const imgsRef = useRef<{ on: HTMLImageElement | null; off: HTMLImageElement | null; frames: HTMLImageElement | null; loaded: boolean }>({
    on: null,
    off: null,
    frames: null,
    loaded: false
  });
  const [tooltip, setTooltip] = useState<{ x: number; y: number; name: string; stats: string[] } | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const data = treeRef.current;
    if (!canvas || !data?.ascendancies?.[ascType]) return;
    const asc = data.ascendancies[ascType];
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.parentElement?.getBoundingClientRect();
    if (!rect) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    const targets = ASC_TARGETS[ascType];
    const allocSet = computeAllocated(asc.nodes, asc.edges, targets);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const id in asc.nodes) {
      const n = asc.nodes[id];
      if (n[0] < minX) minX = n[0];
      if (n[0] > maxX) maxX = n[0];
      if (n[1] < minY) minY = n[1];
      if (n[1] > maxY) maxY = n[1];
    }
    const pad = 520;
    const scale = Math.min(w / Math.max(900, maxX - minX + pad * 2), h / Math.max(900, maxY - minY + pad * 2));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    viewRef.current = { scale, cx, cy, w, h };

    const toS = (wx: number, wy: number) => ({ x: w / 2 + (wx - cx) * scale, y: h / 2 + (wy - cy) * scale });

    // Dimmed edges
    ctx.beginPath();
    ctx.strokeStyle = "rgba(71, 85, 105, 0.35)";
    ctx.lineWidth = 2;
    asc.edges.forEach(([aId, bId]) => {
      if (allocSet.has(aId) && allocSet.has(bId)) return;
      const a = asc.nodes[aId], b = asc.nodes[bId];
      if (!a || !b) return;
      const p1 = toS(a[0], a[1]), p2 = toS(b[0], b[1]);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    });
    ctx.stroke();

    // Gold active path
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = "#f5c563";
    ctx.lineWidth = 3.8;
    ctx.shadowColor = "rgba(245, 158, 11, 0.8)";
    ctx.shadowBlur = 10;
    asc.edges.forEach(([aId, bId]) => {
      if (!(allocSet.has(aId) && allocSet.has(bId))) return;
      const a = asc.nodes[aId], b = asc.nodes[bId];
      const p1 = toS(a[0], a[1]), p2 = toS(b[0], b[1]);
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
    });
    ctx.stroke();
    ctx.restore();

    const imgs = imgsRef.current;
    for (const id in asc.nodes) {
      const n = asc.nodes[id];
      const p = toS(n[0], n[1]);
      const type = n[2];
      const active = allocSet.has(id);
      const r = type === "start" ? 19 : type === "notable" ? 16 : 10;

      ctx.save();
      if (!active) ctx.globalAlpha = 0.35;
      const icRect = active ? n[5] : n[6] || n[5];
      const icImg = active ? imgs.on : imgs.off || imgs.on;
      if (imgs.loaded && icImg && icRect) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.85, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(icImg, icRect[0], icRect[1], icRect[2], icRect[3], p.x - r * 0.85, p.y - r * 0.85, r * 1.7, r * 1.7);
        ctx.restore();
      }
      const fKey = type === "notable" ? (active ? "asc_notable_on" : "asc_notable_off") : active ? "asc_small_on" : "asc_small_off";
      const fRect = data.frames[fKey];
      if (imgs.loaded && imgs.frames && fRect) {
        const fw = r * 2.4;
        const fh = fw * (fRect[3] / fRect[2]);
        ctx.drawImage(imgs.frames, fRect[0], fRect[1], fRect[2], fRect[3], p.x - fw / 2, p.y - fh / 2, fw, fh);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = active ? "#78350f" : "#1e1b2e";
        ctx.strokeStyle = active ? "#f5d38c" : "#475569";
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      const tIdx = targets.indexOf(id);
      if (tIdx !== -1) {
        const bx = p.x + r * 0.9, by = p.y - r * 0.9;
        ctx.beginPath();
        ctx.arc(bx, by, 10, 0, Math.PI * 2);
        ctx.fillStyle = "#a855f7";
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
        ctx.font = "700 10px sans-serif";
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(tIdx + 1), bx, by);
        ctx.textBaseline = "alphabetic";
      }

      if (active && (type === "notable" || type === "start")) {
        ctx.font = "700 10.5px sans-serif";
        ctx.fillStyle = tIdx !== -1 ? "#fde68a" : "#38bdf8";
        ctx.textAlign = "center";
        ctx.fillText(n[3], p.x, p.y + r + 15);
      }
    }
  }, [ascType]);

  useEffect(() => {
    fetch("/poe2/tree_data.json")
      .then((r) => r.json())
      .then((d: TreeData) => {
        treeRef.current = d;
        draw();
      });

    const on = new Image();
    const off = new Image();
    const frames = new Image();
    let cnt = 0;
    const done = () => {
      cnt++;
      if (cnt >= 3) {
        imgsRef.current.loaded = true;
        draw();
      }
    };
    on.onload = done;
    off.onload = done;
    frames.onload = done;
    on.src = "/poe2/assets/skills.webp";
    off.src = "/poe2/assets/skills-disabled.webp";
    frames.src = "/poe2/assets/frame.webp";
    imgsRef.current = { on, off, frames, loaded: false };
  }, [draw]);

  useEffect(() => {
    draw();
  }, [draw, ascType]);

  return (
    <div className="sys-panel rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-rpg text-lg font-bold text-purple-300">
            👑 {lang === "th" ? "คลาสเสริม (Ascendancy) & ลำดับการอัพ 1–4" : "Ascendancy Tree & Trial 1–4 Order"}
          </h3>
          <p className="text-xs text-slate-400">
            {lang === "th"
              ? "เส้นสีทองคือทางที่แนะนำ • เลข 1–4 คือลำดับการอัพแต่ละ Trial (ชี้ที่โหนดเพื่อดูค่าพลังจริง)"
              : "Gold path = recommended 8 pts • Badges 1–4 = Trial order (hover nodes for official stats)"}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setAscType("infiltrator")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              ascType === "infiltrator"
                ? "border border-purple-400 bg-purple-600/30 text-white"
                : "border border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            🌑 Infiltrator (จอมแทรกซึม)
          </button>
          <button
            type="button"
            onClick={() => setAscType("assassin")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
              ascType === "assassin"
                ? "border border-cyan-400 bg-cyan-600/30 text-white"
                : "border border-slate-700 bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            🗡️ Assassin (มือสังหาร)
          </button>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="relative h-[340px] overflow-hidden rounded-xl border border-purple-500/35 bg-[#05070e]">
          <canvas
            ref={canvasRef}
            className="h-full w-full"
            onMouseMove={(e) => {
              const asc = treeRef.current?.ascendancies?.[ascType];
              if (!asc || !canvasRef.current) return;
              const rect = canvasRef.current.getBoundingClientRect();
              const sx = e.clientX - rect.left;
              const sy = e.clientY - rect.top;
              const v = viewRef.current;
              const wx = (sx - v.w / 2) / v.scale + v.cx;
              const wy = (sy - v.h / 2) / v.scale + v.cy;
              let hit: string | null = null;
              let best = 260;
              for (const id in asc.nodes) {
                const d = Math.hypot(asc.nodes[id][0] - wx, asc.nodes[id][1] - wy);
                if (d < best) {
                  best = d;
                  hit = id;
                }
              }
              if (hit) {
                const n = asc.nodes[hit];
                setTooltip({
                  x: Math.min(rect.width - 260, sx + 12),
                  y: Math.min(rect.height - 120, sy + 12),
                  name: n[3],
                  stats: n[4].map(cleanStat)
                });
              } else {
                setTooltip(null);
              }
            }}
            onMouseLeave={() => setTooltip(null)}
          />
          {tooltip && (
            <div
              style={{ left: tooltip.x, top: tooltip.y }}
              className="pointer-events-none absolute z-20 max-w-[250px] rounded-lg border border-purple-400 bg-[#0a0c16]/95 p-2.5 shadow-2xl"
            >
              <div className="text-xs font-bold text-amber-300">{tooltip.name}</div>
              {tooltip.stats.map((st, i) => (
                <div key={i} className="mt-1 text-[11px] text-purple-200">
                  • {st}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Step-by-step Trial 1-4 Checklist */}
        <div className="space-y-2.5">
          {ASC_STEPS[ascType][lang].map((stepText, idx) => {
            const key = `${ascType}-${idx}`;
            const isDone = Boolean(checked[key]);
            return (
              <div
                key={key}
                onClick={() => setChecked({ ...checked, [key]: !isDone })}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm transition ${
                  isDone
                    ? "border-emerald-500/40 bg-emerald-950/20 text-slate-400 line-through"
                    : "border-slate-800 bg-slate-950/75 text-slate-200 hover:border-purple-400/60"
                }`}
              >
                <span className="font-tech flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">
                  {idx + 1}
                </span>
                <span>{stepText}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
