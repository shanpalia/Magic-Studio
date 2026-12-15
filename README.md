# My Studio — PaliaAPK HUB

Professional photo editing workspace by PaliaAPK HUB. Developer by ShanPalia.

## Included
- Responsive browser-based editor
- Image upload, preview, and drag-and-drop
- AI background removal in the browser using `@imgly/background-removal` (browser AI model)
- Background color swatches and custom color
- Gradient and background image selection
- Transparent canvas preview
- Compare and PNG export
- FastAPI starter backend with health and capability endpoints

## AI background removal
The background-removal model runs locally in the visitor's browser using `@imgly/background-removal`. No image is uploaded to an AI API server. The first use downloads model assets and may take time; later use can benefit from browser caching. An internet connection is required to load the library and model assets.

The package is distributed under the AGPL license. Review its license and obligations before using this feature in a commercial/public deployment.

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
AI background generation, retouch, expand, upscale, and enhance are not connected yet. Background removal is available through the browser AI model; performance depends on the device and browser.

**My Studio** · **BY PALIAAPK HUB** · **Developer by ShanPalia**
