#!/bin/bash
set -e
echo "================================================"
echo " NeuroFlow Backend — Starting"
echo "================================================"

# Check model files exist
if [ ! -f "neuroflow_models/xgb_stress.pkl" ]; then
  echo "ERROR: neuroflow_models/xgb_stress.pkl not found"
  echo "Place the neuroflow_models/ folder in the project root"
  exit 1
fi

if [ ! -f "neuroflow_rag/faiss_index.bin" ]; then
  echo "ERROR: neuroflow_rag/faiss_index.bin not found"
  echo "Place the neuroflow_rag/ folder in the project root"
  exit 1
fi

echo "✅ Model files found"
cd backend
pip install -r requirements.txt -q
echo "✅ Dependencies installed"
echo "🚀 Starting FastAPI on http://localhost:8000"
echo "📖 API docs at http://localhost:8000/docs"
echo "🧪 Test pipeline at http://localhost:8000/test-pipeline"
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
