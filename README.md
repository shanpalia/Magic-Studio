# My Studio — PaliaAPK HUB

Professional photo editing workspace by PaliaAPK HUB. Developer by ShanPalia.

## Included
- Responsive browser-based editor
- Image upload, preview, and drag-and-drop
- AI background removal in the browser using `@bg0/browser` (BiRefNet ONNX with WebGPU/WASM selection)
- Background color swatches and custom color
- Gradient and background image selection
- Transparent canvas preview
- Compare and PNG export
- FastAPI starter backend with health and capability endpoints

## AI background removal
The background-removal engine uses `@bg0/browser`, an Apache-2.0 browser library that runs a BiRefNet ONNX model locally using WebGPU where supported and a WebAssembly fallback. The image is processed in the visitor's browser and is not sent to an AI API. The first use downloads model assets (roughly 100 MB for the browser BiRefNet Lite model variants); later use can benefit from browser caching. An internet connection is required for the initial download.

The browser library is Apache-2.0. Model weights and third-party assets have their own notices and licenses; review the upstream `THIRD_PARTY_NOTICES.md` and model notices before commercial distribution. This is not a hosted API: processing speed depends on the visitor's device and browser. A low-memory PC may be slow or run out of memory.

## Run frontend
Open `index.html` in a modern browser, or enable GitHub Pages in repository Settings → Pages.

## Run backend
```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Current limitations
AI background generation, retouch, expand, upscale, and enhance are not connected yet. Background removal uses the BiRefNet-powered BG0 browser engine; performance depends on device, browser, available GPU memory and model download.

**My Studio** · **BY PALIAAPK HUB** · **Developer by ShanPalia**
