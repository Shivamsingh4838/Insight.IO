Name : Shivam Singh
Email : shivamsingh4838@gmail.com
Contact no. : 7905886208


# Insight.IO Dashboard

A responsive, self-hosted dashboard built with plain HTML, CSS, and JavaScript. This implementation includes a live camera panel and a 3D map panel that loads a local `.pcd` point cloud file.

## What is included

- `index.html` — dashboard layout and panels
- `styles.css` — dark dashboard theme and responsive grid design
- `app.js` — live webcam setup, local PCD parsing, 3D rendering, and interaction logic
- `assets/sample.pcd` — sample local point cloud file

## Run locally

1. Open a terminal in the project folder:
   ```powershell
   cd c:\Users\G151919\Desktop\project\681ec28e49cbdfeabb03a784ce838ff1
   ```

2. Start a local server.

### Option A: Python 3

```powershell
python -m http.server 8000
```

### Option B: Node.js (if available)

```powershell
npx serve .
```

3. Open the dashboard in your browser:

```text
http://localhost:8000
```

## How it works

- The **Camera View** panel uses the browser's `navigator.mediaDevices.getUserMedia` API to request a live webcam feed.
- The **3D Map View** panel loads the local `assets/sample.pcd` file and renders the point cloud in a canvas using a simple perspective projection.
- Users can drag the map view to rotate the point cloud, toggle auto-rotate, adjust point size, and upload their own `.pcd` file.

## Design decisions

- Implemented as a static dashboard to satisfy self-hosting requirements with no external runtime dependencies.
- Used a local `.pcd` sample file and client-side parsing to demonstrate 3D map view behavior.
- Added card-based telemetry and logs to mirror a modern robotics dashboard layout.

## Notes

- The dashboard is fully responsive and adapts to smaller screens.
- For the best experience, run from a local server rather than opening `index.html` directly.
- If the webcam is unavailable, the camera card displays a fallback placeholder.
