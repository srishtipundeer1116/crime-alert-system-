from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import math
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Crime Alert API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
DB_NAME = "crime_db"

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]

# ---------- Models ----------
class CrimeRecord(BaseModel):
    district: str
    crime_type: str
    latitude: float
    longitude: float
    date: str
    time: str
    severity: int = Field(ge=1, le=5)
    description: Optional[str] = ""

class AlertRequest(BaseModel):
    latitude: float
    longitude: float
    radius_km: float = 1.0

# Severity weights
SEVERITY_WEIGHTS = {
    "theft": 1,
    "robbery": 2,
    "sexual_harassment": 3,
    "assault_murders": 4,
    "rape": 5,
    "gangrape": 5,
    "murder": 5,
}

def haversine(lat1, lon1, lat2, lon2):
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1))*math.cos(math.radians(lat2))*math.sin(dlon/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))

# ---------- Routes ----------

@app.get("/")
async def root():
    return {"message": "Crime Alert API is running"}

@app.get("/api/crimes")
async def get_crimes(
    crime_type: Optional[str] = None,
    district: Optional[str] = None,
    limit: int = Query(default=500, le=2000)
):
    query = {}
    if crime_type:
        query["crime_type"] = crime_type
    if district:
        query["district"] = district
    crimes = await db.crimes.find(query, {"_id": 0}).limit(limit).to_list(limit)
    return {"crimes": crimes, "count": len(crimes)}

@app.get("/api/crimes/hotspots")
async def get_hotspots():
    pipeline = [
        {"$group": {
            "_id": "$district",
            "total_crimes": {"$sum": 1},
            "avg_lat": {"$avg": "$latitude"},
            "avg_lon": {"$avg": "$longitude"},
            "crime_types": {"$push": "$crime_type"}
        }},
        {"$sort": {"total_crimes": -1}},
        {"$limit": 20}
    ]
    hotspots = await db.crimes.aggregate(pipeline).to_list(20)
    result = []
    for h in hotspots:
        risk_score = sum(SEVERITY_WEIGHTS.get(ct, 1) for ct in h["crime_types"])
        result.append({
            "district": h["_id"],
            "total_crimes": h["total_crimes"],
            "avg_lat": h["avg_lat"],
            "avg_lon": h["avg_lon"],
            "risk_score": risk_score,
            "risk_level": "HIGH" if risk_score > 5000 else "MEDIUM" if risk_score > 2000 else "LOW"
        })
    return {"hotspots": result}

@app.get("/api/crimes/stats")
async def get_stats():
    pipeline_by_type = [
        {"$group": {"_id": "$crime_type", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}}
    ]
    pipeline_by_district = [
        {"$group": {"_id": "$district", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 15}
    ]
    pipeline_by_hour = [
        {"$group": {"_id": "$hour", "count": {"$sum": 1}}},
        {"$sort": {"_id": 1}}
    ]
    by_type = await db.crimes.aggregate(pipeline_by_type).to_list(20)
    by_district = await db.crimes.aggregate(pipeline_by_district).to_list(15)
    by_hour = await db.crimes.aggregate(pipeline_by_hour).to_list(24)
    total = await db.crimes.count_documents({})
    return {
        "total": total,
        "by_type": by_type,
        "by_district": by_district,
        "by_hour": by_hour
    }

@app.post("/api/alert/check")
async def check_alert(req: AlertRequest):
    all_crimes = await db.crimes.find({}, {"_id": 0}).to_list(5000)
    nearby = []
    for crime in all_crimes:
        dist = haversine(req.latitude, req.longitude, crime["latitude"], crime["longitude"])
        if dist <= req.radius_km:
            nearby.append({**crime, "distance_km": round(dist, 3)})
    if not nearby:
        return {"alert": False, "message": "Area appears safe", "risk_level": "LOW", "nearby_crimes": []}
    total_risk = sum(SEVERITY_WEIGHTS.get(c["crime_type"], 1) for c in nearby)
    risk_level = "HIGH" if total_risk > 20 else "MEDIUM" if total_risk > 8 else "LOW"
    return {
        "alert": risk_level in ["HIGH", "MEDIUM"],
        "message": f"{len(nearby)} crime(s) detected within {req.radius_km} km",
        "risk_level": risk_level,
        "risk_score": total_risk,
        "nearby_crimes": sorted(nearby, key=lambda x: x["distance_km"])[:10]
    }

@app.post("/api/crimes/add")
async def add_crime(crime: CrimeRecord):
    doc = crime.dict()
    doc["hour"] = int(crime.time.split(":")[0]) if crime.time else 0
    doc["created_at"] = datetime.utcnow().isoformat()
    result = await db.crimes.insert_one(doc)
    return {"message": "Crime added", "id": str(result.inserted_id)}

@app.post("/api/seed")
async def seed_data():
    """Seed the DB with sample Delhi crime data"""
    await db.crimes.drop()
    import random
    districts = [
        ("SUNLIGHT COLONY", 28.596, 77.258),
        ("PUNJABI BAGH", 28.668, 77.131),
        ("UTTAM NAGAR", 28.617, 77.058),
        ("NEW ASHOK NAGAR", 28.604, 77.304),
        ("BABARKHANA ROAD", 28.634, 77.226),
        ("MANDIR MARG", 28.640, 77.198),
        ("NANGLOI", 28.671, 77.064),
        ("NANDOLI", 28.655, 77.079),
        ("MOTI NAGAR", 28.658, 77.145),
        ("MAHENDRA PARK", 28.703, 77.178),
        ("CONNAUGHT PLACE", 28.633, 77.220),
        ("CIVIL LINES", 28.680, 77.225),
        ("HUMAYUN NAGAR", 28.561, 77.211),
        ("RAJOURI NAGAR", 28.651, 77.108),
        ("NIRALA NAGAR", 28.628, 77.044),
    ]
    crime_types = ["theft", "robbery", "sexual_harassment", "assault_murders", "rape", "gangrape", "murder"]
    weights = [0.835, 0.072, 0.025, 0.040, 0.020, 0.003, 0.005]
    records = []
    for _ in range(1500):
        d = random.choice(districts)
        ct = random.choices(crime_types, weights=weights)[0]
        lat = d[1] + random.uniform(-0.03, 0.03)
        lon = d[2] + random.uniform(-0.03, 0.03)
        hour = random.randint(0, 23)
        records.append({
            "district": d[0],
            "crime_type": ct,
            "latitude": round(lat, 6),
            "longitude": round(lon, 6),
            "date": f"2024-{random.randint(1,12):02d}-{random.randint(1,28):02d}",
            "time": f"{hour:02d}:{random.randint(0,59):02d}",
            "hour": hour,
            "severity": SEVERITY_WEIGHTS.get(ct, 1),
            "description": f"{ct.replace('_', ' ').title()} reported in {d[0]}",
            "created_at": datetime.utcnow().isoformat()
        })
    await db.crimes.insert_many(records)
    return {"message": f"Seeded {len(records)} crime records"}
