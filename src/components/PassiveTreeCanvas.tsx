"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { dict, Lang } from "@/lib/i18n";

interface TreeData {
  start: string;
  frames: Record<string, number[] | null>;
  nodes: Record<string, [number, number, string, string, string[], number[] | null, number[] | null]>;
  edges: Array<Array<string | number>>;
  phases: Record<string, string[]>;
}

interface Props {
  lang: Lang;
  allocatedNodes: string[];
  editable?: boolean;
  onChangeNodes?: (nodes: string[]) => void;
  defaultPhase?: "act1" | "act3" | "act5" | "maps";
  showPhaseTabs?: boolean;
}

function cleanStat(s: string) {
  return s.replace(/\[([^|\]]+)\|([^\]]+)\]/g, "$2").replace(/\[([^\]]+)\]/g, "$1");
}

function isAttrNode(n: [number, number, string, string, string[], number[] | null, number[] | null]) {
  if (!n || n[2] !== "small") return false;
  const name = (n[3] || "").toLowerCase();
  if (name === "attribute" || name.includes("attribute")) return true;
  return n[4].some((st) => st.toLowerCase().includes("any attribute") || st.toLowerCase().includes("choose an attribute"));
}

function getRecAttr(nid: string) {
  return (parseInt(nid, 10) || 0) % 3 === 0 ? "INT" : "DEX";
}

export default function PassiveTreeCanvas({
  lang,
  allocatedNodes,
  editable = false,
  onChangeNodes,
  defaultPhase = "maps",
  showPhaseTabs = false
}: Props) {
  const t = dict[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const treeRef = useRef<TreeData | null>(null);
  const adjRef = useRef<Record<string, string[]>>({});
  const assetsRef = useRef<{
    skillsOn: HTMLImageElement | null;
    skillsOff: HTMLImageElement | null;
    frames: HTMLImageElement | null;
    bgShadow: HTMLImageElement | null;
    loaded: boolean;
  }>({ skillsOn: null, skillsOff: null, frames: null, bgShadow: null, loaded: false });

  const camRef = useRef({ x: -3400, y: 2100, scale: 0.085 });
  const dragRef = useRef({ active: false, moved: false, sx: 0, sy: 0 });

  const [loaded, setLoaded] = useState(false);
  const [search, setSearch] = useState("");
  const [phase, setPhase] = useState<"act1" | "act3" | "act5" | "maps">(defaultPhase);
  const [activeSet, setActiveSet] = useState<Set<string>>(new Set(allocatedNodes));
  const [tooltip, setTooltip] = useState<{
    x: number;
    y: number;
    id: string;
    type: string;
    name: string;
    stats: string[];
    attrRec?: string;
  } | null>(null);

  useEffect(() => {
    if (allocatedNodes.length > 0) {
      setActiveSet(new Set(allocatedNodes));
    } else if (treeRef.current && treeRef.current.phases[phase]) {
      setActiveSet(new Set(treeRef.current.phases[phase]));
    }
  }, [allocatedNodes, phase]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const tree = treeRef.current;
    if (!canvas || !tree) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.parentElement?.getBoundingClientRect();
    if (!rect) return;
    const dpr = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    const cam = camRef.current;
    ctx.clearRect(0, 0, w, h);

    const toS = (wx: number, wy: number) => ({
      x: w / 2 + (wx + cam.x) * cam.scale,
      y: h / 2 + (wy + cam.y) * cam.scale
    });

    const strokeEdge = (e: Array<string | number>) => {
      const a = tree.nodes[String(e[0])];
      const b = tree.nodes[String(e[1])];
      if (!a || !b) return;
      const p1 = toS(a[0], a[1]);
      const p2 = toS(b[0], b[1]);
      if (e.length >= 5) {
        const pc = toS(Number(e[2]), Number(e[3]));
        const rad = Number(e[4]) * cam.scale;
        const a1 = Math.atan2(p1.y - pc.y, p1.x - pc.x);
        const a2 = Math.atan2(p2.y - pc.y, p2.x - pc.x);
        let diff = a2 - a1;
        while (diff <= -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        ctx.moveTo(p1.x, p1.y);
        ctx.arc(pc.x, pc.y, rad, a1, a2, diff < 0);
      } else {
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
      }
    };

    // Unallocated edges
    ctx.beginPath();
    ctx.strokeStyle = "rgba(71, 85, 105, 0.32)";
    ctx.lineWidth = Math.max(0.9, 14 * cam.scale);
    for (let i = 0; i < tree.edges.length; i++) {
      const e = tree.edges[i];
      if (activeSet.has(String(e[0])) && activeSet.has(String(e[1]))) continue;
      strokeEdge(e);
    }
    ctx.stroke();

    // Allocated gold edges
    ctx.save();
    ctx.beginPath();
    ctx.strokeStyle = "#f5c563";
    ctx.lineWidth = Math.max(2, 34 * cam.scale);
    ctx.shadowColor = "rgba(245, 158, 11, 0.8)";
    ctx.shadowBlur = 8;
    for (let i = 0; i < tree.edges.length; i++) {
      const e = tree.edges[i];
      if (!(activeSet.has(String(e[0])) && activeSet.has(String(e[1])))) continue;
      strokeEdge(e);
    }
    ctx.stroke();
    ctx.restore();

    const assets = assetsRef.current;
    const useSprites = cam.scale > 0.032 && assets.loaded && assets.frames && assets.skillsOn;
    const q = search.trim().toLowerCase();

    if (assets.bgShadow && assets.loaded && tree.nodes["44683"]) {
      const sp = toS(tree.nodes["44683"][0], tree.nodes["44683"][1]);
      const sz = 950 * cam.scale;
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.drawImage(assets.bgShadow, sp.x - sz / 2, sp.y - sz / 2, sz, sz);
      ctx.restore();
    }

    for (const nid in tree.nodes) {
      const n = tree.nodes[nid];
      const p = toS(n[0], n[1]);
      if (p.x < -50 || p.x > w + 50 || p.y < -50 || p.y > h + 50) continue;

      const type = n[2];
      const active = activeSet.has(nid);
      const baseR = type === "start" ? 115 : type === "keystone" ? 105 : type === "notable" ? 74 : type === "jewel" ? 64 : 40;
      const r = Math.max(type === "small" ? 2.4 : 4.5, baseR * cam.scale);

      const matched =
        q.length >= 2 &&
        (n[3].toLowerCase().includes(q) || n[4].some((st) => st.toLowerCase().includes(q)));

      if (matched) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r + 7, 0, Math.PI * 2);
        ctx.strokeStyle = "#f43f5e";
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      if (useSprites && type !== "start" && assets.frames && assets.skillsOn) {
        const icRect = active ? n[5] : n[6] || n[5];
        const icImg = active ? assets.skillsOn : assets.skillsOff || assets.skillsOn;
        if (icRect) {
          const iconR = r * 0.78;
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, iconR, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(icImg, icRect[0], icRect[1], icRect[2], icRect[3], p.x - iconR, p.y - iconR, iconR * 2, iconR * 2);
          ctx.restore();
        }
        const fRect = tree.frames[`${type}_${active ? "on" : "off"}`];
        if (fRect) {
          const fScale = type === "keystone" ? 2.45 : type === "notable" ? 2.35 : 2.15;
          const fw = r * fScale;
          const fh = fw * (fRect[3] / fRect[2]);
          ctx.drawImage(assets.frames, fRect[0], fRect[1], fRect[2], fRect[3], p.x - fw / 2, p.y - fh / 2, fw, fh);
        }
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = type === "start" ? "#1e1b4b" : active ? "#78350f" : "#111625";
        ctx.strokeStyle = type === "start" ? "#38bdf8" : active ? "#f5d38c" : "#334155";
        ctx.lineWidth = active ? 2 : 1;
        ctx.fill();
        ctx.stroke();
      }

      if (active && isAttrNode(n) && cam.scale > 0.048) {
        const rec = getRecAttr(nid);
        ctx.font = `700 ${Math.min(11, Math.max(8, Math.round(95 * cam.scale)))}px sans-serif`;
        ctx.fillStyle = rec === "DEX" ? "#34d399" : "#38bdf8";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(rec, p.x, p.y);
        ctx.textBaseline = "alphabetic";
      }

      if ((active || matched) && type !== "small" && cam.scale > 0.055) {
        ctx.font = `600 ${Math.min(12, Math.max(9, Math.round(105 * cam.scale)))}px sans-serif`;
        ctx.fillStyle = matched ? "#fda4af" : "#fff";
        ctx.textAlign = "center";
        ctx.fillText(type === "start" ? "SHADOW" : n[3], p.x, p.y + r * 1.15 + 12);
      }
    }
  }, [activeSet, search]);

  const focusBuild = useCallback(
    (targetSet?: Set<string>) => {
      const tree = treeRef.current;
      const canvas = canvasRef.current;
      if (!tree || !canvas) return;
      const setToUse = targetSet || activeSet;
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      setToUse.forEach((id) => {
        const n = tree.nodes[id];
        if (!n) return;
        if (n[0] < minX) minX = n[0];
        if (n[0] > maxX) maxX = n[0];
        if (n[1] < minY) minY = n[1];
        if (n[1] > maxY) maxY = n[1];
      });
      if (!isFinite(minX)) return;
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const pad = 1200;
      const spanX = Math.max(2500, maxX - minX + pad * 2);
      const spanY = Math.max(2500, maxY - minY + pad * 2);
      camRef.current = {
        scale: Math.min(rect.width / spanX, rect.height / spanY),
        x: -(minX + maxX) / 2,
        y: -(minY + maxY) / 2
      };
      draw();
    },
    [activeSet, draw]
  );

  // Load official GGG tree_data.json & WebP assets once
  useEffect(() => {
    let cancelled = false;
    fetch("/poe2/tree_data.json")
      .then((r) => r.json())
      .then((data: TreeData) => {
        if (cancelled) return;
        treeRef.current = data;
        const adj: Record<string, string[]> = {};
        for (const id in data.nodes) adj[id] = [];
        data.edges.forEach((e) => {
          const a = String(e[0]), b = String(e[1]);
          if (adj[a] && adj[b]) {
            adj[a].push(b);
            adj[b].push(a);
          }
        });
        adjRef.current = adj;

        const initial = allocatedNodes.length > 0 ? new Set(allocatedNodes) : new Set(data.phases[phase] || [data.start]);
        setActiveSet(initial);
        setLoaded(true);
        setTimeout(() => focusBuild(initial), 50);
      });

    const sOn = new Image();
    const sOff = new Image();
    const fr = new Image();
    const bg = new Image();
    let count = 0;
    const onImg = () => {
      count++;
      if (count >= 3) {
        assetsRef.current.loaded = true;
        draw();
      }
    };
    sOn.onload = onImg;
    sOff.onload = onImg;
    fr.onload = onImg;
    bg.onload = onImg;
    sOn.src = "/poe2/assets/skills.webp";
    sOff.src = "/poe2/assets/skills-disabled.webp";
    fr.src = "/poe2/assets/frame.webp";
    bg.src = "/poe2/assets/background-shadow.webp";
    assetsRef.current = { skillsOn: sOn, skillsOff: sOff, frames: fr, bgShadow: bg, loaded: false };

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    draw();
  }, [draw, loaded]);

  const handlePhase = (p: "act1" | "act3" | "act5" | "maps") => {
    setPhase(p);
    if (treeRef.current?.phases[p]) {
      const next = new Set(treeRef.current.phases[p]);
      setActiveSet(next);
      focusBuild(next);
    }
  };

  const findHitNode = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const tree = treeRef.current;
    if (!canvas || !tree) return null;
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const cam = camRef.current;
    const wx = (sx - rect.width / 2) / cam.scale - cam.x;
    const wy = (sy - rect.height / 2) / cam.scale - cam.y;
    let hit: string | null = null;
    let bestD = 120;
    for (const nid in tree.nodes) {
      const n = tree.nodes[nid];
      const d = Math.hypot(n[0] - wx, n[1] - wy);
      if (d < bestD) {
        bestD = d;
        hit = nid;
      }
    }
    return { hit, sx, sy, rect };
  };

  const allocateToTarget = (targetId: string) => {
    const tree = treeRef.current;
    if (!tree) return;
    const next = new Set(activeSet.size ? activeSet : [tree.start]);
    if (next.has(targetId)) return;
    const q = Array.from(next);
    const parent: Record<string, string | null> = {};
    q.forEach((x) => (parent[x] = null));
    while (q.length) {
      const cur = q.shift()!;
      if (cur === targetId) {
        let c: string | null = cur;
        while (c !== null) {
          next.add(c);
          c = parent[c];
        }
        setActiveSet(next);
        onChangeNodes?.(Array.from(next));
        return;
      }
      for (const nb of adjRef.current[cur] || []) {
        if (!(nb in parent)) {
          parent[nb] = cur;
          q.push(nb);
        }
      }
    }
  };

  const removeNode = (targetId: string) => {
    if (!treeRef.current || targetId === treeRef.current.start) return;
    const next = new Set(activeSet);
    next.delete(targetId);
    setActiveSet(next);
    onChangeNodes?.(Array.from(next));
  };

  return (
    <div className="rounded-2xl border border-purple-500/40 bg-[#0b0e1c]/90 p-4 shadow-2xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-amber-500/50 bg-[#090d1a] px-3 py-1 text-xs font-bold text-amber-300">
            {Math.max(0, activeSet.size - 1)} {t.points}
          </span>
          {showPhaseTabs && (
            <div className="flex gap-1">
              {(["act1", "act3", "act5", "maps"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => handlePhase(p)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                    phase === p
                      ? "border border-cyan-400 bg-cyan-500/20 text-white"
                      : "border border-slate-700 bg-slate-900/80 text-slate-400 hover:text-white"
                  }`}
                >
                  {p === "act1" ? "Act 1–2" : p === "act3" ? "Act 3–4" : p === "act5" ? "Act 5–6" : "Endgame"}
                </button>
              ))}
            </div>
          )}
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.treeSearch}
            className="w-64 rounded-md border border-sky-500/40 bg-[#070a14] px-3 py-1 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => { camRef.current.scale = Math.min(0.45, camRef.current.scale * 1.25); draw(); }}
            className="rounded-md border border-amber-500/40 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:bg-amber-500/20"
          >
            ＋
          </button>
          <button
            type="button"
            onClick={() => { camRef.current.scale = Math.max(0.02, camRef.current.scale * 0.78); draw(); }}
            className="rounded-md border border-amber-500/40 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:bg-amber-500/20"
          >
            －
          </button>
          <button
            type="button"
            onClick={() => focusBuild()}
            className="rounded-md border border-amber-500/40 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:bg-amber-500/20"
          >
            🎯 {t.focusBuild}
          </button>
          <button
            type="button"
            onClick={() => {
              const rect = canvasRef.current?.parentElement?.getBoundingClientRect();
              if (!rect) return;
              camRef.current = { x: 0, y: 0, scale: Math.min(rect.width / 28000, rect.height / 24000) };
              draw();
            }}
            className="rounded-md border border-amber-500/40 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:bg-amber-500/20"
          >
            🌐 {t.fullTree}
          </button>
        </div>
      </div>

      <div className="relative h-[540px] w-full overflow-hidden rounded-xl border border-amber-900/60 bg-[#05070e]">
        <canvas
          ref={canvasRef}
          className="h-full w-full cursor-grab active:cursor-grabbing"
          onMouseDown={(e) => {
            dragRef.current = { active: true, moved: false, sx: e.clientX, sy: e.clientY };
          }}
          onMouseUp={(e) => {
            const wasMoved = dragRef.current.moved;
            dragRef.current.active = false;
            if (!wasMoved && editable && e.button === 0) {
              const res = findHitNode(e.clientX, e.clientY);
              if (res?.hit) allocateToTarget(res.hit);
            }
          }}
          onContextMenu={(e) => {
            if (!editable) return;
            e.preventDefault();
            const res = findHitNode(e.clientX, e.clientY);
            if (res?.hit) removeNode(res.hit);
          }}
          onMouseMove={(e) => {
            if (dragRef.current.active) {
              const dx = e.clientX - dragRef.current.sx;
              const dy = e.clientY - dragRef.current.sy;
              if (Math.hypot(dx, dy) > 3) dragRef.current.moved = true;
              camRef.current.x += dx / camRef.current.scale;
              camRef.current.y += dy / camRef.current.scale;
              dragRef.current.sx = e.clientX;
              dragRef.current.sy = e.clientY;
              draw();
              return;
            }
            const res = findHitNode(e.clientX, e.clientY);
            if (res?.hit && treeRef.current) {
              const n = treeRef.current.nodes[res.hit];
              setTooltip({
                x: Math.min(res.rect.width - 300, res.sx + 14),
                y: Math.min(res.rect.height - 130, res.sy + 14),
                id: res.hit,
                type: n[2],
                name: n[3] || "Small Passive",
                stats: n[4].map(cleanStat),
                attrRec: isAttrNode(n) ? getRecAttr(res.hit) : undefined
              });
            } else {
              setTooltip(null);
            }
          }}
          onMouseLeave={() => {
            dragRef.current.active = false;
            setTooltip(null);
          }}
          onWheel={(e) => {
            e.preventDefault();
            camRef.current.scale = Math.min(0.45, Math.max(0.02, camRef.current.scale * (e.deltaY < 0 ? 1.15 : 0.87)));
            draw();
          }}
        />

        {tooltip && (
          <div
            style={{ left: tooltip.x, top: tooltip.y }}
            className="pointer-events-none absolute z-20 max-w-[290px] rounded-lg border border-amber-500/70 bg-[#0a0c16]/95 p-3 shadow-2xl"
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
              {tooltip.type} • ID {tooltip.id}
            </div>
            <div className="mt-0.5 text-sm font-bold text-white">{tooltip.name}</div>
            {tooltip.stats.map((st, i) => (
              <div key={i} className="mt-1 text-xs text-sky-300">
                • {st}
              </div>
            ))}
            {tooltip.attrRec && (
              <div className="mt-2 rounded border border-emerald-500/50 bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-300">
                ✨ Recommended: +5 {tooltip.attrRec}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
