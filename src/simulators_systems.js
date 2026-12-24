// 11 Live Interactive Simulators covering:
// DSA (Dijkstra/A*, Two-Heap Running Median, Sliding Window)
// Data-Intensive (Kafka Event Log, Consistent Hashing Ring)
// Databases (LSM-Tree vs B+Tree, MVCC Snapshot Isolation)
// Networking (TCP/TLS 1.3/QUIC RTT, DNS + Token Bucket)
// Caching (LRU/LFU + Bloom Filter, Write Policies + Thundering Herd)

export function mountSystemsSimulator(stationId, container) {
  switch (stationId) {
    case "dijkstra":
      return mountPathfindingSimulator(container);
    case "median-heap":
      return mountMedianHeapSimulator(container);
    case "sliding-window":
      return mountSlidingWindowSimulator(container);
    case "kafka-log":
      return mountKafkaLogSimulator(container);
    case "consistent-hash":
      return mountConsistentHashSimulator(container);
    case "lsm-btree":
      return mountLsmBtreeSimulator(container);
    case "mvcc":
      return mountMvccSimulator(container);
    case "tcp-tls":
      return mountTcpTlsSimulator(container);
    case "dns-lb":
      return mountDnsLbSimulator(container);
    case "lru-lfu":
      return mountLruBloomSimulator(container);
    case "write-pol":
      return mountWritePolicySimulator(container);
    default:
      container.textContent = "Simulator not implemented yet.";
      return null;
  }
}

/* ---------------- DSA 1: BFS vs DIJKSTRA vs A* ---------------- */
function mountPathfindingSimulator(container) {
  const ROWS = 10, COLS = 18;
  const start = [4, 2], goal = [5, 15];
  const walls = new Set(["2,8", "3,8", "4,8", "5,8", "6,8", "7,8", "5,12", "6,12", "4,12"]);
  let algo = "astar";
  let visited = new Set();
  let path = new Set();

  container.innerHTML = `
    <div class="sim-toolbar">
      <select class="sim-select" id="pf-algo">
        <option value="bfs">BFS (Unweighted)</option>
        <option value="dijkstra">Dijkstra (Uniform Cost)</option>
        <option value="astar" selected>A* (Manhattan Heuristic)</option>
      </select>
      <button class="sim-btn active" id="pf-run">Run Race</button>
      <button class="sim-btn" id="pf-clear">Clear Walls</button>
      <span class="metric-readout" id="pf-stats" style="margin:0 0 0 auto"></span>
    </div>
    <div class="pf-grid" id="pf-grid"></div>
    <div class="sim-note">Click any cell to toggle a wall. Compare <strong>nodes explored</strong> between BFS, Dijkstra, and A* on the exact same maze!</div>
  `;

  const gridEl = container.querySelector("#pf-grid");
  const statsEl = container.querySelector("#pf-stats");
  const key = (r, c) => `${r},${c}`;

  function solve() {
    visited = new Set();
    path = new Set();
    const sKey = key(start[0], start[1]);
    const gKey = key(goal[0], goal[1]);
    const open = [{ r: start[0], c: start[1], g: 0, f: 0 }];
    const dist = new Map([[sKey, 0]]);
    const prev = new Map();
    const h = (r, c) => Math.abs(r - goal[0]) + Math.abs(c - goal[1]);

    while (open.length) {
      open.sort((a, b) => a.f - b.f);
      const cur = open.shift();
      const ck = key(cur.r, cur.c);
      if (visited.has(ck)) continue;
      visited.add(ck);
      if (ck === gKey) break;
      for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nr = cur.r + dr, nc = cur.c + dc;
        if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) continue;
        const nk = key(nr, nc);
        if (walls.has(nk) || visited.has(nk)) continue;
        const ng = cur.g + 1;
        if (ng < (dist.get(nk) ?? Infinity)) {
          dist.set(nk, ng);
          prev.set(nk, ck);
          const priority = algo === "astar" ? ng + h(nr, nc) : algo === "dijkstra" ? ng : 0;
          open.push({ r: nr, c: nc, g: ng, f: algo === "bfs" ? open.length + 1 : priority });
        }
      }
    }

    let pCur = gKey;
    if (prev.has(pCur) || pCur === sKey) {
      while (pCur) {
        path.add(pCur);
        pCur = prev.get(pCur);
      }
    }
    statsEl.textContent = `Visited: ${visited.size} nodes | Path length: ${path.size ? path.size - 1 : "unreachable"}`;
    render();
  }

  function render() {
    gridEl.style.gridTemplateColumns = `repeat(${COLS}, 1fr)`;
    gridEl.innerHTML = "";
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const k = key(r, c);
        const div = document.createElement("div");
        div.className = "pf-cell";
        if (r === start[0] && c === start[1]) div.classList.add("start");
        else if (r === goal[0] && c === goal[1]) div.classList.add("goal");
        else if (walls.has(k)) div.classList.add("wall");
        else if (path.has(k)) div.classList.add("path");
        else if (visited.has(k)) div.classList.add("visited");
        div.addEventListener("click", () => {
          if (k === key(start[0], start[1]) || k === key(goal[0], goal[1])) return;
          walls.has(k) ? walls.delete(k) : walls.add(k);
          solve();
        });
        gridEl.appendChild(div);
      }
    }
  }

  container.querySelector("#pf-algo").addEventListener("change", (e) => { algo = e.target.value; solve(); });
  container.querySelector("#pf-run").addEventListener("click", solve);
  container.querySelector("#pf-clear").addEventListener("click", () => { walls.clear(); solve(); });
  solve();
  return null;
}

/* ---------------- DSA 2: TWO-HEAP RUNNING MEDIAN ---------------- */
function mountMedianHeapSimulator(container) {
  let lo = []; // max-heap (sorted desc for clear visualization)
  let hi = []; // min-heap (sorted asc for clear visualization)

  container.innerHTML = `
    <div class="sim-toolbar">
      <input class="sim-select" id="mh-input" type="number" value="14" style="width:90px" />
      <button class="sim-btn active" id="mh-add">Insert Number</button>
      <button class="sim-btn" id="mh-rand">+ Random</button>
      <button class="sim-btn" id="mh-reset">Reset</button>
      <span class="metric-readout" id="mh-med" style="margin:0 0 0 auto"></span>
    </div>
    <div class="two-col-sim">
      <div class="sim-panel">
        <h4 style="margin:0 0 8px;color:#38bdf8;font-family:var(--font-mono);font-size:12px">MAX-HEAP (Lower Half)</h4>
        <div class="heap-row" id="mh-lo"></div>
      </div>
      <div class="sim-panel">
        <h4 style="margin:0 0 8px;color:#34d399;font-family:var(--font-mono);font-size:12px">MIN-HEAP (Upper Half)</h4>
        <div class="heap-row" id="mh-hi"></div>
      </div>
    </div>
    <div class="sim-note">Every insert keeps <code>|MaxHeap| - |MinHeap| ∈ {0, 1}</code> in <strong>O(log n)</strong> so the median sits right at the root(s) in <strong>O(1)</strong>.</div>
  `;

  function insert(val) {
    if (!lo.length || val <= lo[0]) lo.push(val);
    else hi.push(val);
    lo.sort((a, b) => b - a);
    hi.sort((a, b) => a - b);
    if (lo.length > hi.length + 1) hi.push(lo.shift());
    else if (hi.length > lo.length) lo.push(hi.shift());
    lo.sort((a, b) => b - a);
    hi.sort((a, b) => a - b);
    render();
  }

  function render() {
    container.querySelector("#mh-lo").innerHTML = lo.map((v, i) => `<span class="heap-chip ${i === 0 ? "root" : ""}">${v}</span>`).join("") || "<em>empty</em>";
    container.querySelector("#mh-hi").innerHTML = hi.map((v, i) => `<span class="heap-chip hi ${i === 0 ? "root" : ""}">${v}</span>`).join("") || "<em>empty</em>";
    let med = "—";
    if (lo.length) med = lo.length > hi.length ? lo[0].toFixed(1) : ((lo[0] + hi[0]) / 2).toFixed(1);
    container.querySelector("#mh-med").textContent = `Median = ${med} (O(1) peek)`;
  }

  [5, 15, 1, 3, 8].forEach(insert);
  container.querySelector("#mh-add").addEventListener("click", () => {
    const v = parseFloat(container.querySelector("#mh-input").value);
    if (!Number.isNaN(v)) insert(v);
  });
  container.querySelector("#mh-rand").addEventListener("click", () => insert(Math.floor(Math.random() * 50) + 1));
  container.querySelector("#mh-reset").addEventListener("click", () => { lo = []; hi = []; render(); });
  return null;
}

/* ---------------- DSA 3: SLIDING WINDOW ---------------- */
function mountSlidingWindowSimulator(container) {
  const arr = [2, 3, 4, 2, 3, 6, 8, 4, 5, 12, 7, 3];
  let k = 4, idx = 0;

  container.innerHTML = `
    <div class="sim-toolbar">
      <label style="font-family:var(--font-mono);font-size:12px;color:var(--muted)">Window k=<span id="sw-kval">4</span>
        <input type="range" id="sw-k" min="2" max="6" value="4" style="vertical-align:middle;width:90px" />
      </label>
      <button class="sim-btn" id="sw-prev">← Prev</button>
      <button class="sim-btn active" id="sw-next">Slide →</button>
    </div>
    <div class="heap-row" id="sw-arr" style="margin-bottom:14px"></div>
    <div class="sim-panel" id="sw-stats"></div>
    <div class="sim-note">Matches the fraud-alert pattern (<em>value ≥ 2 × trailing median</em>): sliding reuses work instead of re-scanning <code>O(n·k)</code>.</div>
  `;

  function render() {
    const win = arr.slice(idx, idx + k);
    const sum = win.reduce((a, b) => a + b, 0);
    const sorted = [...win].sort((a, b) => a - b);
    const med = k % 2 ? sorted[Math.floor(k / 2)] : (sorted[k / 2 - 1] + sorted[k / 2]) / 2;
    const nextVal = arr[idx + k];
    const alert = nextVal !== undefined && nextVal >= 2 * med;

    container.querySelector("#sw-arr").innerHTML = arr.map((v, i) => {
      const inW = i >= idx && i < idx + k;
      const isNext = i === idx + k;
      return `<span class="heap-chip ${inW ? "root" : isNext ? (alert ? "alert" : "hi") : ""}">${v}</span>`;
    }).join("");

    container.querySelector("#sw-stats").innerHTML = `
      <strong>Window [${idx}..${idx + k - 1}]:</strong> [${win.join(", ")}]<br/>
      <code>sum = ${sum}</code> &middot; <code>max = ${sorted[sorted.length - 1]}</code> &middot; <code>median = ${med.toFixed(1)}</code><br/>
      ${nextVal !== undefined ? `Next element <code>${nextVal}</code> vs <code>2 × median = ${(2 * med).toFixed(1)}</code> → <strong style="color:${alert ? "#f87171" : "#22c55e"}">${alert ? "ALERT TRIGGERED!" : "Normal"}</strong>` : "End of stream reached."}
    `;
  }

  container.querySelector("#sw-k").addEventListener("input", (e) => {
    k = parseInt(e.target.value, 10);
    idx = Math.min(idx, arr.length - k);
    container.querySelector("#sw-kval").textContent = String(k);
    render();
  });
  container.querySelector("#sw-prev").addEventListener("click", () => { idx = Math.max(0, idx - 1); render(); });
  container.querySelector("#sw-next").addEventListener("click", () => { idx = Math.min(arr.length - k, idx + 1); render(); });
  render();
  return null;
}

/* ---------------- DATA 1: KAFKA APPEND-ONLY LOG ---------------- */
function mountKafkaLogSimulator(container) {
  let brokers = [
    { id: "B0", up: true, isr: [0, 1], leader: 0 },
    { id: "B1", up: true, isr: [0, 1, 2], leader: 1 },
    { id: "B2", up: true, isr: [1, 2], leader: 2 }
  ];
  let log = [0, 1, 2].map(() => 2);
  let consumed = [0, 0, 0];

  container.innerHTML = `
    <div class="sim-toolbar">
      <button class="sim-btn active" id="kl-prod">+ Produce Batch (6 events)</button>
      <button class="sim-btn" id="kl-cons">Consume 1 Tick</button>
      <button class="sim-btn" id="kl-kill" style="border-color:rgba(248,113,113,.5);color:#f87171">Kill Online Leader</button>
      <button class="sim-btn" id="kl-reset">Reset</button>
    </div>
    <div class="lab-brokers" id="kl-brokers"></div>
    <div class="sim-note" id="kl-note"></div>
  `;

  function render() {
    container.querySelector("#kl-brokers").innerHTML = brokers.map((b) => `
      <div class="broker-node ${b.up ? "" : "offline"}">
        <div class="broker-head"><span>${b.id}</span><span>${b.up ? `Leader P${b.leader}` : "DOWN"}</span></div>
        <div>ISR: [${b.isr.map((p) => "P" + p).join(", ")}]</div>
        <div>Log End: ${log[b.leader]} | Lag: ${Math.max(0, log[b.leader] - consumed[b.leader])}</div>
      </div>`).join("");
    const totalLag = log.reduce((s, v, i) => s + Math.max(0, v - consumed[i]), 0);
    container.querySelector("#kl-note").innerHTML = `<strong>Total Consumer-Group Lag:</strong> <code>${totalLag}</code> messages. Notice offsets advance without deleting the immutable log so new consumer groups can replay from offset 0.`;
  }

  container.querySelector("#kl-prod").addEventListener("click", () => {
    for (let i = 0; i < 6; i++) log[i % 3] += 1;
    render();
  });
  container.querySelector("#kl-cons").addEventListener("click", () => {
    for (let i = 0; i < 3; i++) if (consumed[i] < log[i]) consumed[i] += 1;
    render();
  });
  container.querySelector("#kl-kill").addEventListener("click", () => {
    const alive = brokers.filter((b) => b.up);
    if (alive.length <= 1) return;
    alive[0].up = false;
    const survivors = brokers.filter((b) => b.up);
    survivors[0].isr = [0, 1, 2];
    render();
  });
  container.querySelector("#kl-reset").addEventListener("click", () => {
    brokers = [
      { id: "B0", up: true, isr: [0, 1], leader: 0 },
      { id: "B1", up: true, isr: [0, 1, 2], leader: 1 },
      { id: "B2", up: true, isr: [1, 2], leader: 2 }
    ];
    log = [2, 2, 2]; consumed = [0, 0, 0];
    render();
  });
  render();
  return null;
}

/* ---------------- DATA 2: CONSISTENT HASHING RING ---------------- */
function mountConsistentHashSimulator(container) {
  let nodes = ["Node-A", "Node-B", "Node-C"];
  let vnodes = 3;
  const keys = Array.from({ length: 48 }, (_, i) => (i * 7.5 + 3) % 360);
  let lastAssign = null;
  const COLORS = ["#38bdf8", "#34d399", "#f59e0b", "#a78bfa", "#f472b6"];

  const hashDeg = (str) => {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (Math.abs(h) % 3600) / 10;
  };

  container.innerHTML = `
    <div class="two-col-sim">
      <svg id="ch-svg" class="sim-canvas" viewBox="0 0 340 300"></svg>
      <div class="sim-panel">
        <label>Virtual Nodes per Server: <span id="ch-vv">3</span>
          <input type="range" id="ch-v" min="1" max="8" value="3" />
        </label>
        <div class="sim-toolbar" style="margin-bottom:8px">
          <button class="sim-btn active" id="ch-add">+ Add Node</button>
          <button class="sim-btn" id="ch-rem">− Remove Node</button>
        </div>
        <div class="metric-readout" id="ch-stat"></div>
        <p style="color:var(--muted);font-size:12px;margin:0">Each key walks clockwise to the nearest virtual node. Adding a node remaps only ~<code>1/N</code> keys instead of flushing the entire cache.</p>
      </div>
    </div>
  `;

  function render() {
    const ring = [];
    nodes.forEach((n, ni) => {
      for (let v = 0; v < vnodes; v++) ring.push({ deg: hashDeg(`${n}#${v}`), node: n, color: COLORS[ni % COLORS.length] });
    });
    ring.sort((a, b) => a.deg - b.deg);

    const assign = keys.map((kd) => ring.find((r) => r.deg >= kd) || ring[0]);
    let moved = 0;
    if (lastAssign) assign.forEach((a, i) => { if (a.node !== lastAssign[i].node) moved++; });
    const pct = lastAssign ? Math.round((moved / keys.length) * 100) : 0;
    lastAssign = assign;

    const cx = 170, cy = 150, R = 108;
    const pt = (deg, rad) => {
      const a = ((deg - 90) * Math.PI) / 180;
      return [cx + Math.cos(a) * rad, cy + Math.sin(a) * rad];
    };

    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(148,163,184,0.28)" stroke-width="3" />`;
    keys.forEach((kd, i) => {
      const [x, y] = pt(kd, R - 13);
      s += `<circle cx="${x}" cy="${y}" r="3.2" fill="${assign[i].color}" opacity="0.85" />`;
    });
    ring.forEach((r) => {
      const [x, y] = pt(r.deg, R);
      s += `<circle cx="${x}" cy="${y}" r="7" fill="${r.color}" stroke="#0f172a" stroke-width="2" />`;
    });
    s += `<text x="${cx}" y="${cy}" text-anchor="middle" fill="#cbd5e1" font-family="JetBrains Mono" font-size="12">${nodes.length} nodes</text>`;
    s += `<text x="${cx}" y="${cy + 16}" text-anchor="middle" fill="#94a3b8" font-family="JetBrains Mono" font-size="10">${ring.length} vnodes</text>`;

    container.querySelector("#ch-svg").innerHTML = s;
    container.querySelector("#ch-stat").textContent = `Keys moved on last change: ${moved}/${keys.length} (${pct}%)`;
  }

  container.querySelector("#ch-v").addEventListener("input", (e) => {
    vnodes = parseInt(e.target.value, 10);
    container.querySelector("#ch-vv").textContent = String(vnodes);
    render();
  });
  container.querySelector("#ch-add").addEventListener("click", () => {
    if (nodes.length >= 5) return;
    nodes.push(`Node-${String.fromCharCode(65 + nodes.length)}`);
    render();
  });
  container.querySelector("#ch-rem").addEventListener("click", () => {
    if (nodes.length <= 1) return;
    nodes.pop();
    render();
  });
  render();
  return null;
}

/* ---------------- DB 1: LSM-TREE VS B+TREE ---------------- */
function mountLsmBtreeSimulator(container) {
  let mem = [], l0 = [], l1 = [];
  let writes = 0, btreeIO = 0, lsmIO = 0, compactions = 0;

  container.innerHTML = `
    <div class="sim-toolbar">
      <button class="sim-btn active" id="lb-write">+ Write Key (×4)</button>
      <button class="sim-btn" id="lb-compact">Run Compaction</button>
      <button class="sim-btn" id="lb-reset">Reset</button>
      <span class="metric-readout" id="lb-stat" style="margin:0 0 0 auto"></span>
    </div>
    <div class="two-col-sim">
      <div class="sim-panel">
        <h4 style="margin:0 0 6px;color:#38bdf8;font-family:var(--font-mono);font-size:12px">LSM-Tree (RocksDB / Cassandra)</h4>
        <div id="lb-lsm" style="font-family:var(--font-mono);font-size:12px;color:var(--muted)"></div>
      </div>
      <div class="sim-panel">
        <h4 style="margin:0 0 6px;color:#f59e0b;font-family:var(--font-mono);font-size:12px">RUM Conjecture Comparison</h4>
        <div id="lb-rum" class="vec-bars"></div>
      </div>
    </div>
    <div class="sim-note">LSM appends sequentially to <code>MemTable</code> (low write amp) and flushes immutable SSTables; B+Tree rewrites random 4KB–16KB pages in-place (low read amp, higher write amp).</div>
  `;

  function render() {
    const readAmpLsm = Math.min(100, 15 + l0.length * 22 + l1.length * 8);
    const writeAmpLsm = writes ? Math.round((lsmIO / writes) * 18) : 10;
    const writeAmpBt = writes ? Math.round((btreeIO / writes) * 18) : 10;

    container.querySelector("#lb-lsm").innerHTML = `
      <div><strong>MemTable (RAM):</strong> [${mem.join(", ") || "empty"}] (${mem.length}/4)</div>
      <div style="margin-top:6px"><strong>L0 SSTables:</strong> ${l0.length} file(s) ${l0.map(() => "▤").join(" ")}</div>
      <div style="margin-top:6px"><strong>L1 Compacted:</strong> ${l1.length} file(s) ${l1.map(() => "▦").join(" ")}</div>
      <div style="margin-top:6px">Compactions: <code>${compactions}</code></div>
    `;

    container.querySelector("#lb-rum").innerHTML = `
      <div class="vec-row" style="grid-template-columns:110px 1fr 40px"><span>LSM Write Amp</span><div class="vec-track"><div class="vec-fill" style="width:${Math.min(100, writeAmpLsm)}%;background:#22c55e"></div></div><span>Low</span></div>
      <div class="vec-row" style="grid-template-columns:110px 1fr 40px"><span>B+Tree Write</span><div class="vec-track"><div class="vec-fill" style="width:${Math.min(100, writeAmpBt)}%;background:#f87171"></div></div><span>High</span></div>
      <div class="vec-row" style="grid-template-columns:110px 1fr 40px"><span>LSM Read Amp</span><div class="vec-track"><div class="vec-fill" style="width:${readAmpLsm}%;background:#f59e0b"></div></div><span>${l0.length + l1.length} lvl</span></div>
      <div class="vec-row" style="grid-template-columns:110px 1fr 40px"><span>B+Tree Read</span><div class="vec-track"><div class="vec-fill" style="width:24%;background:#38bdf8"></div></div><span>O(log)</span></div>
    `;
    container.querySelector("#lb-stat").textContent = `Writes: ${writes}`;
  }

  container.querySelector("#lb-write").addEventListener("click", () => {
    for (let i = 0; i < 4; i++) {
      writes++;
      mem.push(`k${writes}`);
      lsmIO += 1;
      btreeIO += 4; // in-place page rewrite + WAL
      if (mem.length >= 4) { l0.push([...mem]); mem = []; lsmIO += 1; }
    }
    render();
  });
  container.querySelector("#lb-compact").addEventListener("click", () => {
    if (!l0.length) return;
    l1.push(l0.flat());
    l0 = [];
    compactions++;
    lsmIO += 2;
    render();
  });
  container.querySelector("#lb-reset").addEventListener("click", () => {
    mem = []; l0 = []; l1 = []; writes = 0; btreeIO = 0; lsmIO = 0; compactions = 0; render();
  });
  render();
  return null;
}

/* ---------------- DB 2: MVCC SNAPSHOT ISOLATION ---------------- */
function mountMvccSimulator(container) {
  let txSeq = 100;
  let versions = [{ tx: 95, val: 500, xmax: null }];
  let txA = null;

  container.innerHTML = `
    <div class="sim-toolbar">
      <button class="sim-btn active" id="mv-start">1. Begin TxA (Snapshot)</button>
      <button class="sim-btn" id="mv-write">2. TxB Updates → +100</button>
      <button class="sim-btn" id="mv-read">3. TxA Reads</button>
      <button class="sim-btn" id="mv-reset">Reset</button>
    </div>
    <div class="sim-panel" id="mv-rows" style="margin-bottom:10px"></div>
    <div class="sim-note" id="mv-out">Start <strong>TxA</strong> to capture a snapshot, update with <strong>TxB</strong>, then observe how <strong>TxA</strong> never sees uncommitted or post-snapshot versions — zero read locks!</div>
  `;

  function render(msg) {
    container.querySelector("#mv-rows").innerHTML = versions.map((v) =>
      `<div style="font-family:var(--font-mono);font-size:12px;margin-bottom:4px">balance = <strong>$${v.val}</strong> &middot; <code>xmin=${v.tx}</code> &middot; <code>xmax=${v.xmax ?? "∞"}</code> ${txA !== null && v.tx <= txA && (v.xmax === null || v.xmax > txA) ? '<span style="color:#22c55e">← visible to TxA</span>' : ""}</div>`
    ).join("");
    if (msg) container.querySelector("#mv-out").innerHTML = msg;
  }

  container.querySelector("#mv-start").addEventListener("click", () => {
    txA = ++txSeq;
    render(`<strong>TxA started</strong> with snapshot ID <code>tx=${txA}</code>.`);
  });
  container.querySelector("#mv-write").addEventListener("click", () => {
    const wid = ++txSeq;
    const prev = versions[versions.length - 1];
    prev.xmax = wid;
    versions.push({ tx: wid, val: prev.val + 100, xmax: null });
    render(`<strong>TxB (${wid}) committed</strong> new row version <code>$${prev.val + 100}</code> without blocking TxA.`);
  });
  container.querySelector("#mv-read").addEventListener("click", () => {
    if (txA === null) { render("Click <strong>Begin TxA</strong> first to capture a snapshot."); return; }
    const vis = versions.find((v) => v.tx <= txA && (v.xmax === null || v.xmax > txA));
    render(`<strong>TxA (${txA}) reads:</strong> <code>$${vis?.val}</code> (snapshot isolation ignores newer writes by TxB!).`);
  });
  container.querySelector("#mv-reset").addEventListener("click", () => {
    txSeq = 100; versions = [{ tx: 95, val: 500, xmax: null }]; txA = null;
    render("Reset to initial version <code>$500 (xmin=95)</code>.");
  });
  render();
  return null;
}

/* ---------------- NET 1: TCP + TLS 1.3 + QUIC HANDSHAKE ---------------- */
function mountTcpTlsSimulator(container) {
  let rtt = 80;
  let proto = "quic1";
  const STACKS = {
    tls12: { label: "HTTP/2 + TLS 1.2 + TCP", rtts: 3, steps: ["TCP SYN → SYN-ACK (1 RTT)", "TLS 1.2 ClientHello → ServerHello/Cert (1 RTT)", "Key Exchange + Finished (1 RTT)", "HTTP Request Data"] },
    tls13: { label: "HTTP/2 + TLS 1.3 + TCP", rtts: 2, steps: ["TCP SYN → SYN-ACK (1 RTT)", "TLS 1.3 ClientHello + KeyShare → Cert/Finished (1 RTT)", "HTTP Request Data"] },
    quic1: { label: "HTTP/3 + QUIC + TLS 1.3 (New)", rtts: 1, steps: ["QUIC Initial + TLS 1.3 KeyShare → Cert/Finished (1 RTT)", "HTTP/3 Request Data"] },
    quic0: { label: "HTTP/3 + QUIC 0-RTT (Resumed)", rtts: 0, steps: ["PSK + Early HTTP/3 Request Data (0 RTT — idempotent GET only!)"] }
  };

  container.innerHTML = `
    <div class="sim-toolbar">
      <select class="sim-select" id="tt-proto">
        <option value="tls12">HTTP/2 + TLS 1.2 + TCP (3 RTT)</option>
        <option value="tls13">HTTP/2 + TLS 1.3 + TCP (2 RTT)</option>
        <option value="quic1" selected>HTTP/3 + QUIC + TLS 1.3 (1 RTT)</option>
        <option value="quic0">HTTP/3 + QUIC 0-RTT Resumption (0 RTT)</option>
      </select>
      <label style="font-family:var(--font-mono);font-size:12px;color:var(--muted)">Network RTT: <span id="tt-rv">80</span> ms
        <input type="range" id="tt-r" min="15" max="250" step="5" value="80" style="vertical-align:middle;width:110px" />
      </label>
    </div>
    <div class="sim-panel" id="tt-bars" style="margin-bottom:12px"></div>
    <div class="sim-note" id="tt-steps"></div>
  `;

  function render() {
    const bars = Object.entries(STACKS).map(([k, s]) => {
      const ms = s.rtts * rtt;
      const pct = Math.max(4, Math.round((ms / (3 * rtt)) * 100));
      return `<div class="vec-row" style="grid-template-columns:210px 1fr 64px"><span>${k === proto ? "▸ " : ""}${s.label}</span><div class="vec-track"><div class="vec-fill" style="width:${pct}%;background:${k === proto ? "#f472b6" : "#475569"}"></div></div><span>${ms} ms</span></div>`;
    }).join("");
    container.querySelector("#tt-bars").innerHTML = `<div class="vec-bars">${bars}</div>`;
    const cur = STACKS[proto];
    container.querySelector("#tt-steps").innerHTML = `<strong>${cur.label} (${cur.rtts * rtt} ms handshake):</strong><ol style="margin:6px 0 0;padding-left:18px">${cur.steps.map((x) => `<li>${x}</li>`).join("")}</ol>`;
  }

  container.querySelector("#tt-proto").addEventListener("change", (e) => { proto = e.target.value; render(); });
  container.querySelector("#tt-r").addEventListener("input", (e) => {
    rtt = parseInt(e.target.value, 10);
    container.querySelector("#tt-rv").textContent = String(rtt);
    render();
  });
  render();
  return null;
}

/* ---------------- NET 2: DNS + TOKEN BUCKET RATE LIMITER ---------------- */
function mountDnsLbSimulator(container) {
  let tokens = 8, cap = 8, ok = 0, dropped = 0;

  container.innerHTML = `
    <div class="sim-toolbar">
      <button class="sim-btn active" id="dl-norm">Send Normal (2 req)</button>
      <button class="sim-btn" id="dl-ddos" style="border-color:rgba(248,113,113,.5);color:#f87171">DDoS Burst (12 req)</button>
      <button class="sim-btn" id="dl-refill">Refill +4 Tokens</button>
    </div>
    <div class="two-col-sim">
      <div class="sim-panel">
        <h4 style="margin:0 0 6px;color:#f472b6;font-family:var(--font-mono);font-size:12px">Recursive DNS Lookup</h4>
        <ol style="margin:0;padding-left:18px;font-size:12px;color:var(--muted)">
          <li>Client checks OS/Browser DNS cache</li>
          <li>Resolver → Root (<code>.</code>) → TLD (<code>.com</code>)</li>
          <li>Authoritative NS returns Anycast Edge IP (TTL-cached)</li>
        </ol>
      </div>
      <div class="sim-panel" id="dl-tb"></div>
    </div>
  `;

  function send(n) {
    for (let i = 0; i < n; i++) {
      if (tokens > 0) { tokens--; ok++; } else { dropped++; }
    }
    render();
  }

  function render() {
    container.querySelector("#dl-tb").innerHTML = `
      <h4 style="margin:0 0 6px;color:#38bdf8;font-family:var(--font-mono);font-size:12px">L7 Token Bucket (cap=${cap})</h4>
      <div style="font-family:var(--font-mono);font-size:13px;margin-bottom:6px">${"● ".repeat(tokens)}${"○ ".repeat(cap - tokens)}</div>
      <div style="font-family:var(--font-mono);font-size:12px">200 OK: <strong style="color:#22c55e">${ok}</strong> &middot; 429 Dropped: <strong style="color:#f87171">${dropped}</strong></div>
    `;
  }

  container.querySelector("#dl-norm").addEventListener("click", () => send(2));
  container.querySelector("#dl-ddos").addEventListener("click", () => send(12));
  container.querySelector("#dl-refill").addEventListener("click", () => { tokens = Math.min(cap, tokens + 4); render(); });
  render();
  return null;
}

/* ---------------- CACHE 1: LRU + BLOOM FILTER ---------------- */
function mountLruBloomSimulator(container) {
  const CAP = 4;
  let lru = [];
  let hits = 0, misses = 0;
  const bits = new Array(16).fill(0);
  const hashes = (k) => {
    let s = 0;
    for (let i = 0; i < k.length; i++) s += k.charCodeAt(i) * (i + 3);
    return [s % 16, (s * 7 + 5) % 16];
  };

  container.innerHTML = `
    <div class="sim-toolbar">
      ${["A", "B", "C", "D", "E", "F"].map((k) => `<button class="sim-btn" data-k="${k}">GET ${k}</button>`).join("")}
      <button class="sim-btn" id="lb-clr">Clear</button>
    </div>
    <div class="two-col-sim">
      <div class="sim-panel">
        <h4 style="margin:0 0 6px;color:#fbbf24;font-family:var(--font-mono);font-size:12px">LRU Cache (MRU → LRU, cap=${CAP})</h4>
        <div class="heap-row" id="lru-row"></div>
        <div class="metric-readout" id="lru-stat"></div>
      </div>
      <div class="sim-panel">
        <h4 style="margin:0 0 6px;color:#38bdf8;font-family:var(--font-mono);font-size:12px">Bloom Filter (16-bit, k=2 hashes)</h4>
        <div class="heap-row" id="bf-bits"></div>
        <div style="font-size:11.5px;color:var(--muted);margin-top:6px">If any hash bit is <code>0</code> → <strong>definitely absent</strong> (0% false negatives).</div>
      </div>
    </div>
  `;

  function access(k) {
    const idx = lru.indexOf(k);
    if (idx !== -1) { hits++; lru.splice(idx, 1); }
    else { misses++; if (lru.length >= CAP) lru.pop(); }
    lru.unshift(k);
    hashes(k).forEach((b) => (bits[b] = 1));
    render();
  }

  function render() {
    container.querySelector("#lru-row").innerHTML = lru.map((k, i) => `<span class="heap-chip ${i === 0 ? "root" : ""}">${k}</span>`).join("") || "<em>empty</em>";
    const total = hits + misses || 1;
    container.querySelector("#lru-stat").textContent = `Hits: ${hits} | Misses: ${misses} | Hit Rate: ${Math.round((hits / total) * 100)}%`;
    container.querySelector("#bf-bits").innerHTML = bits.map((b, i) => `<span class="heap-chip ${b ? "root" : ""}" style="min-width:24px;padding:3px 4px;font-size:10px" title="bit ${i}">${b}</span>`).join("");
  }

  container.querySelectorAll("[data-k]").forEach((btn) => btn.addEventListener("click", () => access(btn.getAttribute("data-k"))));
  container.querySelector("#lb-clr").addEventListener("click", () => { lru = []; hits = 0; misses = 0; bits.fill(0); render(); });
  render();
  return null;
}

/* ---------------- CACHE 2: WRITE POLICIES & THUNDERING HERD ---------------- */
function mountWritePolicySimulator(container) {
  let policy = "aside";
  let coalesce = true;
  let dbHits = 0, lastLat = 0;

  container.innerHTML = `
    <div class="sim-toolbar">
      <select class="sim-select" id="wp-pol">
        <option value="aside">Cache-Aside (Lazy Load)</option>
        <option value="through">Write-Through (Sync)</option>
        <option value="back">Write-Back (Async Dirty Flush)</option>
      </select>
      <label class="val-check" style="font-family:var(--font-mono);font-size:12px;color:var(--muted)"><input type="checkbox" id="wp-coal" checked /> Request Coalescing (Singleflight)</label>
      <button class="sim-btn active" id="wp-herd">Simulate 50-Req Cache Stampede</button>
      <button class="sim-btn" id="wp-write">Simulate Write</button>
    </div>
    <div class="sim-panel" id="wp-out"></div>
  `;

  function render(note) {
    const info = {
      aside: "Read miss hits DB & populates cache. Invalidate (delete) on write to prevent stale races.",
      through: "Writes update Cache + DB synchronously (~18 ms). Strong freshness, higher write latency.",
      back: "Writes hit Cache only (~1 ms) and flush async. Fast throughput; dirty-page loss risk if cache crashes."
    }[policy];
    container.querySelector("#wp-out").innerHTML = `
      <div class="metric-readout">Cumulative DB Queries: ${dbHits} | Last Op Latency: ${lastLat} ms</div>
      <div style="font-size:12.5px;color:var(--muted)">${note || info}</div>
    `;
  }

  container.querySelector("#wp-pol").addEventListener("change", (e) => { policy = e.target.value; render(); });
  container.querySelector("#wp-coal").addEventListener("change", (e) => { coalesce = e.target.checked; });
  container.querySelector("#wp-herd").addEventListener("click", () => {
    const added = coalesce ? 1 : 50;
    dbHits += added;
    lastLat = coalesce ? 14 : 185;
    render(`<strong>Stampede result:</strong> ${coalesce ? "Singleflight coalesced 50 misses into <strong>1 DB query</strong>!" : "Without coalescing, all <strong>50 misses slammed the DB</strong> simultaneously!"}`);
  });
  container.querySelector("#wp-write").addEventListener("click", () => {
    if (policy === "through") { dbHits += 1; lastLat = 18; }
    else if (policy === "aside") { dbHits += 1; lastLat = 12; }
    else { lastLat = 1; }
    render(`Write executed via <strong>${policy}</strong> (${lastLat} ms).`);
  });
  render();
  return null;
}
