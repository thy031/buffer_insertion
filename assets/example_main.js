// assets/vg_main.js — Van Ginneken Slide & Interactive Lab Engine
const VG_STATE = {
  scene: "lab_interactive", // title | idea | opts | prune | best | net | win | lab_interactive | implement | pitfalls
  selectedNode: "S0",
  mode: "(none)", // (none) | van_ginneken | slew_driven | fanout_buffer
  showCandidates: false,
  slewLimit: 8,
  library: ["BUF_X1", "BUF_X2", "INV_X1"],
  nodes: {
    D:  { x: 1.5, y: 3.5, type: "driver", color: "#f59e0b" },
    S0: { x: 4.2, y: 3.0, type: "steiner", color: "#10b981" },
    S1: { x: 8.2, y: 1.8, type: "sink", color: "#3b82f6" },
    S2: { x: 8.2, y: 5.2, type: "sink", color: "#ef4444" }
  },
  manualBuffers: { e0: false, e1: false, e2: false }, // D-S0, S0-S1, S0-S2
  dragging: null
};

const GRID = { cols: 10, rows: 7, cellW: 56, cellH: 48, padX: 40, padY: 30 };

function toPx(gx, gy) {
  return {
    x: GRID.padX + gx * GRID.cellW,
    y: GRID.padY + (GRID.rows - gy) * GRID.cellH
  };
}

function toGrid(px, py) {
  const gx = Math.max(0.5, Math.min(GRID.cols - 0.5, +((px - GRID.padX) / GRID.cellW).toFixed(1)));
  const gy = Math.max(0.5, Math.min(GRID.rows - 0.5, +(GRID.rows - (py - GRID.padY) / GRID.cellH).toFixed(1)));
  return { x: gx, y: gy };
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

// Compute Wire-Only vs Van Ginneken (c, d) metrics dynamically
function computeVGMetrics() {
  const { D, S0, S1, S2 } = VG_STATE.nodes;
  const L0 = dist(D, S0);
  const L1 = dist(S0, S1);
  const L2 = dist(S0, S2);

  // Unbuffered quadratic RC delay model scaled to match slide baseline (wire: 49.0)
  const scale = 3.65;
  const wire0 = L0 * scale;
  const wire1 = L1 * scale;
  const wire2 = L2 * scale;
  const wireTotal = +(wire0 + Math.max(wire1, wire2)).toFixed(1);

  // Buffered delay (inserting mid-buffer cuts segment quadratic RC + adds intrinsic buffer delay)
  const bufFactor = 0.58;
  const bufIntrinsic = 2.4;
  const active = getActiveBuffers();

  const d0 = active.e0 ? +(wire0 * bufFactor + bufIntrinsic).toFixed(1) : +wire0.toFixed(1);
  const d1 = active.e1 ? +(wire1 * bufFactor + bufIntrinsic).toFixed(1) : +wire1.toFixed(1);
  const d2 = active.e2 ? +(wire2 * bufFactor + bufIntrinsic).toFixed(1) : +wire2.toFixed(1);

  const vgTotal = +(d0 + Math.max(d1, d2)).toFixed(1);
  const bufferCount = (active.e0 ? 1 : 0) + (active.e1 ? 1 : 0) + (active.e2 ? 1 : 0);

  return {
    wireTotal,
    vgTotal,
    bestEdge: Math.min(d0, d1, d2).toFixed(1),
    bufferCount,
    sitesCount: VG_STATE.showCandidates || bufferCount > 0 ? 3 : 0,
    vgImproves: vgTotal <= wireTotal,
    active
  };
}

function getActiveBuffers() {
  if (["best", "net", "win"].includes(VG_STATE.scene) || VG_STATE.mode === "van_ginneken") {
    return { e0: true, e1: true, e2: true };
  }
  if (VG_STATE.mode === "slew_driven") {
    return { e0: true, e1: false, e2: true };
  }
  if (VG_STATE.mode === "fanout_buffer") {
    return { e0: true, e1: false, e2: false };
  }
  return VG_STATE.manualBuffers;
}

function renderGraph() {
  const svg = document.getElementById("vg-svg");
  if (!svg) return;
  const m = computeVGMetrics();
  const { D, S0, S1, S2 } = VG_STATE.nodes;
  const pD = toPx(D.x, D.y);
  const p0 = toPx(S0.x, S0.y);
  const p1 = toPx(S1.x, S1.y);
  const p2 = toPx(S2.x, S2.y);

  let html = "";

  // 1. Grid lines
  for (let c = 0; c <= GRID.cols; c++) {
    const x = GRID.padX + c * GRID.cellW;
    html += `<line x1="${x}" y1="${GRID.padY}" x2="${x}" y2="${GRID.padY + GRID.rows * GRID.cellH}" stroke="#e2e8f0" stroke-width="1"/>`;
  }
  for (let r = 0; r <= GRID.rows; r++) {
    const y = GRID.padY + r * GRID.cellH;
    html += `<line x1="${GRID.padX}" y1="${y}" x2="${GRID.padX + GRID.cols * GRID.cellW}" y2="${y}" stroke="#e2e8f0" stroke-width="1"/>`;
  }

  // 2. Routing edges (D->S0, S0->S1, S0->S2)
  const edges = [
    { id: "e0", a: pD, b: p0, hasBuf: m.active.e0 },
    { id: "e1", a: p0, b: p1, hasBuf: m.active.e1 },
    { id: "e2", a: p0, b: p2, hasBuf: m.active.e2 }
  ];

  edges.forEach(e => {
    html += `<line x1="${e.a.x}" y1="${e.a.y}" x2="${e.b.x}" y2="${e.b.y}" stroke="#2563eb" stroke-width="2.5"/>`;
    const mx = (e.a.x + e.b.x) / 2;
    const my = (e.a.y + e.b.y) / 2;

    if (e.hasBuf) {
      // Orange buffer block 'B' (matches Step 3 Best edge & Browser lab)
      html += `
        <g class="buffer-site" data-edge="${e.id}" style="cursor:pointer;">
          <rect x="${mx - 10}" y="${my - 10}" width="20" height="20" rx="3" fill="#f59e0b" stroke="#b45309" stroke-width="1.5"/>
          <text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="11" font-weight="bold" fill="#fff">B</text>
        </g>`;
    } else if (VG_STATE.showCandidates || VG_STATE.scene === "lab_interactive") {
      // Clickable candidate site
      html += `
        <g class="buffer-site" data-edge="${e.id}" style="cursor:pointer;">
          <circle cx="${mx}" cy="${my}" r="7" fill="#ffffff" stroke="#f59e0b" stroke-width="2" stroke-dasharray="3,2"/>
        </g>`;
    }
  });

  // 3. Nodes (D triangle, S0 Steiner circle, S1/S2 sink squares)
  html += `<polygon points="${pD.x},${pD.y - 11} ${pD.x - 10},${pD.y + 8} ${pD.x + 10},${pD.y + 8}" fill="#f59e0b" stroke="#92400e" stroke-width="1.5"/>`;
  html += `<text x="${pD.x + 12}" y="${pD.y - 6}" font-size="12" font-weight="600" fill="#1e293b">D</text>`;

  // Draggable S0, S1, S2
  ["S0", "S1", "S2"].forEach(id => {
    const n = VG_STATE.nodes[id];
    const p = toPx(n.x, n.y);
    const isSel = VG_STATE.selectedNode === id;
    const ring = isSel ? `<circle cx="${p.x}" cy="${p.y}" r="14" fill="none" stroke="#0f766e" stroke-width="2" stroke-dasharray="3,2"/>` : "";
    if (id === "S0") {
      html += `${ring}<circle class="draggable-node" data-node="${id}" cx="${p.x}" cy="${p.y}" r="9" fill="${n.color}" style="cursor:grab;"/>`;
    } else {
      html += `${ring}<rect class="draggable-node" data-node="${id}" x="${p.x - 8}" y="${p.y - 8}" width="16" height="16" rx="2" fill="${n.color}" style="cursor:grab;"/>`;
    }
    html += `<text x="${p.x + 11}" y="${p.y - 8}" font-size="12" font-weight="600" fill="#1e293b">${id}</text>`;
  });

  svg.innerHTML = html;
  updateMetricsPanel(m);
}

function updateMetricsPanel(m) {
  const banner = document.getElementById("graph-banner");
  const metricsBox = document.getElementById("metrics-readout");
  const sel = VG_STATE.nodes[VG_STATE.selectedNode];

  if (banner) {
    if (VG_STATE.scene === "best") banner.textContent = `best ${m.bestEdge}`;
    else if (VG_STATE.scene === "net") banner.textContent = `VG: ${m.vgTotal} | wire: ${m.wireTotal}`;
    else if (VG_STATE.scene === "win") banner.textContent = `improved=${m.vgImproves}`;
    else banner.textContent = `slew limit ${VG_STATE.slewLimit}  |  VG: ${m.vgTotal} vs wire: ${m.wireTotal}`;
  }

  if (metricsBox) {
    metricsBox.textContent =
`selected: ${VG_STATE.selectedNode} @ (${sel.x.toFixed(1)},${sel.y.toFixed(1)})
mode: ${VG_STATE.mode} · buffers: ${m.bufferCount} · sites: ${m.sitesCount}
library: ${VG_STATE.library.join(", ")}
slew limit: ${VG_STATE.slewLimit}
VG delay: ${m.vgTotal} · wire delay: ${m.wireTotal} · improved: ${m.vgImproves}`;
  }
}

// Mouse Drag & Click Wiring
function initInteractions() {
  const svg = document.getElementById("vg-svg");
  if (!svg) return;

  svg.addEventListener("pointerdown", e => {
    const nodeEl = e.target.closest(".draggable-node");
    if (nodeEl) {
      VG_STATE.selectedNode = nodeEl.dataset.node;
      VG_STATE.dragging = nodeEl.dataset.node;
      svg.setPointerCapture(e.pointerId);
      renderGraph();
      return;
    }
    const edgeEl = e.target.closest(".buffer-site");
    if (edgeEl) {
      const edgeId = edgeEl.dataset.edge;
      VG_STATE.mode = "manual";
      VG_STATE.manualBuffers[edgeId] = !VG_STATE.manualBuffers[edgeId];
      renderGraph();
    }
  });

  svg.addEventListener("pointermove", e => {
    if (!VG_STATE.dragging) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = 640 / rect.width;
    const scaleY = 400 / rect.height;
    const px = (e.clientX - rect.left) * scaleX;
    const py = (e.clientY - rect.top) * scaleY;
    const g = toGrid(px, py);
    VG_STATE.nodes[VG_STATE.dragging].x = g.x;
    VG_STATE.nodes[VG_STATE.dragging].y = g.y;
    renderGraph();
  });

  svg.addEventListener("pointerup", () => {
    VG_STATE.dragging = null;
  });
}

// Deterministic scene hook for scripts/render.py
window.setScene = function(sceneName) {
  VG_STATE.scene = sceneName;
  if (sceneName === "opts") {
    VG_STATE.showCandidates = true;
    VG_STATE.mode = "(none)";
  } else if (["best", "net", "win"].includes(sceneName)) {
    VG_STATE.mode = "van_ginneken";
  }
  renderGraph();
};

document.addEventListener("DOMContentLoaded", () => {
  initInteractions();
  renderGraph();
});