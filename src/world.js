// Extensible Multi-Track CS-Drive World Registry
// Tracks: AI & ML (live), DSA, Data-Intensive, Databases, Networking, Caching.
// Add a new track or station simply by appending to TRACKS below.

export const WORLD_WIDTH = 2200;
export const WORLD_HEIGHT = 1500;

export const TRACKS = [
  {
    id: "ai",
    name: "AI & ML",
    short: "AI & ML",
    color: "#38bdf8",
    status: "live",
    subtitle: "Vision, LLMs, RAG, Classical ML & Optimization",
    districts: [
      { id: "vision", name: "Vision District", color: "#38bdf8", x: 180, y: 150, w: 620, h: 480 },
      { id: "llm", name: "Sequence & LLM District", color: "#a78bfa", x: 1260, y: 150, w: 760, h: 480 },
      { id: "classic", name: "Classical ML District", color: "#34d399", x: 180, y: 840, w: 660, h: 480 },
      { id: "opt", name: "Deep Learning & Optimization", color: "#f59e0b", x: 1260, y: 840, w: 760, h: 480 }
    ],
    stations: [
      {
        id: "cnn",
        title: "CNN Vision Pipeline",
        short: "CNN",
        district: "Vision District",
        color: "#38bdf8",
        status: "live",
        x: 490,
        y: 390,
        radius: 88,
        summary: "Draw an 8x8 image and watch Conv 3x3 -> ReLU -> MaxPool -> Flatten Vector -> Softmax step by step."
      },
      {
        id: "transformer",
        title: "Transformer Self-Attention",
        short: "Transformer",
        district: "Sequence & LLM District",
        color: "#a78bfa",
        status: "live",
        x: 1460,
        y: 380,
        radius: 88,
        summary: "Click any Query token to inspect exact Q*K^T attention arcs, heatmap matrix, and weighted context sum."
      },
      {
        id: "rag",
        title: "Hybrid RAG Pipeline",
        short: "RAG",
        district: "Sequence & LLM District",
        color: "#c084fc",
        status: "live",
        x: 1820,
        y: 440,
        radius: 84,
        summary: "Toggle Dense, Lexical BM25, RRF Fusion, and Reranker to watch retrieval rankings shift live."
      },
      {
        id: "kmeans",
        title: "K-Means Clustering",
        short: "K-Means",
        district: "Classical ML District",
        color: "#34d399",
        status: "live",
        x: 490,
        y: 1080,
        radius: 86,
        summary: "Step through Assign and Update Centroid iterations with adjustable K and live inertia convergence."
      },
      {
        id: "gd",
        title: "Gradient Descent Landscape",
        short: "Grad Descent",
        district: "Deep Learning & Optimization",
        color: "#f59e0b",
        status: "live",
        x: 1470,
        y: 1080,
        radius: 86,
        summary: "Click anywhere on a loss contour map to drop a point and compare SGD, Momentum, and Adam."
      },
      {
        id: "mlp",
        title: "MLP Forward Pass",
        short: "MLP",
        district: "Deep Learning & Optimization",
        color: "#fb923c",
        status: "live",
        x: 1820,
        y: 1080,
        radius: 84,
        summary: "Adjust input sliders and watch weighted sums z = w*x + b and activations flow across a 2->3->2 network."
      }
    ]
  },
  {
    id: "dsa",
    name: "DSA & Algorithms",
    short: "DSA",
    color: "#34d399",
    status: "soon",
    subtitle: "Graphs, Heaps, Trees, Dynamic Programming",
    districts: [
      { id: "graphs", name: "Graph District", color: "#34d399", x: 240, y: 200, w: 660, h: 430 },
      { id: "trees", name: "Trees & Heaps", color: "#2dd4bf", x: 1280, y: 200, w: 660, h: 430 },
      { id: "dp", name: "DP & Sliding Window", color: "#4ade80", x: 740, y: 900, w: 720, h: 390 }
    ],
    stations: [
      { id: "dijkstra", title: "Dijkstra & A* Pathfinding", short: "Dijkstra/A*", district: "Graph District", color: "#34d399", status: "planned", x: 570, y: 410, radius: 86, summary: "Planned: draw walls on a grid and race BFS, Dijkstra, and A* step by step with priority-queue inspection." },
      { id: "median-heap", title: "Running Median (Two Heaps)", short: "Two Heaps", district: "Trees & Heaps", color: "#2dd4bf", status: "planned", x: 1610, y: 410, radius: 86, summary: "Planned: stream numbers into balanced max-heap/min-heap trees and watch O(log n) rebalancing live." },
      { id: "sliding-window", title: "Sliding Window & DP Table", short: "Window / DP", district: "DP & Sliding Window", color: "#4ade80", status: "planned", x: 1100, y: 1095, radius: 88, summary: "Planned: step through memoization tables and optimal subarray windows with state transitions highlighted." }
    ]
  },
  {
    id: "data",
    name: "Data-Intensive Systems",
    short: "Data Systems",
    color: "#f59e0b",
    status: "soon",
    subtitle: "Consistent Hashing, Raft, Event Logs & Partitioning",
    districts: [
      { id: "stream", name: "Streaming & Logs", color: "#f59e0b", x: 240, y: 210, w: 680, h: 420 },
      { id: "consensus", name: "Consensus & Sharding", color: "#fb923c", x: 1260, y: 210, w: 680, h: 420 }
    ],
    stations: [
      { id: "kafka-log", title: "Append-Only Event Log", short: "Kafka Log", district: "Streaming & Logs", color: "#f59e0b", status: "planned", x: 580, y: 420, radius: 88, summary: "Planned: partition assignment, consumer-group offset lag, ISR replication, and leader failover simulation." },
      { id: "consistent-hash", title: "Consistent Hashing Ring", short: "Hash Ring", district: "Consensus & Sharding", color: "#fb923c", status: "planned", x: 1600, y: 420, radius: 88, summary: "Planned: add/remove nodes with virtual nodes (vnodes) and watch minimal key remapping across the ring." }
    ]
  },
  {
    id: "db",
    name: "Databases & Storage",
    short: "Databases",
    color: "#60a5fa",
    status: "soon",
    subtitle: "B+Trees, LSM-Trees, MVCC, WAL & Query Plans",
    districts: [
      { id: "storage", name: "Storage Engines", color: "#60a5fa", x: 240, y: 220, w: 680, h: 420 },
      { id: "tx", name: "Transactions & Plans", color: "#818cf8", x: 1260, y: 220, w: 680, h: 420 }
    ],
    stations: [
      { id: "lsm-btree", title: "LSM-Tree vs B+Tree", short: "LSM / B+Tree", district: "Storage Engines", color: "#60a5fa", status: "planned", x: 580, y: 430, radius: 88, summary: "Planned: compare write amplification, MemTable flushing, SSTable compaction, and B+Tree page splits." },
      { id: "mvcc", title: "MVCC & Query Execution", short: "MVCC / Plan", district: "Transactions & Plans", color: "#818cf8", status: "planned", x: 1600, y: 430, radius: 88, summary: "Planned: run concurrent read/write transactions under Snapshot Isolation and inspect Volcano query operators." }
    ]
  },
  {
    id: "net",
    name: "Networking",
    short: "Networking",
    color: "#f472b6",
    status: "soon",
    subtitle: "TCP/UDP, TLS 1.3, DNS, HTTP/3 & Load Balancers",
    districts: [
      { id: "transport", name: "Transport & Handshakes", color: "#f472b6", x: 240, y: 220, w: 680, h: 420 },
      { id: "edge", name: "DNS, CDN & Edge", color: "#e879f9", x: 1260, y: 220, w: 680, h: 420 }
    ],
    stations: [
      { id: "tcp-tls", title: "TCP + TLS 1.3 Handshake", short: "TCP / TLS", district: "Transport & Handshakes", color: "#f472b6", status: "planned", x: 580, y: 430, radius: 88, summary: "Planned: packet-by-packet sequence diagram comparing HTTP/1.1, HTTP/2, and QUIC/HTTP/3 RTT latency." },
      { id: "dns-lb", title: "DNS & L7 Load Balancing", short: "DNS / LB", district: "DNS, CDN & Edge", color: "#e879f9", status: "planned", x: 1600, y: 430, radius: 88, summary: "Planned: trace recursive DNS resolution, Anycast routing, and rate-limiter token buckets under DDoS spikes." }
    ]
  },
  {
    id: "cache",
    name: "Caching & Core Concepts",
    short: "Caching",
    color: "#fbbf24",
    status: "soon",
    subtitle: "LRU/LFU, Bloom Filters, Write Policies & Concurrency",
    districts: [
      { id: "eviction", name: "Eviction & Filters", color: "#fbbf24", x: 240, y: 220, w: 680, h: 420 },
      { id: "policies", name: "Write Policies & Locks", color: "#f97316", x: 1260, y: 220, w: 680, h: 420 }
    ],
    stations: [
      { id: "lru-lfu", title: "LRU / LFU & Bloom Filter", short: "LRU / Bloom", district: "Eviction & Filters", color: "#fbbf24", status: "planned", x: 580, y: 430, radius: 88, summary: "Planned: send live GET/PUT key streams to compare hit rates, doubly-linked list pointers, and false positives." },
      { id: "write-pol", title: "Write-Through vs Write-Back", short: "Cache Policy", district: "Write Policies & Locks", color: "#f97316", status: "planned", x: 1600, y: 430, radius: 88, summary: "Planned: simulate cache-aside, thundering herd coalescing, and write-back dirty-page flush trade-offs." }
    ]
  }
];

export const ROADS = [
  { x1: 1100, y1: 120, x2: 1100, y2: 1380, width: 92 },
  { x1: 180, y1: 735, x2: 2020, y2: 735, width: 92 },
  { x1: 490, y1: 390, x2: 490, y2: 1080, width: 54 },
  { x1: 1465, y1: 380, x2: 1465, y2: 1080, width: 54 },
  { x1: 1465, y1: 410, x2: 1820, y2: 440, width: 46 },
  { x1: 1470, y1: 1080, x2: 1820, y2: 1080, width: 46 },
  { x1: 490, y1: 390, x2: 1100, y2: 390, width: 50 },
  { x1: 1100, y1: 390, x2: 1460, y2: 380, width: 50 },
  { x1: 490, y1: 1080, x2: 1100, y2: 1080, width: 50 },
  { x1: 1100, y1: 1080, x2: 1470, y2: 1080, width: 50 }
];

export function createCar() {
  return {
    x: 1100,
    y: 735,
    angle: -Math.PI / 2,
    speed: 0,
    trail: []
  };
}

export function stepCarPhysics(car, keys, autopilotTarget, dt) {
  const boost = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 1.55 : 1.0;
  const maxSpeed = 320 * boost;
  const accel = 520 * boost;
  const turnRate = 3.1;

  const manual =
    keys.has("KeyW") || keys.has("ArrowUp") ||
    keys.has("KeyS") || keys.has("ArrowDown") ||
    keys.has("KeyA") || keys.has("ArrowLeft") ||
    keys.has("KeyD") || keys.has("ArrowRight");

  let nextAutopilot = autopilotTarget;
  if (manual) {
    nextAutopilot = null;
    const throttle =
      (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) -
      (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
    const steer =
      (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) -
      (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);

    if (throttle !== 0) {
      car.speed += throttle * accel * dt;
    } else {
      car.speed *= Math.pow(0.08, dt);
    }
    car.speed = Math.max(-maxSpeed * 0.55, Math.min(maxSpeed, car.speed));

    const speedFactor = Math.min(1, Math.abs(car.speed) / 80);
    const dir = car.speed >= 0 ? 1 : -1;
    car.angle += steer * turnRate * (0.35 + 0.65 * speedFactor) * dir * dt;
  } else if (autopilotTarget) {
    const dx = autopilotTarget.x - car.x;
    const dy = autopilotTarget.y - car.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 48) {
      car.speed *= Math.pow(0.02, dt);
      nextAutopilot = null;
    } else {
      const targetAngle = Math.atan2(dy, dx);
      let diff = targetAngle - car.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      car.angle += Math.max(-4.5 * dt, Math.min(4.5 * dt, diff));
      const desiredSpeed = Math.min(390, Math.max(120, dist * 1.9));
      car.speed += (desiredSpeed - car.speed) * Math.min(1, dt * 4);
    }
  } else {
    car.speed *= Math.pow(0.06, dt);
    if (Math.abs(car.speed) < 3) car.speed = 0;
  }

  car.x += Math.cos(car.angle) * car.speed * dt;
  car.y += Math.sin(car.angle) * car.speed * dt;
  car.x = Math.max(60, Math.min(WORLD_WIDTH - 60, car.x));
  car.y = Math.max(60, Math.min(WORLD_HEIGHT - 60, car.y));

  if (Math.abs(car.speed) > 40) {
    car.trail.push({ x: car.x, y: car.y, alpha: 0.55 });
    if (car.trail.length > 36) car.trail.shift();
  }
  for (const pt of car.trail) pt.alpha *= Math.pow(0.18, dt);

  return nextAutopilot;
}

export function findNearestStation(car, track) {
  let best = null;
  let bestDist = Infinity;
  for (const st of track.stations) {
    const d = Math.hypot(st.x - car.x, st.y - car.y);
    if (d <= st.radius + 32 && d < bestDist) {
      best = st;
      bestDist = d;
    }
  }
  return best;
}

export function renderWorld(ctx, viewW, viewH, car, track, activeStation, explored, timeSec) {
  ctx.save();
  ctx.fillStyle = "#070d19";
  ctx.fillRect(0, 0, viewW, viewH);

  const camX = car.x - viewW / 2;
  const camY = car.y - viewH / 2;
  ctx.translate(-camX, -camY);

  // Blueprint grid tinted subtly to current track
  ctx.strokeStyle = `${track.color}12`;
  ctx.lineWidth = 1;
  const grid = 60;
  const startX = Math.floor(Math.max(0, camX) / grid) * grid;
  const endX = Math.min(WORLD_WIDTH, camX + viewW + grid);
  const startY = Math.floor(Math.max(0, camY) / grid) * grid;
  const endY = Math.min(WORLD_HEIGHT, camY + viewH + grid);
  ctx.beginPath();
  for (let x = startX; x <= endX; x += grid) {
    ctx.moveTo(x, startY);
    ctx.lineTo(x, endY);
  }
  for (let y = startY; y <= endY; y += grid) {
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
  }
  ctx.stroke();

  ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, WORLD_WIDTH - 64, WORLD_HEIGHT - 64);

  // Districts for active track
  for (const d of track.districts) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    ctx.strokeStyle = `${d.color}44`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(d.x, d.y, d.w, d.h, 24);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = d.color;
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(d.name.toUpperCase(), d.x + 22, d.y + 32);
  }

  // Roads
  for (const r of ROADS) {
    ctx.strokeStyle = "#162033";
    ctx.lineWidth = r.width;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(r.x1, r.y1);
    ctx.lineTo(r.x2, r.y2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 16]);
    ctx.beginPath();
    ctx.moveTo(r.x1, r.y1);
    ctx.lineTo(r.x2, r.y2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Spawn hub marker
  ctx.fillStyle = `${track.color}22`;
  ctx.beginPath();
  ctx.arc(1100, 735, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(226, 232, 240, 0.72)";
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.textAlign = "center";
  ctx.fillText(`${track.short.toUpperCase()} HUB`, 1100, 739);

  // Stations
  for (const st of track.stations) {
    const isNear = activeStation && activeStation.id === st.id;
    const isDone = explored.has(st.id);
    const pulse = isNear ? 1 + Math.sin(timeSec * 5) * 0.06 : 1;

    ctx.strokeStyle = isNear ? st.color : `${st.color}66`;
    ctx.fillStyle = isNear ? `${st.color}24` : `${st.color}0d`;
    ctx.lineWidth = isNear ? 3 : 2;
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.radius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = st.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(st.x, st.y, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = '700 11.5px "Inter", sans-serif';
    ctx.fillText(st.short, st.x, st.y + 4);

    ctx.fillStyle = st.status === "planned" ? "#94a3b8" : isDone ? "#22c55e" : st.color;
    ctx.font = '600 10.5px "JetBrains Mono", monospace';
    const caption =
      st.status === "planned"
        ? "ROADMAP PREVIEW"
        : isDone
          ? "✓ EXPLORED"
          : "ENTER TO SIMULATE";
    ctx.fillText(caption, st.x, st.y + st.radius + 18);
  }
  ctx.textAlign = "left";

  // Tire glow trail tinted to current track
  for (const pt of car.trail) {
    ctx.fillStyle = `${track.color}${Math.round(pt.alpha * 90).toString(16).padStart(2, "0")}`;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Player Electric Rover
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);

  const cone = ctx.createRadialGradient(18, 0, 4, 48, 0, 68);
  cone.addColorStop(0, `${track.color}55`);
  cone.addColorStop(1, `${track.color}00`);
  ctx.fillStyle = cone;
  ctx.beginPath();
  ctx.moveTo(14, -10);
  ctx.lineTo(90, -34);
  ctx.lineTo(90, 34);
  ctx.lineTo(14, 10);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = track.color;
  ctx.strokeStyle = "#f8fafc";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-22, -13, 44, 26, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#0b1120";
  ctx.beginPath();
  ctx.roundRect(-2, -9, 14, 18, 4);
  ctx.fill();

  ctx.fillStyle = "#f43f5e";
  ctx.fillRect(-23, -8, 3, 5);
  ctx.fillRect(-23, 3, 3, 5);
  ctx.restore();

  ctx.restore();
}
