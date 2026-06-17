# Image Caption Generator

A full-stack Generative AI project that uploads an image and returns a natural-language caption using the BLIP vision-language model.

## Stack

- React + Vite frontend
- FastAPI backend
- Hugging Face Transformers
- `Salesforce/blip-image-captioning-base`

## Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

The API runs at `http://127.0.0.1:8001`.

## Frontend Setup

```bash
cd frontend
npm install

```

The app runs at `http://127.0.0.1:5173`.

## API

- `GET /health` returns API status.
- `POST /caption` accepts an image file as multipart form data with the field name `file`.

The first caption request may take longer because the BLIP model is downloaded and loaded.
