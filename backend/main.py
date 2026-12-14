# ============================================================
# FILE: backend/main.py
# NeuroFlow v2.0 — Real Model Integration
# ============================================================

from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List, Dict, Any
import os
import threading
from pathlib import Path
from datetime import datetime
from dotenv import load_dotenv
import httpx

try:
    import truststore
    truststore.inject_into_ssl()
except Exception:
    pass

BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "neuroflow_models"
RAG_DIR = BASE_DIR / "neuroflow_rag"

load_dotenv(BASE_DIR / ".env")

GEMINI_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.8-flash",
    "gemini-3.6-flash",
    "gemini-flash-latest",
]

models = {}
models_ready = threading.Event()

def _load_models():
    print("================================================", flush=True)
    print(" NeuroFlow Backend — Loading Models", flush=True)
    print("================================================", flush=True)
    try:
        import joblib
        import pickle
        import faiss

        # Load ML Models
        try:
            models["xgb_model"] = joblib.load(MODELS_DIR / "xgb_stress.pkl")
            print(f"✅ Loaded xgb_stress.pkl ({os.path.getsize(MODELS_DIR / 'xgb_stress.pkl')} bytes)", flush=True)
            models["scaler"] = joblib.load(MODELS_DIR / "scaler.pkl")
            print(f"✅ Loaded scaler.pkl ({os.path.getsize(MODELS_DIR / 'scaler.pkl')} bytes)", flush=True)
            models["label_encoders"] = joblib.load(MODELS_DIR / "label_encoders.pkl")
            print(f"✅ Loaded label_encoders.pkl ({os.path.getsize(MODELS_DIR / 'label_encoders.pkl')} bytes)", flush=True)
            models["feature_cols"] = joblib.load(MODELS_DIR / "feature_columns.pkl")
            print(f"✅ Loaded feature_columns.pkl ({os.path.getsize(MODELS_DIR / 'feature_columns.pkl')} bytes)", flush=True)
        except Exception as e:
            print(f"⚠️ Error loading ML models: {e}", flush=True)

        # Load RAG Models
        try:
            models["faiss_index"] = faiss.read_index(str(RAG_DIR / "faiss_index.bin"))
            print(f"✅ Loaded faiss_index.bin ({os.path.getsize(RAG_DIR / 'faiss_index.bin')} bytes)", flush=True)
            with open(RAG_DIR / "knowledge_chunks.pkl", "rb") as f:
                models["knowledge_chunks"] = pickle.load(f)
            print(f"✅ Loaded knowledge_chunks.pkl ({os.path.getsize(RAG_DIR / 'knowledge_chunks.pkl')} bytes)", flush=True)
            try:
                from fastembed import TextEmbedding
                models["embedder"] = TextEmbedding(model_name="sentence-transformers/all-MiniLM-L6-v2")
                models["embedder_type"] = "fastembed"
                print("✅ Loaded FastEmbed ONNX (all-MiniLM-L6-v2)", flush=True)
            except ImportError:
                from sentence_transformers import SentenceTransformer
                try:
                    models["embedder"] = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2", local_files_only=True)
                except Exception:
                    models["embedder"] = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
                models["embedder_type"] = "sentence_transformers"
                print("✅ Loaded SentenceTransformer (all-MiniLM-L6-v2)", flush=True)
        except Exception as e:
            print(f"⚠️ Error loading RAG models: {e}", flush=True)
    finally:
        models_ready.set()

@asynccontextmanager
async def lifespan(app: FastAPI):
    models_ready.clear()
    threading.Thread(target=_load_models, daemon=True).start()
    yield
    models.clear()
    models_ready.clear()

app = FastAPI(lifespan=lifespan)

cors_origins_env = os.environ.get("CORS_ORIGINS", "*").strip()
allow_origins = [o.strip() for o in cors_origins_env.split(",") if o.strip()] if cors_origins_env != "*" else ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=False if allow_origins == ["*"] else True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictRequest(BaseModel):
    sleep_hours: float
    water_glasses: float
    work_hours: float
    screen_time: float
    caffeine: int
    sugar_score: int
    protein_score: int
    activity: str
    exam_week: bool
    breakfast: str
    lunch: str
    snack: str
    dinner: str
    age: int
    gender: str
    occupation: str
    diet_type: str
    city: str
    day_of_week: Optional[str] = None

class RagRequest(BaseModel):
    query: str
    k: int = 3

class ChatContextRequest(BaseModel):
    user_message: str
    scores: Dict[str, Any]
    shap_data: List[Dict[str, Any]]
    user_profile: Dict[str, Any]
    today_log: Dict[str, Any]
    chat_history: List[Dict[str, str]]

class LLMRequest(BaseModel):
    prompt: str
    temperature: float = 0.2

@app.get("/")
async def root():
    return {
        "service": "NeuroFlow v2.0 API",
        "status": "ok",
        "docs": "/docs",
        "health": "/health",
    }

@app.get("/health")
async def health():
    return {
        "status": "ok",
        "models_ready": models_ready.is_set(),
        "model": "XGBoost loaded" if "xgb_model" in models else ("loading" if not models_ready.is_set() else "fallback mode"),
        "rag": f"FAISS loaded ({len(models.get('knowledge_chunks', []))} chunks)" if "faiss_index" in models else ("loading" if not models_ready.is_set() else "unavailable"),
        "embedder": "all-MiniLM-L6-v2 loaded" if "embedder" in models else ("loading" if not models_ready.is_set() else "unavailable"),
        "feature_count": len(models.get("feature_cols", [])),
        "timestamp": datetime.now().isoformat()
    }

def process_prediction(req: PredictRequest):
    models_ready.wait(timeout=120)

    import numpy as np
    import xgboost as xgb

    # 1. Map fields & 2. Compute derived features
    water_liters = req.water_glasses * 0.25
    sleep_debt_hrs = max(0.0, 7.0 - req.sleep_hours)
    hydration_deficit_glasses = max(0.0, 8.0 - req.water_glasses)
    work_overload_hrs = max(0.0, req.work_hours - 8.0)
    nutritional_quotient = min(10.0, max(0.0,
        req.protein_score * 0.4 +
        (10 - req.sugar_score) * 0.3 +
        (req.water_glasses / 10.0) * 10 * 0.2 +
        (1 if req.breakfast != "Skipped" else 0) * 10 * 0.1
    ))
    day_of_week = req.day_of_week or datetime.now().strftime("%a")
    is_weekend = 1 if day_of_week in ["Sat", "Sun"] else 0

    cat_cols = ["day_of_week", "city", "gender", "occupation", "diet_type",
                "physical_activity", "breakfast", "lunch", "snack", "dinner"]
    
    raw_data = {
        "day_of_week": day_of_week,
        "is_weekend": is_weekend,
        "city": req.city,
        "age": req.age,
        "gender": req.gender,
        "occupation": req.occupation,
        "diet_type": req.diet_type,
        "sleep_hours": req.sleep_hours,
        "water_glasses": req.water_glasses,
        "water_liters": water_liters,
        "work_study_hours": req.work_hours,
        "screen_time_hours": req.screen_time,
        "caffeine_cups": req.caffeine,
        "physical_activity": req.activity,
        "breakfast": req.breakfast,
        "lunch": req.lunch,
        "snack": req.snack,
        "dinner": req.dinner,
        "sugar_score_0_10": req.sugar_score,
        "protein_score_0_10": req.protein_score,
        "nutritional_quotient": nutritional_quotient,
        "exam_deadline_week": 1 if req.exam_week else 0,
        "iron_deficient_flag": 0,
        "b12_deficient_flag": 0,
        "vitamin_d_low_flag": 0,
        "calcium_low_flag": 0,
        "sleep_debt_hrs": sleep_debt_hrs,
        "hydration_deficit_glasses": hydration_deficit_glasses,
        "work_overload_hrs": work_overload_hrs
    }

    # 3. Encode categoricals
    encoded_data = raw_data.copy()
    if "label_encoders" in models:
        for col in cat_cols:
            le = models["label_encoders"].get(col)
            if le:
                val = raw_data[col]
                if val in le.classes_:
                    encoded_data[col] = int(le.transform([val])[0])
                else:
                    encoded_data[col] = int(le.transform([le.classes_[0]])[0])

    # 4. Build feature array
    feature_cols = models.get("feature_cols", list(encoded_data.keys()))
    feature_vector = [encoded_data[col] for col in feature_cols]
    feature_array = np.array(feature_vector).reshape(1, -1)

    # 5. Scale
    if "scaler" in models:
        scaled_array = models["scaler"].transform(feature_array)
    else:
        scaled_array = feature_array

    # 6. Predict & 8. SHAP
    if "xgb_model" in models:
        xgb_model = models["xgb_model"]
        pred_class = int(xgb_model.predict(scaled_array)[0])
        proba = xgb_model.predict_proba(scaled_array)[0]
        classes = ["Low", "Medium", "High"]
        stress_class = classes[pred_class]
        confidence = float(np.max(proba)) * 100
        proba_dict = {"Low": float(proba[0]), "Medium": float(proba[1]), "High": float(proba[2])}
        model_used = "XGBoost"

        try:
            # Native XGBoost TreeSHAP avoids importing heavy shap/numba/llvmlite packages
            contribs = xgb_model.get_booster().predict(
                xgb.DMatrix(scaled_array),
                pred_contribs=True,
            )
            if contribs.ndim == 3:
                class_shap = contribs[0, pred_class, :-1]
            else:
                class_shap = contribs[0, :-1]

            shap_objects = []
            READABLE = {
                "sleep_hours": "Sleep duration",
                "sleep_debt_hrs": "Sleep deficit",
                "work_study_hours": "Work hours",
                "work_overload_hrs": "Work overload",
                "sugar_score_0_10": "Sugar intake",
                "protein_score_0_10": "Protein intake",
                "water_liters": "Hydration",
                "water_glasses": "Water intake",
                "hydration_deficit_glasses": "Hydration deficit",
                "caffeine_cups": "Caffeine intake",
                "screen_time_hours": "Screen time",
                "exam_deadline_week": "Exam/deadline pressure",
                "nutritional_quotient": "Nutritional quality",
                "physical_activity": "Physical activity",
                "occupation": "Occupation",
                "age": "Age",
                "is_weekend": "Weekend",
            }

            for i, col in enumerate(feature_cols):
                val = class_shap[i]
                if abs(val) > 0:
                    shap_objects.append({
                        "feature": col,
                        "shap_value": float(val),
                        "direction": "increases" if val > 0 else "decreases",
                        "user_value": str(raw_data[col]),
                        "readable_name": READABLE.get(col, col.replace("_", " ").title())
                    })

            shap_objects.sort(key=lambda x: abs(x["shap_value"]), reverse=True)
            shap_top = shap_objects[:8]
        except Exception as e:
            print(f"SHAP error: {e}")
            shap_top = []

    else:
        # Fallback
        stress_class = "Medium"
        proba_dict = {"Low": 0.2, "Medium": 0.5, "High": 0.3}
        confidence = 50.0
        model_used = "fallback"
        shap_top = []

    # 7. Compute derived scores
    stress_est = int(proba_dict["Low"]*20 + proba_dict["Medium"]*55 + proba_dict["High"]*85)
    bfi = int(max(0, min(100,
        35 + max(0, 7 - req.sleep_hours)*8
        + req.sugar_score*1.5
        + max(0, 5 - req.water_glasses)*2
        + req.screen_time*0.8
        + (10 if req.exam_week else 0)
        - (4 if req.activity in ["Moderate", "Vigorous"] else 0)
    )))
    attention = int(max(0, min(100, 95 - stress_est*0.45 - bfi*0.25)))
    mes = int(max(0, min(100,
        30 + (req.sleep_hours/8)*25
        + (water_liters/2.5)*18
        + req.protein_score*1.8
        - req.sugar_score*1.5
        + (10 if req.activity in ["Moderate", "Vigorous"] else 0)
    )))

    return {
        "step1_field_mapping": raw_data,
        "step2_derived_features": {
            "sleep_debt_hrs": sleep_debt_hrs,
            "water_liters": water_liters,
            "hydration_deficit_glasses": hydration_deficit_glasses,
            "work_overload_hrs": work_overload_hrs,
            "nutritional_quotient": nutritional_quotient,
            "is_weekend": is_weekend
        },
        "step3_encoded_categoricals": encoded_data,
        "step4_feature_vector": feature_vector,
        "step5_scaled_vector": scaled_array.tolist()[0],
        "step6_raw_prediction": {
            "class_idx": 1 if model_used == "fallback" else int(pred_class),
            "probabilities": [proba_dict["Low"], proba_dict["Medium"], proba_dict["High"]]
        },
        "step7_final_scores": {
            "stress_class": stress_class,
            "stress_est": stress_est,
            "bfi": bfi,
            "attention": attention,
            "mes": mes
        },
        "step8_shap_top5": shap_top,
        "step10_full_response": {
            "stress_class": stress_class,
            "stress_est": stress_est,
            "confidence": confidence,
            "proba": proba_dict,
            "bfi": bfi,
            "attention": attention,
            "mes": mes,
            "shap_data": shap_top,
            "model_used": model_used
        }
    }

@app.post("/predict")
async def predict(req: PredictRequest):
    try:
        res = process_prediction(req)
        return res["step10_full_response"]
    except Exception as e:
        print(f"Prediction error: {e}")
        return {"error": str(e)}

@app.post("/rag")
async def rag(req: RagRequest):
    try:
        import numpy as np

        models_ready.wait(timeout=120)
        if "faiss_index" not in models or "embedder" not in models:
            return {"chunks": [], "scores": [], "indices": []}

        embedder = models["embedder"]
        faiss_index = models["faiss_index"]
        knowledge_chunks = models["knowledge_chunks"]

        if models.get("embedder_type") == "fastembed":
            vec = np.array(list(embedder.embed([req.query])), dtype="float32")
            norm = np.linalg.norm(vec, axis=1, keepdims=True)
            query_embedding = vec / np.maximum(norm, 1e-12)
        else:
            query_embedding = embedder.encode([req.query], normalize_embeddings=True).astype('float32')
        distances, indices = faiss_index.search(query_embedding, req.k)

        chunks = [knowledge_chunks[i] for i in indices[0] if i < len(knowledge_chunks)]
        return {
            "chunks": chunks,
            "scores": distances[0].tolist(),
            "indices": indices[0].tolist()
        }
    except Exception as e:
        print(f"RAG error: {e}")
        return {"chunks": [], "scores": [], "indices": []}

@app.post("/chat-context")
async def chat_context(req: ChatContextRequest):
    try:
        msg_lower = req.user_message.lower()
        intent_map = {
            "stress_query":    ["stress","anxious","pressure","overwhelm","tense"],
            "cognitive_query": ["focus","foggy","brain","concentrate","memory","tired"],
            "nutrition_query": ["eat","food","diet","meal","dal","rice","protein"],
            "sleep_query":     ["sleep","rest","insomnia","fatigue","exhausted"],
            "workout_query":   ["exercise","workout","gym","walk","yoga","run"],
            "hydration_query": ["water","hydration","drink","dehydrated","thirsty"],
            "prediction_req":  ["predict","check","score","risk","analyse"],
        }

        intent = "general_query"
        for k, v in intent_map.items():
            if any(word in msg_lower for word in v):
                intent = k
                break

        rag_query = f"{req.user_message} {intent}"
        rag_res = await rag(RagRequest(query=rag_query, k=3))
        rag_chunks = rag_res.get("chunks", [])

        instruction = ""
        if intent == "stress_query": instruction = "Focus on sleep debt and work overload from SHAP"
        elif intent == "cognitive_query": instruction = "Focus on BFI, screen time, and hydration"
        elif intent == "nutrition_query": instruction = "Focus on meal scores and Indian food alternatives"
        elif intent == "sleep_query": instruction = "Focus on sleep hours, caffeine timing, screen curfew"
        elif intent == "workout_query": instruction = "Focus on physical_activity field"
        elif intent == "hydration_query": instruction = "Focus on water intake vs 8-glass target"
        elif intent == "prediction_req": instruction = "Present all 4 scores clearly with SHAP causes"

        prompt = f"""System: You are NeuroFlow, a health assistant for urban Indians.
User Profile: {req.user_profile}
Today's Log: {req.today_log}
Current Scores: {req.scores}
Top SHAP Causes: {req.shap_data[:3]}
RAG Context: {' | '.join(rag_chunks)}
Chat History: {req.chat_history}
Instruction: {instruction}
User Message: {req.user_message}
"""
        return {
            "prompt": prompt,
            "intent": intent,
            "rag_chunks": rag_chunks,
            "context_summary": f"User is a {req.user_profile.get('age')}yo {req.user_profile.get('occupation')} in {req.user_profile.get('city')}."
        }
    except Exception as e:
        print(f"Chat context error: {e}")
        return {"prompt": "", "intent": "general_query", "rag_chunks": [], "context_summary": ""}

@app.post("/test-pipeline")
async def test_pipeline():
    try:
        test_req = PredictRequest(
            sleep_hours=5.0, water_glasses=3.0, work_hours=11.0,
            screen_time=8.0, caffeine=4, sugar_score=7,
            protein_score=3, activity="Sedentary", exam_week=True,
            breakfast="Cornflakes with milk", lunch="Fast food (burger/pizza)",
            snack="Cold drink", dinner="Biryani",
            age=24, gender="Male", occupation="Software Engineer",
            diet_type="Vegetarian", city="Bengaluru", day_of_week="Mon"
        )

        res = process_prediction(test_req)
        
        rag_res = await rag(RagRequest(query="stress and sleep", k=3))
        res["step9_rag_retrieved"] = rag_res.get("chunks", [])
        
        return res
    except Exception as e:
        print(f"Test pipeline error: {e}")
        return {"error": str(e)}

@app.post("/llm")
async def generate_llm(req: LLMRequest):
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_gemini_api_key_here":
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY is not configured on the backend server.",
        )

    payload = {
        "contents": [{"parts": [{"text": req.prompt}]}],
        "generationConfig": {"temperature": req.temperature},
    }
    last_error = None
    async with httpx.AsyncClient(timeout=10.0) as client:
        for model_name in GEMINI_MODELS:
            try:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent"
                resp = await client.post(url, params={"key": api_key}, json=payload)
                if resp.status_code != 200:
                    last_error = f"{model_name} HTTP {resp.status_code}: {resp.text[:300]}"
                    print(f"Gemini error ({model_name}): {last_error}", flush=True)
                    continue
                data = resp.json()
                parts = data.get("candidates", [{}])[0].get("content", {}).get("parts", [])
                text = "".join(p.get("text", "") for p in parts).strip()
                if text:
                    return {"text": text, "model_used": model_name}
                last_error = f"{model_name} returned empty response"
            except Exception as e:
                print(f"Gemini error ({model_name}): {e}", flush=True)
                last_error = str(e)

    raise HTTPException(
        status_code=502,
        detail=f"All Gemini models failed: {last_error or 'unknown error'}",
    )
