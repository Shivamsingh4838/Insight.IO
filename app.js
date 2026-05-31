const cameraVideo = document.getElementById('cameraVideo');
const cameraPlaceholder = document.getElementById('cameraPlaceholder');
const cameraButton = document.getElementById('cameraButton');
const cameraStatus = document.getElementById('cameraStatus');
const loadPcdButton = document.getElementById('loadPcdButton');
const pcdFileInput = document.getElementById('pcdFileInput');
const toggleRotateButton = document.getElementById('toggleRotateButton');
const pointSizeInput = document.getElementById('pointSize');
const pointCountLabel = document.getElementById('pointCount');
const clearLogButton = document.getElementById('clearLog');
const logList = document.getElementById('logList');
const canvas = document.getElementById('pcdCanvas');
const ctx = canvas.getContext('2d');

const state = {
  points: [],
  rotationX: -0.6,
  rotationY: 1.0,
  autoRotate: true,
  pointSize: Number(pointSizeInput.value),
  dragging: false,
  dragStartX: 0,
  dragStartY: 0,
  lastRotationX: 0,
  lastRotationY: 0,
};

function logEvent(message) {
  const entry = document.createElement('div');
  entry.className = 'log-entry';
  entry.textContent = `${new Date().toLocaleTimeString()} — ${message}`;
  logList.prepend(entry);
}

function setStatus(text) {
  cameraStatus.textContent = text;
}

async function loadPcd(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load ${url}`);
    }
    const text = await response.text();
    state.points = parsePcd(text);
    pointCountLabel.textContent = `${state.points.length} points loaded`;
    logEvent(`Loaded PCD from ${url}`);
  } catch (error) {
    logEvent(`Error loading PCD: ${error.message}`);
    pointCountLabel.textContent = 'Failed to load sample';
  }
}

function parsePcd(rawText) {
  const lines = rawText.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith('#'));
  const header = {};
  let dataStart = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const [key, ...rest] = lines[i].split(/\s+/);
    if (key.toLowerCase() === 'data') {
      header.data = rest.join(' ');
      dataStart = i + 1;
      break;
    }
    header[key.toLowerCase()] = rest.join(' ');
  }
  const positions = [];
  for (let i = dataStart; i < lines.length; i += 1) {
    const parts = lines[i].split(/\s+/);
    if (parts.length >= 3) {
      const x = parseFloat(parts[0]);
      const y = parseFloat(parts[1]);
      const z = parseFloat(parts[2]);
      if (!Number.isNaN(x) && !Number.isNaN(y) && !Number.isNaN(z)) {
        positions.push({ x, y, z });
      }
    }
  }
  return positions;
}

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.floor(rect.width * window.devicePixelRatio);
  canvas.height = Math.floor(rect.height * window.devicePixelRatio);
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function projectPoint(point) {
  const cosX = Math.cos(state.rotationX);
  const sinX = Math.sin(state.rotationX);
  const cosY = Math.cos(state.rotationY);
  const sinY = Math.sin(state.rotationY);
  const x = point.x;
  const y = point.y;
  const z = point.z;
  const rotatedY = y * cosX - z * sinX;
  const rotatedZ = y * sinX + z * cosX;
  const rotatedX = x * cosY - rotatedZ * sinY;
  const depth = x * sinY + rotatedZ * cosY;
  const perspective = 320 / (depth + 4.5);
  return {
    x: canvas.clientWidth * 0.5 + rotatedX * perspective * 120,
    y: canvas.clientHeight * 0.5 - rotatedY * perspective * 120,
    z: depth,
    scale: perspective,
  };
}

function drawScene() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#05101e';
  ctx.fillRect(0, 0, width, height);

  if (state.points.length === 0) {
    ctx.fillStyle = '#7e97c6';
    ctx.font = '600 18px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('No point cloud loaded. Click "Load sample PCD" or upload your own .pcd', width / 2, height / 2);
    return;
  }

  const sorted = [...state.points].sort((a, b) => b.z - a.z);
  for (const point of sorted) {
    const projected = projectPoint(point);
    const intensity = Math.min(1, Math.max(0, (projected.z + 3.5) / 7));
    const size = state.pointSize * Math.max(0.7, projected.scale * 0.8);
    const hue = 210 + intensity * 70;
    ctx.fillStyle = `hsl(${hue}, 90%, ${42 + intensity * 20}%)`;
    ctx.beginPath();
    ctx.arc(projected.x, projected.y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function animate() {
  if (state.autoRotate) {
    state.rotationY += 0.002;
  }
  drawScene();
  requestAnimationFrame(animate);
}

function bindEvents() {
  window.addEventListener('resize', resizeCanvas);
  pointSizeInput.addEventListener('input', () => {
    state.pointSize = Number(pointSizeInput.value);
  });

  toggleRotateButton.addEventListener('click', () => {
    state.autoRotate = !state.autoRotate;
    toggleRotateButton.textContent = `Auto rotate: ${state.autoRotate ? 'on' : 'off'}`;
    logEvent(`Auto rotate ${state.autoRotate ? 'enabled' : 'disabled'}`);
  });

  loadPcdButton.addEventListener('click', () => {
    loadPcd('assets/sample.pcd');
  });

  pcdFileInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      state.points = parsePcd(reader.result);
      pointCountLabel.textContent = `${state.points.length} points loaded`;
      logEvent(`Uploaded ${file.name} (${state.points.length} points)`);
    };
    reader.readAsText(file);
  });

  clearLogButton.addEventListener('click', () => {
    logList.innerHTML = '';
    logEvent('Event log cleared');
  });

  canvas.addEventListener('pointerdown', (event) => {
    state.dragging = true;
    state.dragStartX = event.clientX;
    state.dragStartY = event.clientY;
    state.lastRotationX = state.rotationX;
    state.lastRotationY = state.rotationY;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!state.dragging) return;
    const dx = (event.clientX - state.dragStartX) / 200;
    const dy = (event.clientY - state.dragStartY) / 200;
    state.rotationY = state.lastRotationY + dx;
    state.rotationX = Math.min(Math.max(state.lastRotationX + dy, -Math.PI / 2), Math.PI / 2);
  });

  canvas.addEventListener('pointerup', () => {
    state.dragging = false;
  });

  canvas.addEventListener('pointerleave', () => {
    state.dragging = false;
  });
}

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    cameraVideo.srcObject = stream;
    cameraVideo.play();
    cameraPlaceholder.style.display = 'none';
    setStatus('Camera active');
    logEvent('Live camera feed enabled');
  } catch (error) {
    cameraPlaceholder.style.display = 'grid';
    setStatus('Camera unavailable');
    logEvent(`Camera access denied or unavailable: ${error.message}`);
  }
}

cameraButton.addEventListener('click', () => {
  setStatus('Requesting camera...');
  startCamera();
});

function initScene() {
  resizeCanvas();
  bindEvents();
  loadPcd('assets/sample.pcd');
  animate();
  logEvent('Dashboard initialized');
}

initScene();
