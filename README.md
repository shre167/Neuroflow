# NeuroFlow v2.0 — AI Cognitive Health Assistant

## Project Structure
```
neuroflow/
├── backend/
│   ├── main.py              ← FastAPI server (ML + RAG + NLP)
│   ├── requirements.txt
│   └── start.sh
├── neuroflow_models/        ← Place here after downloading from Colab
│   ├── xgb_stress.pkl
│   ├── scaler.pkl
│   ├── label_encoders.pkl
│   └── feature_columns.pkl
├── neuroflow_rag/           ← Place here after downloading from Colab
│   ├── faiss_index.bin
│   ├── knowledge_chunks.pkl
│   ├── config.json
│   └── last_session.json
└── src/                     ← React frontend
    ├── utils/mlUtils.ts     ← Upgraded with real API calls
    ├── utils/llmUtils.ts    ← Gemini prompt builders
    └── pages/               ← All 10 pages
```

## Quick Start

### Step 1: Place model files
```
neuroflow_models/  →  project root
neuroflow_rag/     →  project root
```

### Step 2: Start backend
```bash
bash backend/start.sh
```
Verify at: http://localhost:8000/health
Test pipeline: POST http://localhost:8000/test-pipeline

### Step 3: Start frontend
```bash
cp .env.example .env
# Add your Gemini API key to .env
npm install
npm run dev
```
App at: http://localhost:3000

### Step 4: Test the integration
Open http://localhost:8000/docs
Run POST /test-pipeline to verify all 10 pipeline steps work

## API Endpoints
| Endpoint | Method | Purpose |
|----------|--------|---------|
| /health | GET | Server + model status |
| /predict | POST | XGBoost stress prediction + SHAP |
| /rag | POST | FAISS knowledge retrieval |
| /chat-context | POST | Full RAG-enhanced chat prompt |
| /test-pipeline | POST | End-to-end pipeline test |
| /docs | GET | Interactive API documentation |

## Pipeline Flow
```
User Input → NLP (intent + entities) → XGBoost (predict) →
SHAP (explain) → FAISS RAG (retrieve) → Gemini (narrate) → Response
```
