import { mountSimulator } from "./simulators.js";
import {
  STATIONS,
  createCar,
  findNearestStation,
  renderWorld,
  stepCarPhysics
} from "./world.js";

const canvas = document.getElementById("world-canvas");
const ctx = canvas.getContext("2d");

const exploredPill = document.getElementById("explored-pill");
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

function renderStationDrawer() {
  stationList.innerHTML = "";
  for (const st of STATIONS) {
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
      <span class="st-check">${explored.has(st.id) ? "✓" : "→"}</span>
    `;
    btn.addEventListener("click", () => {
      autopilotTarget = { x: st.x, y: st.y };
      // If already parked at this station, open immediately
      if (Math.hypot(st.x - car.x, st.y - car.y) <= st.radius + 32) {
        openSimulator(st);
      }
    });
    stationList.appendChild(btn);
  }
  exploredPill.textContent = `Explored: ${explored.size} / ${STATIONS.length}`;
}

function openSimulator(station) {
  if (!station) return;
  modalOpen = true;
  keys.clear();
  car.speed = 0;
  autopilotTarget = null;

  explored.add(station.id);
  renderStationDrawer();

  simDistrict.textContent = station.district;
  simTitle.textContent = station.title;
  simSubtitle.textContent = station.summary;

  if (cleanupSimulator) {
    cleanupSimulator();
    cleanupSimulator = null;
  }
  cleanupSimulator = mountSimulator(station.id, simContent);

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

document.getElementById("toggle-map-btn").addEventListener("click", () => {
  stationDrawer.classList.toggle("collapsed");
});

promptEnter.addEventListener("click", () => {
  if (activeStation) openSimulator(activeStation);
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
    openSimulator(activeStation);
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
    const nearest = findNearestStation(car);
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

  renderWorld(ctx, window.innerWidth, window.innerHeight, car, activeStation, explored, now / 1000);
  requestAnimationFrame(loop);
}

renderStationDrawer();
requestAnimationFrame(loop);
