# My Studio — PaliaAPK HUB

Professional photo editing workspace by PaliaAPK HUB. Developer by ShanPalia.

## Included
- Responsive browser-based editor
- Image upload and preview
- Background color swatches and custom color
- Gradient and background image selection
- Transparent canvas preview
- Compare and PNG export
- FastAPI starter backend with health and capability endpoints

## Run frontend
Open `index.html` in a browser, or enable GitHub Pages in repository Settings → Pages.

## Run backend
```bash
cd backend
python -m venv .venv
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Important
This is the first UI starter. AI background removal and AI background generation are not connected yet. The editor currently changes the canvas background behind the uploaded image; it does not automatically isolate the foreground subject. An AI segmentation model/API will be connected in a later phase.

**My Studio** · **BY PALIAAPK HUB** · **Developer by ShanPalia**
