// Authoritative Visual Engineering Guides for all 17 CS-Drive stations across 6 tracks.
// Each guide provides crisp Staff-level interview notes, complexity, pitfalls, and open references.

export const STATION_GUIDES = {
  cnn: {
    idea: "Applies learnable small spatial filters (kernels) across an image so weights are shared translation-invariantly, compressing raw pixels into hierarchical edge → texture → object embeddings.",
    complexity: "Per conv layer: O(H · W · C_in · C_out · K²). Pooling halves spatial dims, reducing downstream parameters dramatically vs. a dense MLP.",
    tradeoffs: [
      "Translation equivariance and strong inductive bias excel on small/medium image datasets compared to vanilla ViTs.",
      "Limited global receptive field in early layers — deep stacks or dilated convolutions/attention are required for long-range context.",
      "Always pair BatchNorm/LayerNorm + ReLU + residual connections to avoid vanishing gradients."
    ],
    refs: [
      { label: "CS231n: Convolutional Neural Networks", url: "https://cs231n.github.io/convolutional-networks/" }
    ]
  },
  transformer: {
    idea: "Replaces recurrence with parallel Multi-Head Self-Attention: every token projects into Query (Q), Key (K), and Value (V) vectors, computing softmax(Q·Kᵀ / √d_k) · V across all pairs simultaneously.",
    complexity: "Attention is O(N² · d) time and memory in sequence length N; FlashAttention tiles QKV in SRAM to cut HBM IO to O(N).",
    tradeoffs: [
      "Full parallelism on GPUs beats RNN sequential steps by orders of magnitude during training.",
      "Scaling by √d_k prevents dot-product magnitudes from pushing Softmax into near-zero gradient saturation.",
      "Quadratic KV-cache growth at inference motivates GQA, sliding-window attention, and paged KV caching (vLLM)."
    ],
    refs: [
      { label: "Attention Is All You Need (Vaswani et al., 2017)", url: "https://arxiv.org/abs/1706.03762" },
      { label: "The Illustrated Transformer (Jay Alammar)", url: "https://jalammar.github.io/illustrated-transformer/" }
    ]
  },
  rag: {
    idea: "Grounds LLM generation in external, updatable documents by retrieving top-k relevant passages (hybrid dense vector + lexical BM25 fused via Reciprocal Rank Fusion) and reranking before prompt packing.",
    complexity: "HNSW vector search ~O(log N); Postgres GIN FTS sub-ms; Cross-Encoder reranking O(k · L²) over top-50 candidates.",
    tradeoffs: [
      "Dense embeddings capture synonyms/semantics; lexical BM25 catches exact tickers, SKUs, error codes, and rare acronyms.",
      "Reciprocal Rank Fusion (1 / (60 + rank)) blends incompatible score scales without manual weight calibration.",
      "Always enforce metadata filters (tenant, fiscal_period, filed_date <= as_of) before generation to prevent data or lookahead leakage."
    ],
    refs: [
      { label: "RAG Original Paper (Lewis et al., 2020)", url: "https://arxiv.org/abs/2005.11401" },
      { label: "Cormack et al. — Reciprocal Rank Fusion", url: "https://plg.uwaterloo.ca/~gvcormac/cormacksigir09-rrf.pdf" }
    ]
  },
  kmeans: {
    idea: "Partitions N unlabeled points into K clusters by alternating: (1) assign each point to its nearest centroid, (2) move each centroid to the mean of its assigned points until convergence.",
    complexity: "O(I · K · N · d) where I is iterations, d is dimensions. Guaranteed monotonic decrease of inertia (within-cluster SSE).",
    tradeoffs: [
      "Fast and scalable, but sensitive to random initialization (use k-means++) and outliers.",
      "Assumes roughly spherical, equal-variance clusters; struggles with crescents/rings (use DBSCAN or spectral clustering).",
      "Requires choosing K upfront — evaluate with Elbow plot or Silhouette score."
    ],
    refs: [
      { label: "scikit-learn: Clustering User Guide", url: "https://scikit-learn.org/stable/modules/clustering.html#k-means" }
    ]
  },
  gd: {
    idea: "Minimizes a differentiable loss L(θ) by stepping opposite the local gradient ∇L(θ). Momentum smooths oscillations across steep ravines; Adam adapts per-parameter step sizes using first and second moments.",
    complexity: "O(d) state for SGD/Momentum; O(2d) optimizer states (m, v) for Adam — why AdamW dominates LLM VRAM overhead alongside model weights.",
    tradeoffs: [
      "Too high a learning rate diverges/oscillates across narrow valleys; too low stalls on plateaus.",
      "Adam converges rapidly out of the box, while tuned SGD+Momentum sometimes generalizes slightly better on vision CNNs.",
      "Always pair with learning-rate warmup + cosine decay and gradient clipping in deep networks."
    ],
    refs: [
      { label: "Adam Optimizer (Kingma & Ba, 2014)", url: "https://arxiv.org/abs/1412.6980" }
    ]
  },
  mlp: {
    idea: "Stacks affine layers (z = Wx + b) with element-wise nonlinearities (ReLU, GELU, tanh). Without nonlinearity, any stack collapses into a single linear matrix multiplication.",
    complexity: "Forward pass is dominated by matrix-vector / matrix-matrix multiplies (GEMM): O(∑ d_l · d_{l+1}).",
    tradeoffs: [
      "ReLU avoids upper-tail saturation and computes fast, though dead neurons can occur for strongly negative pre-activations.",
      "Smooth activations (GELU/SiLU) improve gradient flow in Transformers.",
      "Softmax converts raw logits into a valid probability distribution using the log-sum-exp max-shift trick for numerical stability."
    ],
    refs: [
      { label: "CS231n: Neural Networks Part 1", url: "https://cs231n.github.io/neural-networks-1/" }
    ]
  },
  dijkstra: {
    idea: "Explores graphs in order of path cost. BFS finds shortest paths on unweighted graphs; Dijkstra handles non-negative edge weights with a min-heap; A* adds an admissible heuristic h(n) to steer directly toward the goal.",
    complexity: "BFS: O(V + E). Dijkstra: O((V + E) log V) with binary heap. A*: explores far fewer nodes when h(n) never overestimates.",
    tradeoffs: [
      "Dijkstra fails on negative edge weights (use Bellman-Ford).",
      "Manhattan heuristic is exact and admissible for 4-directional grids; Euclidean works for any-angle movement.",
      "Production routing engines (OSRM, Google Maps) precompute Contraction Hierarchies on top of Dijkstra."
    ],
    refs: [
      { label: "Red Blob Games: Introduction to A*", url: "https://www.redblobgames.com/pathfinding/a-star/introduction.html" }
    ]
  },
  "median-heap": {
    idea: "Maintains a streaming median by splitting numbers into a Max-Heap (smaller half) and a Min-Heap (larger half) whose sizes differ by at most 1.",
    complexity: "Insert: O(log n) to push + at most one rebalance transfer. Get median: O(1) peeking top(s). Space: O(n).",
    tradeoffs: [
      "Beats sorting on every arrival (O(n log n)) and avoids shifting sorted arrays (O(n)).",
      "For sliding windows of size k (like fraud detection / k-trailing alerts), pair with lazy deletion or an order-statistic tree.",
      "For huge approximate streams, use t-digest or DDSketch (Datadog/Prometheus style) for bounded memory."
    ],
    refs: [
      { label: "GeeksforGeeks: Running Median (Het Patel)", url: "https://www.geeksforgeeks.org/dsa/count-of-array-elements-greater-than-or-equal-to-twice-the-median-of-k-trailing-array-elements/" }
    ]
  },
  "sliding-window": {
    idea: "Reuses overlapping work across contiguous subarrays in O(1) amortized per step instead of recomputing from scratch, while DP caches optimal subproblem results to avoid exponential recursion.",
    complexity: "Sliding window: O(n) time, O(1)–O(k) space (vs. naive O(n·k)).",
    tradeoffs: [
      "Two-pointer variable windows require monotonic properties (e.g., non-negative numbers for sum <= target).",
      "With negative values, switch to prefix sums + hash map or monotonic deque (for sliding max/min).",
      "Always clarify inclusive/exclusive window indices to prevent off-by-one bugs."
    ],
    refs: [
      { label: "CP-Algorithms: Sliding Window / Minimum Stack", url: "https://cp-algorithms.com/data_structures/stack_queue_modification.html" }
    ]
  },
  "kafka-log": {
    idea: "An immutable, append-only commit log split into ordered partitions replicated across brokers. Consumers pull at their own pace, tracking progress via committed offsets instead of deleting messages.",
    complexity: "Sequential disk writes run near memory bandwidth with zero-copy sendfile() reads — O(1) append/read by offset.",
    tradeoffs: [
      "Ordering is guaranteed only within a single partition; partition keys control locality vs. hot-shard skew.",
      "Consumer group parallelism caps at the number of partitions in a topic.",
      "Tune acks=all + min.insync.replicas >= 2 for durability against broker failover; watch consumer lag as your primary SLO."
    ],
    refs: [
      { label: "Apache Kafka Documentation: Design", url: "https://kafka.apache.org/documentation/#design" },
      { label: "Designing Data-Intensive Applications (Ch. 11)", url: "https://dataintensive.net/" }
    ]
  },
  "consistent-hash": {
    idea: "Maps both servers and keys onto the same circular hash ring [0, 2³²−1]. Each key walks clockwise to the first node. Adding or removing a node moves only ~K/N keys instead of reshuffling the entire cluster.",
    complexity: "Lookup: O(log(N · V)) with sorted array/BST of N nodes × V virtual nodes (vnodes).",
    tradeoffs: [
      "Without vnodes, random placement causes uneven hot shards; 100–200 vnodes/node keeps variance tight.",
      "Used in DynamoDB, Cassandra, Memcached/Envoy ring-hash LB, and CDN caches.",
      "Weighted vnodes let heterogeneous hardware carry proportional traffic."
    ],
    refs: [
      { label: "Amazon Dynamo Paper (2007)", url: "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf" }
    ]
  },
  "lsm-btree": {
    idea: "Governs the RUM Conjecture (Read/Update/Memory-Space amplification). B+Trees update fixed disk pages in-place (fast reads, high write amp). LSM-Trees buffer writes sequentially in a MemTable, flush immutable SSTables, and compact in the background (low write amp, higher read/space amp).",
    complexity: "B+Tree point lookup: O(log_B N) (~3–4 IOs). LSM write: O(1) amortized sequential; read checks MemTable + levels (mitigated by Bloom filters).",
    tradeoffs: [
      "LSM-Trees (RocksDB, Cassandra) dominate write-heavy ingestion, time-series, and logging.",
      "B+Trees (PostgreSQL, MySQL InnoDB) excel at mixed OLTP, predictable read tail latency, and space efficiency.",
      "Leveled compaction lowers space/read amp at higher write amp vs. Size-Tiered compaction."
    ],
    refs: [
      { label: "RocksDB Wiki: Compaction & Amplification", url: "https://github.com/facebook/rocksdb/wiki/Compaction" },
      { label: "Designing Data-Intensive Applications (Ch. 3)", url: "https://dataintensive.net/" }
    ]
  },
  mvcc: {
    idea: "Multi-Version Concurrency Control lets readers never block writers (and vice versa) by storing versioned rows tagged with transaction IDs (xmin/xmax). Each transaction sees a consistent snapshot as of its start time.",
    complexity: "Zero read locks; periodic garbage collection (Postgres VACUUM) reclaims dead versions.",
    tradeoffs: [
      "Snapshot Isolation prevents dirty reads and non-repeatable reads, but still allows Write Skew anomalies across distinct rows.",
      "Use SELECT ... FOR UPDATE or Serializable Snapshot Isolation (SSI) when enforcing cross-row invariants.",
      "Long-running read transactions pin old snapshots and bloat table/WAL storage."
    ],
    refs: [
      { label: "PostgreSQL Docs: Concurrency Control (MVCC)", url: "https://www.postgresql.org/docs/current/mvcc.html" }
    ]
  },
  "tcp-tls": {
    idea: "Separating TCP and TLS adds round trips: HTTP/2 + TLS 1.2 + TCP takes 3 RTT; TLS 1.3 cuts to 2 RTT; QUIC (RFC 9000) merges transport + TLS 1.3 (RFC 8446) over UDP into 1 RTT (0 RTT on session resumption) and eliminates TCP head-of-line blocking.",
    complexity: "Latency floor scales linearly with physical RTT — cutting 2 RTT saves ~200 ms on a 100 ms cross-region link.",
    tradeoffs: [
      "0-RTT early data is vulnerable to replay attacks — restrict it strictly to idempotent GET requests.",
      "QUIC migrates seamlessly across Wi-Fi ↔ cellular via Connection IDs instead of 4-tuple IPs.",
      "UDP is occasionally throttled by legacy corporate firewalls, requiring HTTP/2 fallback."
    ],
    refs: [
      { label: "RFC 8446: TLS 1.3", url: "https://www.rfc-editor.org/rfc/rfc8446" },
      { label: "RFC 9000: QUIC Transport Protocol", url: "https://www.rfc-editor.org/rfc/rfc9000" }
    ]
  },
  "dns-lb": {
    idea: "Recursive DNS resolvers walk Root → TLD → Authoritative nameservers (cached by TTL) to locate the nearest Anycast edge. At the L7 gateway, token-bucket rate limiters burst-smooth traffic and shed abusive spikes with HTTP 429.",
    complexity: "Token bucket: O(1) time and O(1) memory per client key (refill lazily from elapsed timestamp).",
    tradeoffs: [
      "Low DNS TTL speeds failover/cutovers but increases resolver load and lookup latency.",
      "Token bucket allows controlled bursts; leaky bucket enforces a strictly smooth output rate.",
      "Distributed rate limiting (Redis Lua + local L1 fallback) avoids cross-region sync bottlenecks."
    ],
    refs: [
      { label: "Cloudflare: How DNS Works", url: "https://www.cloudflare.com/learning/dns/what-is-dns/" }
    ]
  },
  "lru-lfu": {
    idea: "LRU (HashMap + doubly-linked list) evicts the least recently accessed key. LFU evicts the least frequently accessed key (resistant to one-time scan pollution). Bloom filters use k hash bits to guarantee zero false negatives in tiny RAM.",
    complexity: "LRU/LFU get & put: O(1). Bloom filter check/insert: O(k) hash probes.",
    tradeoffs: [
      "LRU suffers from full-table scan pollution; TinyLFU / W-TinyLFU (used in Caffeine) combines recency + frequency.",
      "Bloom filters never say 'missing' wrongly, so RocksDB & CDNs use them to skip unnecessary disk/origin lookups.",
      "Standard Bloom filters don't support deletes (use Counting or Cuckoo filters instead)."
    ],
    refs: [
      { label: "Caffeine Cache: Window TinyLFU Design", url: "https://github.com/ben-manes/caffeine/wiki/Design" }
    ]
  },
  "write-pol": {
    idea: "Cache-Aside loads lazily on miss; Write-Through updates cache + DB synchronously (stronger freshness, slower writes); Write-Back buffers dirty writes in cache and flushes asynchronously (fastest writes, durability risk on crash).",
    complexity: "Read hit: <1 ms. Cache miss: cache + DB RTT + populate.",
    tradeoffs: [
      "Always guard hot-key expirations against Thundering Herd using request coalescing (singleflight) or jittered TTLs.",
      "On writes with Cache-Aside, invalidate (delete) rather than update the cache to avoid out-of-order race conditions.",
      "Write-Back delivers massive write throughput (like OS page caches / RAID controllers) only when backed by batteries/WAL."
    ],
    refs: [
      { label: "Facebook Paper: Scaling Memcache (NSDI 2013)", url: "https://www.usenix.org/conference/nsdi13/technical-sessions/presentation/nishtala" }
    ]
  }
};
