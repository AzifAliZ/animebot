import random
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datasets import load_dataset
import uvicorn

app = FastAPI(title="Anime Waifu Bot API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load dataset and group by trait
print("Loading dataset...")
try:
    dataset = load_dataset("scryptiam/anime-waifu-personality-chat")["train"]
    print(f"Dataset loaded with {len(dataset)} samples.")
    
    # Group by trait
    responses_by_trait = {}
    for sample in dataset:
        trait = sample["trait"]
        if trait not in responses_by_trait:
            responses_by_trait[trait] = []
        responses_by_trait[trait].append(sample)
    
    print(f"Loaded {len(responses_by_trait)} unique traits: {list(responses_by_trait.keys())}")
    
except Exception as e:
    print(f"Error loading dataset: {e}")
    dataset = []
    responses_by_trait = {}

class ChatRequest(BaseModel):
    message: str
    trait: str

@app.get("/")
def health_check():
    return {"status": "online", "message": "Waifu Bot is ready to chat!"}

@app.get("/characters")
def get_characters():
    return {"characters": list(responses_by_trait.keys())}

@app.post("/chat")
def chat(request: ChatRequest):
    if not dataset:
        raise HTTPException(status_code=503, detail="Dataset not available")
    
    available_responses = responses_by_trait.get(request.trait)
    
    if not available_responses:
        # Fallback to random if trait not found or not specified properly
        available_responses = dataset
    
    sample = random.choice(available_responses)
    
    return {
        "trait": sample["trait"],
        "dialogue": sample["dialogue"],
        "user_message": request.message
    }

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
