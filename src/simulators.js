import { mountSystemsSimulator } from "./simulators_systems.js";

// Interactive, mathematically real visual simulators for all 17 CS-Drive stations.
// Each mount function returns an optional cleanup callback invoked when closing the modal.

export function mountSimulator(stationId, container) {
  container.innerHTML = "";
  switch (stationId) {
    case "cnn":
      return mountCnnSimulator(container);
    case "transformer":
      return mountTransformerSimulator(container);
    case "rag":
      return mountRagSimulator(container);
    case "kmeans":
      return mountKmeansSimulator(container);
    case "gd":
      return mountGradientDescentSimulator(container);
    case "mlp":
      return mountMlpSimulator(container);
    default:
      return mountSystemsSimulator(stationId, container);
  }
}

function softmax(vals) {
  const max = Math.max(...vals);
  const exps = vals.map((v) => Math.exp(v - max));
  const sum = exps.reduce((a, b) => a + b, 0) || 1;
  return exps.map((e) => e / sum);
}

/* ============================================================
 * 1. CNN END-TO-END PIPELINE (8x8 -> Conv 3x3 -> ReLU -> Pool -> Vec -> Softmax)
 * ============================================================ */
function mountCnnSimulator(container) {
  const PRESETS = {
    vertical: [
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0],
      [0, 0, 1, 1, 0, 0, 0, 0]
    ],
    horizontal: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0]
    ],
    cross: [
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0]
    ],
    box: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 1, 1, 0],
      [0, 0, 0, 0, 0, 0, 0, 0]
    ]
  };

  const KERNELS = {
    vertical: { name: "Vertical Edge", k: [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]] },
    horizontal: { name: "Horizontal Edge", k: [[-1, -1, -1], [0, 0, 0], [1, 1, 1]] },
    sharpen: { name: "Sharpen", k: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]] },
    blur: { name: "Box Blur", k: [[0.11, 0.11, 0.11], [0.11, 0.11, 0.11], [0.11, 0.11, 0.11]] }
  };

  let img = PRESETS.cross.map((r) => [...r]);
  let kernelKey = "vertical";
  let scanIdx = 0;
  let timer = null;

  container.innerHTML = `
    <div class="sim-toolbar">
      <span style="font-size:12px;color:var(--muted);font-family:var(--font-mono)">Preset:</span>
      <button class="sim-btn" data-p="vertical">Vertical</button>
      <button class="sim-btn" data-p="horizontal">Horizontal</button>
      <button class="sim-btn active" data-p="cross">Cross</button>
      <button class="sim-btn" data-p="box">Box</button>
      <select class="sim-select" id="cnn-kernel">
        <option value="vertical">Kernel: Vertical Edge</option>
        <option value="horizontal">Kernel: Horizontal Edge</option>
        <option value="sharpen">Kernel: Sharpen</option>
        <option value="blur">Kernel: Box Blur</option>
      </select>
      <button class="sim-btn" id="cnn-step">Step Scan</button>
      <button class="sim-btn" id="cnn-play">Play Scan</button>
    </div>
    <div class="cnn-pipeline" id="cnn-pipeline"></div>
    <div class="sim-note" id="cnn-note"></div>
  `;

  const pipeEl = container.querySelector("#cnn-pipeline");
  const noteEl = container.querySelector("#cnn-note");

  function compute(grid, kernel) {
    const conv = [];
    const relu = [];
    for (let r = 0; r < 6; r++) {
      const cr = [];
      const rr = [];
      for (let c = 0; c < 6; c++) {
        let sum = 0;
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            sum += grid[r + kr][c + kc] * kernel[kr][kc];
          }
        }
        cr.push(Number(sum.toFixed(2)));
        rr.push(Math.max(0, Number(sum.toFixed(2))));
      }
      conv.push(cr);
      relu.push(rr);
    }
    const pool = [];
    for (let r = 0; r < 3; r++) {
      const pr = [];
      for (let c = 0; c < 3; c++) {
        pr.push(Math.max(relu[r * 2][c * 2], relu[r * 2][c * 2 + 1], relu[r * 2 + 1][c * 2], relu[r * 2 + 1][c * 2 + 1]));
      }
      pool.push(pr);
    }
    return { conv, relu, pool, vec: pool.flat() };
  }

  function colorFor(val, maxVal, positiveOnly) {
    if (maxVal === 0) return "rgba(15, 23, 42, 0.9)";
    const norm = Math.max(-1, Math.min(1, val / maxVal));
    if (norm >= 0) return `rgba(56, 189, 248, ${0.12 + norm * 0.85})`;
    return positiveOnly ? "rgba(15, 23, 42, 0.9)" : `rgba(248, 113, 113, ${0.12 + Math.abs(norm) * 0.8})`;
  }

  function render() {
    const k = KERNELS[kernelKey].k;
    const { conv, relu, pool, vec } = compute(img, k);
    const maxConv = Math.max(0.01, ...conv.flat().map(Math.abs));
    const maxPool = Math.max(0.01, ...vec);
    const sr = Math.floor(scanIdx / 6);
    const sc = scanIdx % 6;

    // Simple score comparing vertical vs horizontal activation energies
    const vEnergy = compute(img, KERNELS.vertical.k).vec.reduce((a, b) => a + b, 0);
    const hEnergy = compute(img, KERNELS.horizontal.k).vec.reduce((a, b) => a + b, 0);
    const sEnergy = compute(img, KERNELS.sharpen.k).vec.reduce((a, b) => a + b, 0) * 0.15;
    const probs = softmax([vEnergy * 0.35, hEnergy * 0.35, sEnergy * 0.35]);
    const labels = ["V-Line", "H-Line", "Complex"];

    pipeEl.innerHTML = "";

    // Stage 1: Input 8x8 (editable)
    const s1 = document.createElement("div");
    s1.className = "cnn-stage";
    s1.innerHTML = `<h4>1. Input (8×8)</h4>`;
    const g1 = document.createElement("div");
    g1.className = "pixel-grid";
    g1.style.gridTemplateColumns = "repeat(8, 18px)";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = document.createElement("div");
        const inWin = r >= sr && r < sr + 3 && c >= sc && c < sc + 3;
        cell.className = `pixel-cell ${inWin ? "scan-hi" : ""}`;
        cell.style.background = img[r][c] ? "#38bdf8" : "#0f172a";
        cell.addEventListener("click", () => {
          img[r][c] = img[r][c] ? 0 : 1;
          render();
        });
        g1.appendChild(cell);
      }
    }
    s1.appendChild(g1);
    s1.insertAdjacentHTML("beforeend", `<small>Click pixels to draw</small>`);
    pipeEl.appendChild(s1);

    // Stage 2: Kernel + Conv Map
    const s2 = document.createElement("div");
    s2.className = "cnn-stage";
    s2.innerHTML = `<h4>2. Conv 3×3 → 6×6</h4>`;
    const kb = document.createElement("div");
    kb.className = "kernel-box";
    for (const val of k.flat()) {
      const kc = document.createElement("div");
      kc.className = "kernel-cell";
      kc.textContent = Number.isInteger(val) ? String(val) : val.toFixed(1);
      kb.appendChild(kc);
    }
    s2.appendChild(kb);
    const g2 = document.createElement("div");
    g2.className = "pixel-grid";
    g2.style.gridTemplateColumns = "repeat(6, 21px)";
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const cell = document.createElement("div");
        cell.className = `pixel-cell sm ${r === sr && c === sc ? "scan-hi" : ""}`;
        cell.style.background = colorFor(conv[r][c], maxConv, false);
        cell.title = `conv[${r},${c}] = ${conv[r][c]}`;
        g2.appendChild(cell);
      }
    }
    s2.appendChild(g2);
    s2.insertAdjacentHTML("beforeend", `<small>Blue: + / Red: −</small>`);
    pipeEl.appendChild(s2);

    // Stage 3: ReLU
    const s3 = document.createElement("div");
    s3.className = "cnn-stage";
    s3.innerHTML = `<h4>3. ReLU (6×6)</h4>`;
    const g3 = document.createElement("div");
    g3.className = "pixel-grid";
    g3.style.gridTemplateColumns = "repeat(6, 21px)";
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        const cell = document.createElement("div");
        cell.className = "pixel-cell sm";
        cell.style.background = colorFor(relu[r][c], maxConv, true);
        cell.title = `max(0, ${conv[r][c]}) = ${relu[r][c]}`;
        g3.appendChild(cell);
      }
    }
    s3.appendChild(g3);
    s3.insertAdjacentHTML("beforeend", `<small>Negatives clamped to 0</small>`);
    pipeEl.appendChild(s3);

    // Stage 4: MaxPool 2x2 -> 3x3
    const s4 = document.createElement("div");
    s4.className = "cnn-stage";
    s4.innerHTML = `<h4>4. MaxPool (3×3)</h4>`;
    const g4 = document.createElement("div");
    g4.className = "pixel-grid";
    g4.style.gridTemplateColumns = "repeat(3, 30px)";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const cell = document.createElement("div");
        cell.className = "pixel-cell lg";
        cell.style.background = colorFor(pool[r][c], maxPool, true);
        cell.textContent = pool[r][c].toFixed(1);
        g4.appendChild(cell);
      }
    }
    s4.appendChild(g4);
    s4.insertAdjacentHTML("beforeend", `<small>Strongest feature per 2×2</small>`);
    pipeEl.appendChild(s4);

    // Stage 5: Flatten Vector + Softmax
    const s5 = document.createElement("div");
    s5.className = "cnn-stage";
    s5.innerHTML = `<h4>5. Vector + Softmax</h4>`;
    const vb = document.createElement("div");
    vb.className = "vec-bars";
    vec.forEach((v, i) => {
      const pct = Math.round((v / maxPool) * 100);
      vb.insertAdjacentHTML(
        "beforeend",
        `<div class="vec-row"><span>v[${i}]</span><div class="vec-track"><div class="vec-fill" style="width:${pct}%"></div></div><span>${v.toFixed(1)}</span></div>`
      );
    });
    s5.appendChild(vb);
    const out = document.createElement("div");
    out.style.marginTop = "10px";
    out.className = "vec-bars";
    probs.forEach((p, i) => {
      out.insertAdjacentHTML(
        "beforeend",
        `<div class="vec-row"><span>${labels[i].slice(0, 4)}</span><div class="vec-track"><div class="vec-fill" style="width:${Math.round(p * 100)}%;background:#22c55e"></div></div><span>${Math.round(p * 100)}%</span></div>`
      );
    });
    s5.appendChild(out);
    pipeEl.appendChild(s5);

    noteEl.innerHTML = `<strong>Active window [${sr},${sc}]:</strong> Dot product of highlighted 3×3 pixels × ${KERNELS[kernelKey].name} kernel = <code>${conv[sr][sc]}</code> → after ReLU = <code>${relu[sr][sc]}</code>. Flattening the 3×3 MaxPool produces the 9-D embedding vector feeding the classifier head.`;
  }

  container.querySelectorAll("[data-p]").forEach((btn) => {
    btn.addEventListener("click", () => {
      container.querySelectorAll("[data-p]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      img = PRESETS[btn.getAttribute("data-p")].map((r) => [...r]);
      render();
    });
  });

  container.querySelector("#cnn-kernel").addEventListener("change", (e) => {
    kernelKey = e.target.value;
    render();
  });

  container.querySelector("#cnn-step").addEventListener("click", () => {
    scanIdx = (scanIdx + 1) % 36;
    render();
  });

  const playBtn = container.querySelector("#cnn-play");
  playBtn.addEventListener("click", () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
      playBtn.textContent = "Play Scan";
    } else {
      playBtn.textContent = "Pause Scan";
      timer = setInterval(() => {
        scanIdx = (scanIdx + 1) % 36;
        render();
      }, 220);
    }
  });

  render();
  return () => {
    if (timer) clearInterval(timer);
  };
}

/* ============================================================
 * 2. TRANSFORMER SELF-ATTENTION (Q*K^T / sqrt(d) -> Softmax + Arcs)
 * ============================================================ */
function mountTransformerSimulator(container) {
  const EXAMPLES = {
    bank: {
      tokens: ["The", "bank", "approved", "the", "mortgage", "loan"],
      // Lightweight illustrative 4-D embeddings capturing role/semantic affinity
      vecs: [
        [0.1, 0.2, 0.8, 0.1],
        [0.9, 0.8, 0.1, 0.4],
        [0.7, 0.5, 0.2, 0.9],
        [0.1, 0.2, 0.8, 0.1],
        [0.95, 0.7, 0.1, 0.6],
        [0.9, 0.85, 0.15, 0.7]
      ]
    },
    rag: {
      tokens: ["RAG", "retrieves", "exact", "SEC", "filing", "citations"],
      vecs: [
        [0.9, 0.9, 0.2, 0.3],
        [0.7, 0.8, 0.3, 0.8],
        [0.4, 0.6, 0.7, 0.4],
        [0.85, 0.5, 0.2, 0.9],
        [0.85, 0.6, 0.2, 0.85],
        [0.92, 0.8, 0.3, 0.6]
      ]
    }
  };

  let exKey = "bank";
  let selectedIdx = 1;

  container.innerHTML = `
    <div class="sim-toolbar">
      <select class="sim-select" id="tr-select">
        <option value="bank">Sentence: "The bank approved the mortgage loan"</option>
        <option value="rag">Sentence: "RAG retrieves exact SEC filing citations"</option>
      </select>
      <span style="font-size:12px;color:var(--muted);font-family:var(--font-mono)">Click any Query token below:</span>
    </div>
    <div class="token-row" id="tr-tokens"></div>
    <svg class="attn-svg" id="tr-svg" viewBox="0 0 800 150"></svg>
    <div class="matrix-grid" id="tr-matrix"></div>
    <div class="sim-note" id="tr-note"></div>
  `;

  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);

  function render() {
    const ex = EXAMPLES[exKey];
    const n = ex.tokens.length;
    const scale = Math.sqrt(ex.vecs[0].length);
    const matrix = ex.vecs.map((q) => softmax(ex.vecs.map((k) => (dot(q, k) / scale) * 2.2)));

    const tokRow = container.querySelector("#tr-tokens");
    tokRow.innerHTML = "";
    ex.tokens.forEach((tok, i) => {
      const btn = document.createElement("button");
      btn.className = `tok-btn ${i === selectedIdx ? "selected" : ""}`;
      btn.textContent = tok;
      btn.addEventListener("click", () => {
        selectedIdx = i;
        render();
      });
      tokRow.appendChild(btn);
    });

    // Curved attention arcs from selected Query token to all Keys
    const svg = container.querySelector("#tr-svg");
    const spacing = 720 / (n - 1);
    const xs = ex.tokens.map((_, i) => 40 + i * spacing);
    let svgHtml = "";
    const row = matrix[selectedIdx];
    for (let j = 0; j < n; j++) {
      const w = row[j];
      const cx = (xs[selectedIdx] + xs[j]) / 2;
      const arch = Math.min(95, 24 + Math.abs(selectedIdx - j) * 22);
      svgHtml += `<path d="M ${xs[selectedIdx]} 115 Q ${cx} ${115 - arch} ${xs[j]} 115" fill="none" stroke="#a78bfa" stroke-width="${(1 + w * 8).toFixed(2)}" stroke-opacity="${(0.15 + w * 0.85).toFixed(2)}" />`;
    }
    ex.tokens.forEach((tok, i) => {
      svgHtml += `<text x="${xs[i]}" y="136" text-anchor="middle" fill="${i === selectedIdx ? "#38bdf8" : "#cbd5e1"}" font-family="JetBrains Mono, monospace" font-size="13">${tok} (${Math.round(row[i] * 100)}%)</text>`;
    });
    svg.innerHTML = svgHtml;

    // Heatmap matrix
    const mat = container.querySelector("#tr-matrix");
    mat.style.gridTemplateColumns = `90px repeat(${n}, 1fr)`;
    let mHtml = `<div class="matrix-cell" style="color:var(--muted)">Q \\ K</div>` + ex.tokens.map((t) => `<div class="matrix-cell" style="color:var(--muted)">${t}</div>`).join("");
    for (let i = 0; i < n; i++) {
      mHtml += `<div class="matrix-cell" style="color:${i === selectedIdx ? "#38bdf8" : "#cbd5e1"};text-align:right;padding-right:8px">${ex.tokens[i]}</div>`;
      for (let j = 0; j < n; j++) {
        const w = matrix[i][j];
        mHtml += `<div class="matrix-cell" style="background:rgba(167,139,250,${(0.08 + w * 0.85).toFixed(2)})">${w.toFixed(2)}</div>`;
      }
    }
    mat.innerHTML = mHtml;

    const topIdx = row.indexOf(Math.max(...row));
    container.querySelector("#tr-note").innerHTML = `<strong>Self-Attention formula:</strong> <code>softmax(Q·Kᵀ / √d_k)</code>. For query token <code>"${ex.tokens[selectedIdx]}"</code>, highest attention lands on <code>"${ex.tokens[topIdx]}"</code> (weight <code>${row[topIdx].toFixed(2)}</code>).`;
  }

  container.querySelector("#tr-select").addEventListener("change", (e) => {
    exKey = e.target.value;
    selectedIdx = 1;
    render();
  });
  render();
  return null;
}

/* ============================================================
 * 3. HYBRID RAG PIPELINE (Dense + BM25 + RRF + Rerank)
 * ============================================================ */
function mountRagSimulator(container) {
  const CORPUS = [
    { id: "c1", text: "Gross margin expanded 180 bps driven by cloud infrastructure optimization.", dense: 0.91, bm25: 0.55, rerank: 0.94 },
    { id: "c2", text: "Item 7 MD&A: Operating expenses increased due to R&D hiring.", dense: 0.72, bm25: 0.30, rerank: 0.52 },
    { id: "c3", text: "Gross margin faced temporary FX headwinds in Q2 FY2024.", dense: 0.79, bm25: 0.92, rerank: 0.88 },
    { id: "c4", text: "OAuth 2.0 and OIDC enforce zero-trust delegate access across gateways.", dense: 0.25, bm25: 0.10, rerank: 0.18 }
  ];

  let useDense = true;
  let useLex = true;
  let useRerank = true;

  container.innerHTML = `
    <div class="sim-toolbar">
      <button class="sim-btn active" id="rag-dense">Dense (pgvector)</button>
      <button class="sim-btn active" id="rag-lex">Lexical (BM25/FTS)</button>
      <button class="sim-btn active" id="rag-rr">Cross-Encoder Rerank</button>
    </div>
    <div class="rag-flow" id="rag-flow"></div>
    <div class="sim-note"><strong>Query:</strong> <em>"What moved gross margin in Q2 FY2024?"</em> &mdash; Toggle retrieval stages to see why <strong>Hybrid RRF + Rerank</strong> combines exact term matches (<code>c3</code>) with semantic relevance (<code>c1</code>).</div>
  `;

  function rrfRank(useD, useL) {
    const k = 60;
    const dOrder = [...CORPUS].sort((a, b) => b.dense - a.dense).map((x) => x.id);
    const lOrder = [...CORPUS].sort((a, b) => b.bm25 - a.bm25).map((x) => x.id);
    return CORPUS.map((c) => {
      let s = 0;
      if (useD) s += 1 / (k + dOrder.indexOf(c.id) + 1);
      if (useL) s += 1 / (k + lOrder.indexOf(c.id) + 1);
      return { ...c, rrf: s };
    }).sort((a, b) => b.rrf - a.rrf);
  }

  function render() {
    const flow = container.querySelector("#rag-flow");
    const fused = rrfRank(useDense, useLex);
    const finalList = useRerank
      ? [...fused].sort((a, b) => b.rerank - a.rerank)
      : fused;

    const denseCol = [...CORPUS].sort((a, b) => b.dense - a.dense).slice(0, 3)
      .map((c) => `<div class="rag-chunk"><span class="sc">${c.id} · cos=${c.dense.toFixed(2)}</span>${c.text}</div>`).join("");
    const lexCol = [...CORPUS].sort((a, b) => b.bm25 - a.bm25).slice(0, 3)
      .map((c) => `<div class="rag-chunk"><span class="sc">${c.id} · bm25=${c.bm25.toFixed(2)}</span>${c.text}</div>`).join("");
    const finalCol = finalList.slice(0, 2)
      .map((c, i) => `<div class="rag-chunk ${i === 0 ? "top" : ""}"><span class="sc">#${i + 1} ${c.id} · ${useRerank ? `rerank=${c.rerank.toFixed(2)}` : `rrf=${c.rrf.toFixed(4)}`}</span>${c.text}</div>`).join("");

    flow.innerHTML = `
      <div class="rag-col" style="opacity:${useDense ? 1 : 0.35}"><h4>1. Dense Search</h4>${denseCol}</div>
      <div class="rag-col" style="opacity:${useLex ? 1 : 0.35}"><h4>2. Lexical FTS</h4>${lexCol}</div>
      <div class="rag-col"><h4>3. Final Context</h4>${finalCol}</div>
      <div class="rag-col"><h4>4. Grounded Output</h4><div class="rag-chunk top"><span class="sc">Cited: [${finalList[0].id}]</span>Gross margin moved due to disclosed drivers in ${finalList[0].id}. Validator confirms zero invented numbers.</div></div>
    `;
  }

  const toggle = (id, get, set) => {
    const btn = container.querySelector(id);
    btn.addEventListener("click", () => {
      set(!get());
      btn.classList.toggle("active", get());
      render();
    });
  };
  toggle("#rag-dense", () => useDense, (v) => (useDense = v));
  toggle("#rag-lex", () => useLex, (v) => (useLex = v));
  toggle("#rag-rr", () => useRerank, (v) => (useRerank = v));
  render();
  return null;
}

/* ============================================================
 * 4. GRADIENT DESCENT ON 2D CONTOUR MAP
 * ============================================================ */
function mountGradientDescentSimulator(container) {
  container.innerHTML = `
    <div class="two-col-sim">
      <canvas class="sim-canvas" id="gd-canvas" width="480" height="340"></canvas>
      <div class="sim-panel">
        <label>Optimizer
          <select class="sim-select" id="gd-opt" style="width:100%;margin-top:4px">
            <option value="sgd">SGD</option>
            <option value="momentum">Momentum (β=0.8)</option>
            <option value="adam">Adam</option>
          </select>
        </label>
        <label>Learning Rate: <span id="gd-lr-val">0.12</span>
          <input type="range" id="gd-lr" min="0.02" max="0.45" step="0.01" value="0.12" />
        </label>
        <div class="sim-toolbar" style="margin-bottom:8px">
          <button class="sim-btn active" id="gd-step">Step</button>
          <button class="sim-btn" id="gd-play">Auto-Run</button>
          <button class="sim-btn" id="gd-reset">Reset</button>
        </div>
        <div class="metric-readout" id="gd-readout"></div>
        <p style="color:var(--muted);font-size:12px;margin:0">Click anywhere on the contour map to move the starting point. Loss: <code>L(x,y) = 0.5x² + 2.5y²</code> (anisotropic valley showing why Momentum/Adam outperform plain SGD).</p>
      </div>
    </div>
  `;

  const canvas = container.querySelector("#gd-canvas");
  const ctx = canvas.getContext("2d");
  const readout = container.querySelector("#gd-readout");
  let lr = 0.12;
  let opt = "sgd";
  let path = [{ x: -3.2, y: 2.1 }];
  let vx = 0, vy = 0, mx = 0, my = 0, t = 0;
  let timer = null;

  const loss = (x, y) => 0.5 * x * x + 2.5 * y * y;
  const grad = (x, y) => ({ gx: x, gy: 5 * y });
  const toPx = (x, y) => ({ px: ((x + 4) / 8) * canvas.width, py: ((3 - y) / 6) * canvas.height });

  function step() {
    const cur = path[path.length - 1];
    const { gx, gy } = grad(cur.x, cur.y);
    t += 1;
    let nx = cur.x, ny = cur.y;
    if (opt === "sgd") {
      nx -= lr * gx;
      ny -= lr * gy;
    } else if (opt === "momentum") {
      vx = 0.8 * vx - lr * gx;
      vy = 0.8 * vy - lr * gy;
      nx += vx;
      ny += vy;
    } else {
      mx = 0.9 * mx + 0.1 * gx;
      my = 0.9 * my + 0.1 * gy;
      vx = 0.999 * vx + 0.001 * gx * gx;
      vy = 0.999 * vy + 0.001 * gy * gy;
      const mxh = mx / (1 - Math.pow(0.9, t));
      const myh = my / (1 - Math.pow(0.9, t));
      const vxh = vx / (1 - Math.pow(0.999, t));
      const vyh = vy / (1 - Math.pow(0.999, t));
      nx -= lr * mxh / (Math.sqrt(vxh) + 1e-8);
      ny -= lr * myh / (Math.sqrt(vyh) + 1e-8);
    }
    path.push({ x: Math.max(-4, Math.min(4, nx)), y: Math.max(-3, Math.min(3, ny)) });
    if (path.length > 80) path.shift();
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Contour rings
    const levels = [0.4, 1.2, 2.5, 4.5, 8, 13, 20];
    for (const lv of levels) {
      ctx.strokeStyle = "rgba(245, 158, 11, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const rx = (Math.sqrt(lv / 0.5) / 8) * canvas.width;
      const ry = (Math.sqrt(lv / 2.5) / 6) * canvas.height;
      ctx.ellipse(canvas.width / 2, canvas.height / 2, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Minimum cross
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 5, 0, Math.PI * 2);
    ctx.fill();

    // Path
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    path.forEach((p, idx) => {
      const { px, py } = toPx(p.x, p.y);
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.stroke();

    const cur = path[path.length - 1];
    const { px, py } = toPx(cur.x, cur.y);
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(px, py, 6, 0, Math.PI * 2);
    ctx.fill();

    readout.textContent = `Step ${t} | (x, y)=(${cur.x.toFixed(2)}, ${cur.y.toFixed(2)}) | Loss=${loss(cur.x, cur.y).toFixed(3)}`;
  }

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 8 - 4;
    const y = 3 - ((e.clientY - rect.top) / rect.height) * 6;
    path = [{ x, y }];
    vx = 0; vy = 0; mx = 0; my = 0; t = 0;
    draw();
  });

  container.querySelector("#gd-opt").addEventListener("change", (e) => { opt = e.target.value; });
  container.querySelector("#gd-lr").addEventListener("input", (e) => {
    lr = parseFloat(e.target.value);
    container.querySelector("#gd-lr-val").textContent = lr.toFixed(2);
  });
  container.querySelector("#gd-step").addEventListener("click", step);
  container.querySelector("#gd-reset").addEventListener("click", () => {
    path = [{ x: -3.2, y: 2.1 }];
    vx = 0; vy = 0; mx = 0; my = 0; t = 0;
    draw();
  });
  const playBtn = container.querySelector("#gd-play");
  playBtn.addEventListener("click", () => {
    if (timer) { clearInterval(timer); timer = null; playBtn.textContent = "Auto-Run"; }
    else { playBtn.textContent = "Pause"; timer = setInterval(step, 140); }
  });

  draw();
  return () => { if (timer) clearInterval(timer); };
}

/* ============================================================
 * 5. K-MEANS CLUSTERING
 * ============================================================ */
function mountKmeansSimulator(container) {
  const COLORS = ["#38bdf8", "#34d399", "#f59e0b", "#a78bfa", "#f43f5e"];
  let k = 3;
  let points = [];
  let centroids = [];
  let iter = 0;

  container.innerHTML = `
    <div class="two-col-sim">
      <canvas class="sim-canvas" id="km-canvas" width="480" height="340"></canvas>
      <div class="sim-panel">
        <label>Clusters (K): <span id="km-k-val">3</span>
          <input type="range" id="km-k" min="2" max="5" step="1" value="3" />
        </label>
        <div class="sim-toolbar" style="margin-bottom:8px">
          <button class="sim-btn active" id="km-assign">1. Assign</button>
          <button class="sim-btn" id="km-update">2. Update</button>
          <button class="sim-btn" id="km-rand">New Data</button>
        </div>
        <div class="metric-readout" id="km-readout"></div>
        <p style="color:var(--muted);font-size:12px;margin:0">Alternate <strong>Assign</strong> (color points by nearest centroid) and <strong>Update</strong> (recenter centroids to cluster mean) to watch inertia drop.</p>
      </div>
    </div>
  `;

  const canvas = container.querySelector("#km-canvas");
  const ctx = canvas.getContext("2d");
  const readout = container.querySelector("#km-readout");

  function seedData() {
    points = [];
    const centers = [[120, 100], [340, 110], [230, 250]];
    for (const [cx, cy] of centers) {
      for (let i = 0; i < 24; i++) {
        points.push({
          x: Math.max(20, Math.min(460, cx + (Math.random() - 0.5) * 140)),
          y: Math.max(20, Math.min(320, cy + (Math.random() - 0.5) * 120)),
          cluster: -1
        });
      }
    }
    centroids = Array.from({ length: k }, (_, i) => ({
      x: 80 + i * (320 / Math.max(1, k - 1)),
      y: 70 + (i % 2) * 180
    }));
    iter = 0;
    draw();
  }

  function assign() {
    for (const p of points) {
      let best = 0, bestD = Infinity;
      centroids.forEach((c, idx) => {
        const d = (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
        if (d < bestD) { bestD = d; best = idx; }
      });
      p.cluster = best;
    }
    draw();
  }

  function update() {
    centroids.forEach((c, idx) => {
      const members = points.filter((p) => p.cluster === idx);
      if (members.length) {
        c.x = members.reduce((s, p) => s + p.x, 0) / members.length;
        c.y = members.reduce((s, p) => s + p.y, 0) / members.length;
      }
    });
    iter += 1;
    draw();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let inertia = 0;
    for (const p of points) {
      if (p.cluster >= 0) {
        const c = centroids[p.cluster];
        inertia += ((p.x - c.x) ** 2 + (p.y - c.y) ** 2) / 1000;
        ctx.strokeStyle = `${COLORS[p.cluster]}28`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(c.x, c.y);
        ctx.stroke();
      }
      ctx.fillStyle = p.cluster >= 0 ? COLORS[p.cluster] : "#64748b";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    centroids.forEach((c, idx) => {
      ctx.fillStyle = COLORS[idx];
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(c.x, c.y, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    readout.textContent = `Iteration ${iter} | Inertia = ${inertia.toFixed(1)}`;
  }

  container.querySelector("#km-k").addEventListener("input", (e) => {
    k = parseInt(e.target.value, 10);
    container.querySelector("#km-k-val").textContent = String(k);
    seedData();
  });
  container.querySelector("#km-assign").addEventListener("click", assign);
  container.querySelector("#km-update").addEventListener("click", update);
  container.querySelector("#km-rand").addEventListener("click", seedData);
  seedData();
  return null;
}

/* ============================================================
 * 6. MLP FORWARD PASS (2 -> 3 -> 2)
 * ============================================================ */
function mountMlpSimulator(container) {
  let x1 = 0.7, x2 = -0.3;
  let act = "relu";
  const w1 = [[0.9, -0.4], [0.2, 1.1], [-0.8, 0.7]];
  const w2 = [[1.2, -0.6, 0.4], [-0.5, 1.0, 0.9]];

  container.innerHTML = `
    <div class="two-col-sim">
      <svg id="mlp-svg" class="sim-canvas" viewBox="0 0 480 280"></svg>
      <div class="sim-panel">
        <label>Input x₁: <span id="mlp-x1v">0.70</span>
          <input type="range" id="mlp-x1" min="-1" max="1" step="0.05" value="0.7" />
        </label>
        <label>Input x₂: <span id="mlp-x2v">-0.30</span>
          <input type="range" id="mlp-x2" min="-1" max="1" step="0.05" value="-0.3" />
        </label>
        <label>Hidden Activation
          <select class="sim-select" id="mlp-act" style="width:100%;margin-top:4px">
            <option value="relu">ReLU: max(0, z)</option>
            <option value="tanh">tanh(z)</option>
          </select>
        </label>
        <div class="metric-readout" id="mlp-out"></div>
      </div>
    </div>
  `;

  const applyAct = (z) => (act === "relu" ? Math.max(0, z) : Math.tanh(z));

  function render() {
    const h = w1.map((row) => applyAct(row[0] * x1 + row[1] * x2));
    const logits = w2.map((row) => row.reduce((s, w, i) => s + w * h[i], 0));
    const probs = softmax(logits);

    const posX = [80, 240, 400];
    const inY = [90, 190];
    const hidY = [55, 140, 225];
    const outY = [95, 185];

    let s = "";
    inY.forEach((y1, i) => hidY.forEach((y2, j) => {
      const w = w1[j][i];
      s += `<line x1="${posX[0]}" y1="${y1}" x2="${posX[1]}" y2="${y2}" stroke="${w >= 0 ? "#38bdf8" : "#f87171"}" stroke-width="${(1 + Math.abs(w) * 3).toFixed(1)}" stroke-opacity="0.65" />`;
    }));
    hidY.forEach((y1, i) => outY.forEach((y2, j) => {
      const w = w2[j][i];
      s += `<line x1="${posX[1]}" y1="${y1}" x2="${posX[2]}" y2="${y2}" stroke="${w >= 0 ? "#38bdf8" : "#f87171"}" stroke-width="${(1 + Math.abs(w) * 3).toFixed(1)}" stroke-opacity="0.65" />`;
    }));

    const drawNode = (cx, cy, label, val, col) =>
      `<circle cx="${cx}" cy="${cy}" r="24" fill="#0f172a" stroke="${col}" stroke-width="2" />
       <text x="${cx}" y="${cy - 3}" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono" font-size="10">${label}</text>
       <text x="${cx}" y="${cy + 11}" text-anchor="middle" fill="${col}" font-family="JetBrains Mono" font-size="11">${val}</text>`;

    s += drawNode(posX[0], inY[0], "x1", x1.toFixed(2), "#38bdf8");
    s += drawNode(posX[0], inY[1], "x2", x2.toFixed(2), "#38bdf8");
    h.forEach((v, i) => { s += drawNode(posX[1], hidY[i], `h${i + 1}`, v.toFixed(2), "#a78bfa"); });
    probs.forEach((p, i) => { s += drawNode(posX[2], outY[i], `y${i}`, `${Math.round(p * 100)}%`, "#22c55e"); });

    container.querySelector("#mlp-svg").innerHTML = s;
    container.querySelector("#mlp-out").textContent = `Output Softmax → [${probs.map((p) => p.toFixed(3)).join(", ")}]`;
  }

  container.querySelector("#mlp-x1").addEventListener("input", (e) => {
    x1 = parseFloat(e.target.value);
    container.querySelector("#mlp-x1v").textContent = x1.toFixed(2);
    render();
  });
  container.querySelector("#mlp-x2").addEventListener("input", (e) => {
    x2 = parseFloat(e.target.value);
    container.querySelector("#mlp-x2v").textContent = x2.toFixed(2);
    render();
  });
  container.querySelector("#mlp-act").addEventListener("change", (e) => {
    act = e.target.value;
    render();
  });
  render();
  return null;
}
