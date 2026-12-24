# CS-Drive — Drive Through Computer Science

An interactive, multi-track 2D campus where you pick a **CS Track** from the left-hand panel, drive around with `WASD` / Arrow keys (or click any station to **autopilot**), and hit **`Enter`** to launch live, step-by-step visual simulators.

> Zero build step required — pure HTML, CSS, ES Modules, and Canvas/SVG for instant loading and GitHub Pages deployment.

## Tracks

| Track | Status | Stations |
| :--- | :---: | :--- |
| **AI & ML** | **Live (6)** | CNN Vision Pipeline, Transformer Self-Attention, Hybrid RAG Pipeline, K-Means Clustering, Gradient Descent, MLP Forward Pass |
| **DSA & Algorithms** | Planned | Dijkstra & A*, Running Median (Two Heaps), Sliding Window & DP |
| **Data-Intensive Systems** | Planned | Append-Only Event Log (Kafka), Consistent Hashing Ring |
| **Databases & Storage** | Planned | LSM-Tree vs B+Tree, MVCC & Query Execution Plans |
| **Networking** | Planned | TCP + TLS 1.3 Handshake, DNS & L7 Load Balancing |
| **Caching & Core Concepts** | Planned | LRU/LFU & Bloom Filters, Write-Through vs Write-Back |

## Controls
- `W` `A` `S` `D` or **Arrow Keys**: Drive
- `Shift`: Boost
- `Enter` / `Space`: Open simulator at the nearby station
- **Left Panel (`Tracks`)**: Switch between CS worlds
- **Right Panel (`Stations`)**: Click any station to autopilot directly there

## Run Locally
```bash
cd cs-drive
python3 -m http.server 8000
# Open http://localhost:8000
```

## Extending
1. Add a new track or station in `TRACKS` inside `src/world.js`.
2. Add a `case` and renderer in `src/simulators.js`, and set `status: "live"`.
