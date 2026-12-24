import { STATION_GUIDES } from "./guides.js";
import { mountSimulator } from "./simulators.js";
import {
  TRACKS,
  createCar,
  findNearestStation,
  renderWorld,
  stepCarPhysics
} from "./world.js";

const canvas = document.getElementById("world-canvas");
const ctx = canvas.getContext("2d");

const brandDot = document.getElementById("brand-dot");
const trackPill = document.getElementById("track-pill");
const exploredPill = document.getElementById("explored-pill");
const trackDrawer = document.getElementById("track-drawer");
const trackList = document.getElementById("track-list");
const stationDrawer = document.getElementById("station-drawer");
const stationList = document.getElementById("station-list");
const promptBanner = document.getElementById("prompt-banner");
const promptDistrict = document.getElementById("prompt-district");
const promptTitle = document.getElementById("prompt-title");
const promptEnter = document.getElementById("prompt-enter");
const speedPill = document.getElementById("speed-pill");

const simBackdrop = document.getElementById("sim-backdrop");
const simDistrict = document.getElementById("sim-district");
const simTitle = document.getElementById("sim-title");
const simSubtitle = document.getElementById("sim-subtitle");
const simContent = document.getElementById("sim-content");
const simClose = document.getElementById("sim-close");

let currentTrack = TRACKS[0];
const car = createCar();
const keys = new Set();
const explored = new Set();
let autopilotTarget = null;
let activeStation = null;
let modalOpen = false;
let cleanupSimulator = null;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const isMobileView = () => window.innerWidth <= 900;
if (isMobileView()) {
  trackDrawer.classList.add("collapsed");
  stationDrawer.classList.add("collapsed");
}

function selectTrack(trackId) {
  const found = TRACKS.find((t) => t.id === trackId);
  if (!found) return;
  currentTrack = found;
  car.x = 1100;
  car.y = 735;
  car.speed = 0;
  car.angle = -Math.PI / 2;
  car.trail = [];
  autopilotTarget = null;
  activeStation = null;
  brandDot.style.background = found.color;
  brandDot.style.boxShadow = `0 0 12px ${found.color}`;
  trackPill.textContent = `Track: ${found.short}`;
  renderTrackDrawer();
  renderStationDrawer();
  if (isMobileView()) {
    trackDrawer.classList.add("collapsed");
  }
}

function renderTrackDrawer() {
  trackList.innerHTML = "";
  for (const t of TRACKS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `track-item ${t.id === currentTrack.id ? "active" : ""}`;
    btn.innerHTML = `
      <div class="tr-left">
        <span class="tr-dot" style="background:${t.color}"></span>
        <div>
          <strong>${t.name}</strong>
          <span>${t.stations.length} station${t.stations.length === 1 ? "" : "s"}</span>
        </div>
      </div>
      <span class="tr-badge ${t.status === "live" ? "live" : ""}">${t.status === "live" ? "Live" : "Soon"}</span>
    `;
    btn.addEventListener("click", () => selectTrack(t.id));
    trackList.appendChild(btn);
  }
}

function renderStationDrawer() {
  stationList.innerHTML = "";
  for (const st of currentTrack.stations) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `station-item ${activeStation && activeStation.id === st.id ? "active" : ""}`;
    btn.innerHTML = `
      <div class="st-left">
        <span class="st-dot" style="background:${st.color}"></span>
        <div>
          <strong>${st.short}</strong>
          <span>${st.district.replace(" District", "")}</span>
        </div>
      </div>
      <span class="st-check">${st.status === "planned" ? "·" : explored.has(st.id) ? "✓" : "→"}</span>
    `;
    btn.addEventListener("click", () => {
      autopilotTarget = { x: st.x, y: st.y };
      if (isMobileView()) {
        stationDrawer.classList.add("collapsed");
      }
      if (Math.hypot(st.x - car.x, st.y - car.y) <= st.radius + 32) {
        openStation(st);
      }
    });
    stationList.appendChild(btn);
  }
  const liveStations = currentTrack.stations.filter((s) => s.status === "live");
  const doneCount = liveStations.filter((s) => explored.has(s.id)).length;
  exploredPill.textContent = liveStations.length
    ? `Explored: ${doneCount} / ${liveStations.length}`
    : "Roadmap Track";
}

function renderGuide(station, target) {
  const g = STATION_GUIDES[station.id];
  if (!g) {
    target.innerHTML = `<div class="sim-note">Guide coming soon for ${station.title}.</div>`;
    return;
  }
  const refsHtml = g.refs
    .map((r) => `<li><a href="${r.url}" target="_blank" rel="noreferrer">${r.label} &#8599;</a></li>`)
    .join("");
  const tipsHtml = g.tradeoffs.map((t) => `<li>${t}</li>`).join("");
  target.innerHTML = `
    <div class="guide-block"><h4>Core Mechanism</h4><p>${g.idea}</p></div>
    <div class="guide-block"><h4>Complexity / Latency Profile</h4><p><code>${g.complexity}</code></p></div>
    <div class="guide-block"><h4>Production Trade-offs &amp; Pitfalls</h4><ul>${tipsHtml}</ul></div>
    <div class="guide-block"><h4>Open References</h4><ul>${refsHtml}</ul></div>
  `;
}

function openStation(station) {
  if (!station) return;
  modalOpen = true;
  keys.clear();
  car.speed = 0;
  autopilotTarget = null;

  simDistrict.textContent = `${currentTrack.name} · ${station.district}`;
  simTitle.textContent = station.title;
  simSubtitle.textContent = station.summary;

  if (cleanupSimulator) {
    cleanupSimulator();
    cleanupSimulator = null;
  }

  explored.add(station.id);
  renderStationDrawer();

  simContent.innerHTML = `
    <div class="sim-tabs">
      <button class="sim-tab active" data-tab="sim" type="button">Interactive Simulator</button>
      <button class="sim-tab" data-tab="guide" type="button">Visual Engineering Guide</button>
    </div>
    <div id="tab-sim-panel"></div>
    <div id="tab-guide-panel" hidden></div>
  `;

  const simPanel = simContent.querySelector("#tab-sim-panel");
  const guidePanel = simContent.querySelector("#tab-guide-panel");
  cleanupSimulator = mountSimulator(station.id, simPanel);
  renderGuide(station, guidePanel);

  simContent.querySelectorAll(".sim-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-tab");
      simContent.querySelectorAll(".sim-tab").forEach((b) => b.classList.toggle("active", b === btn));
      simPanel.hidden = mode !== "sim";
      guidePanel.hidden = mode !== "guide";
    });
  });

  simBackdrop.hidden = false;
  promptBanner.hidden = true;
}

function closeSimulator() {
  if (!modalOpen) return;
  modalOpen = false;
  simBackdrop.hidden = true;
  if (cleanupSimulator) {
    cleanupSimulator();
    cleanupSimulator = null;
  }
  simContent.innerHTML = "";
}

document.getElementById("toggle-tracks-btn").addEventListener("click", () => {
  const willOpen = trackDrawer.classList.contains("collapsed");
  trackDrawer.classList.toggle("collapsed");
  if (willOpen && isMobileView()) {
    stationDrawer.classList.add("collapsed");
  }
});

document.getElementById("toggle-map-btn").addEventListener("click", () => {
  const willOpen = stationDrawer.classList.contains("collapsed");
  stationDrawer.classList.toggle("collapsed");
  if (willOpen && isMobileView()) {
    trackDrawer.classList.add("collapsed");
  }
});

// Tap/click directly on the canvas to autopilot there (great on mobile & desktop!)
canvas.addEventListener("pointerdown", (e) => {
  if (modalOpen) return;
  const worldX = car.x - window.innerWidth / 2 + e.clientX;
  const worldY = car.y - window.innerHeight / 2 + e.clientY;
  autopilotTarget = { x: worldX, y: worldY };
  if (isMobileView()) {
    trackDrawer.classList.add("collapsed");
    stationDrawer.classList.add("collapsed");
  }
});

// On-screen touch D-pad & Boost bindings
document.querySelectorAll("[data-key]").forEach((btn) => {
  const code = btn.getAttribute("data-key");
  if (!code) return;
  const press = (e) => {
    e.preventDefault();
    keys.add(code);
    btn.classList.add("pressed");
  };
  const release = (e) => {
    e.preventDefault();
    keys.delete(code);
    btn.classList.remove("pressed");
  };
  btn.addEventListener("pointerdown", press);
  btn.addEventListener("pointerup", release);
  btn.addEventListener("pointercancel", release);
  btn.addEventListener("pointerleave", release);
});

promptEnter.addEventListener("click", () => {
  if (activeStation) openStation(activeStation);
});

simClose.addEventListener("click", closeSimulator);
simBackdrop.addEventListener("click", (e) => {
  if (e.target === simBackdrop) closeSimulator();
});

window.addEventListener("keydown", (e) => {
  if (e.code === "Escape") {
    closeSimulator();
    return;
  }
  if (modalOpen) return;

  if ((e.code === "Enter" || e.code === "Space") && activeStation) {
    e.preventDefault();
    openStation(activeStation);
    return;
  }

  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
    e.preventDefault();
  }
  keys.add(e.code);
});

window.addEventListener("keyup", (e) => {
  keys.delete(e.code);
});

let lastTs = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;

  if (!modalOpen) {
    autopilotTarget = stepCarPhysics(car, keys, autopilotTarget, dt);
    const nearest = findNearestStation(car, currentTrack);
    const changed = (nearest && nearest.id) !== (activeStation && activeStation.id);
    activeStation = nearest;
    if (changed) renderStationDrawer();

    if (activeStation) {
      promptBanner.hidden = false;
      promptDistrict.textContent = activeStation.district;
      promptTitle.textContent = activeStation.title;
    } else {
      promptBanner.hidden = true;
    }
    speedPill.textContent = `${Math.round(Math.abs(car.speed) * 0.25)} km/h`;
  }

  renderWorld(ctx, window.innerWidth, window.innerHeight, car, currentTrack, activeStation, explored, now / 1000);
  requestAnimationFrame(loop);
}

renderTrackDrawer();
renderStationDrawer();
requestAnimationFrame(loop);
