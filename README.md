# CS-Drive — Drive Through Computer Science

An interactive, **6-track, 17-station** 2D engineering campus where you drive around with `WASD` / Arrow keys (or click any station to **autopilot**), hit **`Enter`**, and switch between a **live interactive simulator** and a **Staff-level Visual Engineering Guide** backed by open references (DDIA, RFCs, RocksDB, CS231n, Attention Is All You Need).

> Zero build step required — pure HTML, CSS, ES Modules, and Canvas/SVG for instant loading and GitHub Pages deployment.

## All 6 Live Tracks (17 Interactive Simulators + Guides)

| Track | Stations |
| :--- | :--- |
| **AI & ML (6)** | CNN Vision Pipeline, Transformer Self-Attention, Hybrid RAG Pipeline, K-Means Clustering, Gradient Descent, MLP Forward Pass |
| **DSA & Algorithms (3)** | BFS / Dijkstra / A* Pathfinding Race, Running Median (Two Heaps), Sliding Window Fraud Alerts |
| **Data-Intensive Systems (2)** | Append-Only Event Log (Kafka ISR & Lag), Consistent Hashing Ring (Virtual Nodes) |
| **Databases & Storage (2)** | LSM-Tree vs B+Tree (RUM Conjecture), MVCC Snapshot Isolation (`xmin`/`xmax`) |
| **Networking (2)** | TCP + TLS 1.3 vs HTTP/3 QUIC Handshake (0/1/2/3 RTT), Recursive DNS & L7 Token Bucket |
| **Caching & Core Concepts (2)** | LRU Cache + Bloom Filter (16-bit), Cache-Aside / Write-Through / Write-Back + Singleflight |

## Run Locally
```bash
cd cs-drive
python3 -m http.server 8000
# Open http://localhost:8000
```

## Release & Deploy
Pushing to `main`, `milestone/*`, or any `v*` release tag deploys automatically via `.github/workflows/deploy.yml`.
