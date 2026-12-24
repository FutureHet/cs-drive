# AI Model Atlas — Drive Through AI & ML Architectures

An interactive, drivable 2D campus where you drive across four districts using `WASD` / Arrow keys (or click any station to autopilot) and hit **`Enter`** to launch live, step-by-step visual simulators for core AI, ML, and LLM architectures.

> Zero build step required — pure HTML, CSS, ES Modules, and Canvas/SVG for instant loading and GitHub Pages deployment.

## Districts & Interactive Simulators (v1)

| District | Station | What You Can Interact With |
| :--- | :--- | :--- |
| **Vision District** | **CNN Vision Pipeline** | Draw on an `8×8` pixel canvas, pick a `3×3` kernel (*Vertical*, *Horizontal*, *Sharpen*, *Blur*), and play/step through `Conv 3×3 → ReLU → 2×2 MaxPool → 9-D Vector → Softmax`. |
| **Sequence & LLM District** | **Transformer Self-Attention** | Pick a sentence and click any Query token to inspect curved attention arcs and the exact `softmax(Q·Kᵀ / √d_k)` matrix. |
| **Sequence & LLM District** | **Hybrid RAG Pipeline** | Toggle **Dense (`pgvector`)**, **Lexical (BM25/FTS)**, and **Cross-Encoder Rerank** to watch candidate rankings fuse live. |
| **Classical ML District** | **K-Means Clustering** | Adjust `K` (2–5) and alternate **Assign** and **Update Centroids** to watch cluster assignments and inertia converge. |
| **Deep Learning & Optimization** | **Gradient Descent** | Click anywhere on the anisotropic contour map, adjust learning rate, and compare **SGD**, **Momentum**, and **Adam**. |
| **Deep Learning & Optimization** | **MLP Forward Pass** | Adjust input sliders (`x₁`, `x₂`) and activation (`ReLU`/`tanh`) to watch weighted sums and Softmax probabilities update live. |

## Controls
- `W` `A` `S` `D` or **Arrow Keys**: Drive
- `Shift`: Boost
- `Enter` / `Space`: Open simulator at the nearby station
- **Click any station** in the top-right drawer: Smooth **autopilot** directly to that station

## Run Locally
```bash
cd ai-model-atlas
python3 -m http.server 8000
# Open http://localhost:8000
```

## Extending With More Models
Adding a new algorithm (e.g., Diffusion, LoRA, RL Q-Learning, Decision Trees, MoE, HNSW Vector Index) takes two edits:
1. Add a station entry to `STATIONS` in `src/world.js`.
2. Add a `case` and renderer function in `src/simulators.js`.

## Deployment
Includes `.github/workflows/deploy.yml` for automatic GitHub Pages deployment from `main` or any `milestone/*` branch.
