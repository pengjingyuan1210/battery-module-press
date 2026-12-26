import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import './style.css';

const canvas = document.querySelector('#scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x080d0f, 0.012);

const camera = new THREE.PerspectiveCamera(34, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(18, 13, 20);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.055;
controls.target.set(0, 3.2, -0.2);
controls.minDistance = 15;
controls.maxDistance = 36;
controls.maxPolarAngle = Math.PI * 0.48;
controls.enablePan = false;

scene.add(new THREE.HemisphereLight(0xbad1cd, 0x18201f, 1.8));
const key = new THREE.DirectionalLight(0xf1fff9, 3.5);
key.position.set(10, 18, 12);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -12;
key.shadow.camera.right = 12;
key.shadow.camera.top = 12;
key.shadow.camera.bottom = -12;
scene.add(key);
const rim = new THREE.DirectionalLight(0x66a4a1, 1.4);
rim.position.set(-12, 6, -10);
scene.add(rim);

const mat = {
  steel: new THREE.MeshStandardMaterial({ color: 0x56605f, metalness: 0.82, roughness: 0.28 }),
  darkSteel: new THREE.MeshStandardMaterial({ color: 0x26302f, metalness: 0.75, roughness: 0.34 }),
  frame: new THREE.MeshStandardMaterial({ color: 0x9aa39e, metalness: 0.72, roughness: 0.38 }),
  blue: new THREE.MeshStandardMaterial({ color: 0x263c78, metalness: 0.5, roughness: 0.34 }),
  orange: new THREE.MeshStandardMaterial({ color: 0xd0944b, metalness: 0.45, roughness: 0.38 }),
  cell: new THREE.MeshStandardMaterial({ color: 0x8f9e99, metalness: 0.28, roughness: 0.38 }),
  dark: new THREE.MeshStandardMaterial({ color: 0x131919, metalness: 0.55, roughness: 0.45 }),
  copper: new THREE.MeshStandardMaterial({ color: 0x9b7451, metalness: 0.72, roughness: 0.28 }),
  green: new THREE.MeshStandardMaterial({ color: 0x3f9d3e, metalness: 0.42, roughness: 0.38 }),
  magenta: new THREE.MeshStandardMaterial({ color: 0x7b2f62, metalness: 0.45, roughness: 0.38 }),
};

function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cylinder(r, length, material, axis = 'y') {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, length, 32), material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  if (axis === 'x') mesh.rotation.z = Math.PI / 2;
  if (axis === 'z') mesh.rotation.x = Math.PI / 2;
  return mesh;
}

const machine = new THREE.Group();
machine.position.y = -0.15;
scene.add(machine);

// Floor and safety marking
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(34, 24),
  new THREE.MeshStandardMaterial({ color: 0x101618, metalness: 0.25, roughness: 0.75 })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -1.05;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(34, 34, 0x263736, 0x1a2524);
grid.position.y = -1.03;
grid.material.opacity = 0.38;
grid.material.transparent = true;
scene.add(grid);

// Conveyor
machine.add(box(16, 0.42, 3.6, mat.darkSteel, 0, -0.45, 0));
for (let i = -7; i <= 7; i += 0.72) {
  machine.add(box(0.035, 0.04, 3.25, mat.steel, i, -0.21, 0));
}
machine.add(box(16, 0.12, 0.12, mat.orange, 0, 0.02, 1.62));
machine.add(box(16, 0.12, 0.12, mat.orange, 0, 0.02, -1.62));

// Reference-line lower cabinets
const cabinetPositions = [-6.3, -3.15, 0, 3.15, 6.3];
cabinetPositions.forEach((x, i) => {
  machine.add(box(2.82, 2.25, 3.15, i % 2 ? mat.green : mat.green, x, -0.15, 0));
  machine.add(box(2.55, 0.08, 0.025, mat.darkSteel, x, 0.9, 1.59));
  machine.add(box(0.08, 1.7, 0.03, mat.darkSteel, x, -0.05, 1.61));
  const handle = box(0.08, 0.28, 0.05, mat.steel, x + 0.55, -0.05, 1.64);
  machine.add(handle);
});
machine.add(box(15.7, 0.16, 3.35, mat.magenta, 0, -1.34, 0));

// Feet and adjustable pads
for (const x of [-7.2, -3.6, 0, 3.6, 7.2]) {
  for (const z of [-1.25, 1.25]) {
    machine.add(cylinder(0.24, 0.18, mat.darkSteel));
    machine.children[machine.children.length - 1].position.set(x, -1.48, z);
  }
}

// Main frame
machine.add(box(0.42, 7.8, 0.42, mat.frame, -5.2, 3.25, -2.1));
machine.add(box(0.42, 7.8, 0.42, mat.frame, 5.2, 3.25, -2.1));
machine.add(box(10.8, 0.42, 0.42, mat.frame, 0, 7.1, -2.1));
machine.add(box(0.42, 7.8, 0.42, mat.frame, -5.2, 3.25, 2.1));
machine.add(box(0.42, 7.8, 0.42, mat.frame, 5.2, 3.25, 2.1));
machine.add(box(10.8, 0.42, 0.42, mat.frame, 0, 7.1, 2.1));
machine.add(box(10.8, 0.32, 0.32, mat.darkSteel, 0, 0.85, -2.1));
machine.add(box(10.8, 0.32, 0.32, mat.darkSteel, 0, 0.85, 2.1));

// Cross braces
const brace1 = box(7.2, 0.16, 0.16, mat.blue);
brace1.position.set(-1.2, 5.8, -2.12);
brace1.rotation.z = -0.55;
machine.add(brace1);
const brace2 = box(7.2, 0.16, 0.16, mat.blue);
brace2.position.set(1.2, 5.8, 2.12);
brace2.rotation.z = 0.55;
machine.add(brace2);

// Reference-style overhead blue enclosure and transfer rails
machine.add(box(10.2, 3.45, 3.15, mat.blue, 0, 6.3, -2.1));
machine.add(box(9.55, 0.14, 3.32, mat.darkSteel, 0, 4.64, -2.1));
machine.add(box(9.55, 0.16, 0.18, mat.steel, 0, 7.95, -0.48));
machine.add(box(9.55, 0.16, 0.18, mat.steel, 0, 7.95, -3.72));

for (const y of [5.45, 6.35, 7.25]) {
  machine.add(box(8.9, 0.22, 0.22, mat.steel, 0, y, -0.42));
  machine.add(box(8.9, 0.22, 0.22, mat.steel, 0, y, -3.78));
}

for (let i = -4; i <= 4; i += 2) {
  const carrier = box(0.65, 0.48, 0.48, mat.orange, i, 5.95, -0.42);
  machine.add(carrier);
  const roller = cylinder(0.24, 0.55, mat.darkSteel, 'z');
  roller.position.set(i, 5.55, -0.42);
  machine.add(roller);
}

// Hydraulic cylinder and moving ram
const cylinderBody = cylinder(1.15, 3.2, mat.darkSteel);
cylinderBody.position.set(0, 6.15, 0);
machine.add(cylinderBody);
for (let i = 0; i < 3; i++) {
  const rib = cylinder(1.18, 0.12, mat.steel);
  rib.position.set(0, 5.25 + i * 0.55, 0);
  machine.add(rib);
}

const ram = new THREE.Group();
ram.add(cylinder(0.72, 3.2, mat.steel));
ram.children[0].position.y = -1.55;
ram.add(box(6.8, 0.38, 3.3, mat.frame, 0, -3.15, 0));
ram.add(box(6.1, 0.12, 2.8, mat.copper, 0, -3.38, 0));
ram.position.y = 6.15;
machine.add(ram);

// Clamp side blocks
const leftClamp = box(0.7, 3.1, 3.5, mat.darkSteel, -4.25, 1.45, 0);
const rightClamp = box(0.7, 3.1, 3.5, mat.darkSteel, 4.25, 1.45, 0);
machine.add(leftClamp, rightClamp);

// Battery module as a stack of prismatic cells
const module = new THREE.Group();
module.position.set(0, 0.15, 0);
const cellCount = 10;
for (let i = 0; i < cellCount; i++) {
  const x = (i - (cellCount - 1) / 2) * 0.58;
  const cell = box(0.54, 2.05, 2.15, mat.cell, x, 1.05, 0);
  module.add(cell);
  const terminal = box(0.08, 0.12, 0.65, mat.copper, x, 2.13, 0);
  module.add(terminal);
}
machine.add(module);

// Pressure plate contact glow
const contact = box(5.7, 0.025, 2.4, new THREE.MeshBasicMaterial({ color: 0xe4a45a }), 0, -0.92, 0);
contact.visible = false;
machine.add(contact);

// Small control cabinet
const cabinet = box(2.5, 3.8, 2.2, mat.frame, 7.5, 1.0, 0.6);
machine.add(cabinet);
const cabinetDoor = box(2.05, 3.2, 0.08, mat.steel, 7.5, 1.05, 1.74);
machine.add(cabinetDoor);
const screen = box(0.9, 0.58, 0.02, new THREE.MeshBasicMaterial({ color: 0x74a99b }), 7.5, 2.05, 1.8);
machine.add(screen);

const consoleWedge = box(2.8, 1.15, 2.5, mat.frame, 7.5, 3.65, 0.5);
consoleWedge.rotation.z = -0.12;
machine.add(consoleWedge);
const consolePanel = box(1.3, 0.7, 0.08, new THREE.MeshBasicMaterial({ color: 0xaeb9b5 }), 7.5, 4.1, 1.72);
consolePanel.rotation.z = -0.12;
machine.add(consolePanel);

// Safety guards
const guardMat = new THREE.MeshBasicMaterial({
  color: 0x79928d,
  transparent: true,
  opacity: 0.12,
  side: THREE.DoubleSide,
  depthWrite: false,
});
const guardLeft = box(0.025, 4.8, 3.8, guardMat, -5.75, 2.35, 0);
const guardRight = box(0.025, 4.8, 3.8, guardMat, 5.75, 2.35, 0);
machine.add(guardLeft, guardRight);

// Scanning ring
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(3.7, 0.018, 8, 96),
  new THREE.MeshBasicMaterial({ color: 0x83c8b2, transparent: true, opacity: 0.28 })
);
ring.rotation.x = Math.PI / 2;
ring.position.y = 3.3;
scene.add(ring);

const dustGeometry = new THREE.BufferGeometry();
const dustCount = 180;
const dustPositions = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  dustPositions[i * 3] = (Math.random() - 0.5) * 28;
  dustPositions[i * 3 + 1] = Math.random() * 10 - 1;
  dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 18;
}
dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({
  color: 0x82938f,
  size: 0.018,
  transparent: true,
  opacity: 0.42,
}));
scene.add(dust);

const ui = {
  progress: document.querySelector('#progressBar'),
  pressure: document.querySelector('#pressure'),
  stroke: document.querySelector('#stroke'),
  cycleTime: document.querySelector('#cycleTime'),
  cycleCode: document.querySelector('#cycleCode'),
  stepItems: [...document.querySelectorAll('.steps li')],
  viewLabel: document.querySelector('#viewLabel'),
};

let paused = false;
let cycleIndex = 0;
let elapsed = 0;
const cycleLength = 18;
const defaultCamera = new THREE.Vector3(18, 13, 20);
const sideCamera = new THREE.Vector3(20, 7.5, 1);
const viewPositions = [defaultCamera, sideCamera];
let viewIndex = 0;

document.querySelector('#pauseBtn').addEventListener('click', (event) => {
  paused = !paused;
  event.currentTarget.textContent = paused ? '▶' : 'Ⅱ';
});

document.querySelector('#resetBtn').addEventListener('click', () => {
  viewIndex = 0;
  ui.viewLabel.textContent = 'FRONT VIEW';
});

document.querySelector('#viewBtn').addEventListener('click', () => {
  viewIndex = (viewIndex + 1) % viewPositions.length;
  ui.viewLabel.textContent = viewIndex === 0 ? 'FRONT VIEW' : 'SIDE VIEW';
});

function smoothstep(a, b, x) {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function easeInOut(x) {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function updateMachine(t) {
  const phase = t / cycleLength;
  let step = 0;
  let stepProgress = 0;

  if (phase < 0.25) {
    step = 0;
    stepProgress = phase / 0.25;
    const feed = easeInOut(stepProgress);
    module.position.x = THREE.MathUtils.lerp(-11.5, 0, feed);
  } else if (phase < 0.43) {
    step = 1;
    stepProgress = (phase - 0.25) / 0.18;
    module.position.x = 0;
    leftClamp.position.x = THREE.MathUtils.lerp(-5.75, -4.25, easeInOut(stepProgress));
    rightClamp.position.x = THREE.MathUtils.lerp(5.75, 4.25, easeInOut(stepProgress));
  } else if (phase < 0.72) {
    step = 2;
    stepProgress = (phase - 0.43) / 0.29;
    leftClamp.position.x = -4.25;
    rightClamp.position.x = 4.25;
    const press = easeInOut(smoothstep(0.05, 0.7, stepProgress));
    ram.position.y = THREE.MathUtils.lerp(6.15, 3.25, press);
    contact.visible = stepProgress > 0.58;
  } else {
    step = 3;
    stepProgress = (phase - 0.72) / 0.28;
    ram.position.y = THREE.MathUtils.lerp(3.25, 6.15, easeInOut(stepProgress));
    leftClamp.position.x = THREE.MathUtils.lerp(-4.25, -5.75, easeInOut(stepProgress));
    rightClamp.position.x = THREE.MathUtils.lerp(4.25, 5.75, easeInOut(stepProgress));
    contact.visible = false;
    if (stepProgress > 0.7) module.position.x = THREE.MathUtils.lerp(0, 11.5, easeInOut((stepProgress - 0.7) / 0.3));
  }

  ui.stepItems.forEach((item, i) => {
    item.classList.toggle('active', i === step);
    item.classList.toggle('done', i < step);
  });

  const stroke = THREE.MathUtils.clamp((6.15 - ram.position.y) * 22.5, 0, 65);
  const pressure = step === 2 ? Math.sin(stepProgress * Math.PI) * 1860 + 0 : 0;
  ui.progress.style.width = `${phase * 100}%`;
  ui.pressure.innerHTML = `${pressure.toFixed(1)} <em>kN</em>`;
  ui.stroke.innerHTML = `${stroke.toFixed(1)} <em>mm</em>`;
  ui.cycleTime.innerHTML = `${t.toFixed(1)} <em>s</em>`;
  ui.cycleCode.textContent = `AUTO · ${String(cycleIndex + 1).padStart(2, '0')}`;
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.05);

  if (!paused) {
    elapsed += delta;
    if (elapsed >= cycleLength) {
      elapsed = 0;
      cycleIndex = (cycleIndex + 1) % 99;
      module.position.x = -11.5;
    }
  }
  updateMachine(elapsed);

  ring.rotation.z += delta * 0.12;
  ring.material.opacity = 0.18 + Math.sin(elapsed * 1.7) * 0.08;
  dust.rotation.y += delta * 0.008;

  const targetView = viewPositions[viewIndex];
  camera.position.lerp(targetView, 0.025);
  controls.update();
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
