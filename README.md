# 🛡 Geo-Spatial Crime Analysis & Predictive Alerting System

A full-stack urban safety application built with **React + Vite**, **FastAPI**, and **MongoDB**.

---

## 📁 Project Structure

```
crime-alert-system/
├── backend/
│   ├── main.py              ← FastAPI application
│   ├── requirements.txt     ← Python dependencies
│   └── .env                 ← MongoDB connection config
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Dashboard.jsx     ← Stats overview
    │   │   ├── MapView.jsx       ← Interactive crime map
    │   │   ├── AlertChecker.jsx  ← Location safety check
    │   │   ├── Analytics.jsx     ← Charts & trends
    │   │   └── AddCrime.jsx      ← Report new crime
    │   ├── services/api.js       ← Axios API calls
    │   ├── App.jsx               ← Router & sidebar
    │   └── index.css             ← Global styles
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## ⚙️ Prerequisites

Install these before starting:

1. **Python 3.10+** → https://www.python.org/downloads/
2. **Node.js 18+** → https://nodejs.org/
3. **MongoDB Community** → https://www.mongodb.com/try/download/community
4. **VS Code** → https://code.visualstudio.com/

---

## 🚀 How to Run in VS Code

### Step 1 — Open the project

```
File → Open Folder → select crime-alert-system/
```

### Step 2 — Start MongoDB

**Windows:** Search "Services" → start "MongoDB"  
**Mac/Linux:**
```bash
brew services start mongodb-community
# or
sudo systemctl start mongod
```

Verify it's running:
```bash
mongosh
# You should see a prompt. Type exit to quit.
```

---

### Step 3 — Set up Backend

Open a **new terminal** in VS Code (`Ctrl+`` ` ``):

```bash
cd backend

# Create a Python virtual environment
python -m venv venv

# Activate it:
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the backend
uvicorn main:app --reload --port 8000
```

✅ Backend is running at: http://localhost:8000  
✅ API docs at: http://localhost:8000/docs

---

### Step 4 — Set up Frontend

Open a **second terminal** in VS Code (`Ctrl+Shift+`` ` ``):

```bash
cd frontend

# Install Node dependencies
npm install

# Start the dev server
npm run dev
```

✅ Frontend is running at: http://localhost:3000

---

### Step 5 — Seed the Database

1. Open your browser to http://localhost:3000
2. You'll see the Dashboard page
3. Click **"⊕ Seed Sample Data"** button
4. This loads 1,500 sample Delhi crime records into MongoDB

---

## 🗺️ Features

| Page | Description |
|------|-------------|
| **Dashboard** | Stats overview, crime-by-type pie chart, district bar chart, hourly line chart |
| **Crime Map** | Interactive Leaflet map — toggle between individual crime points and risk hotspots |
| **Alert Checker** | Enter coordinates (or click map) to get real-time area safety assessment |
| **Analytics** | Radar chart, risk score table, hourly trends, district comparisons |
| **Report Crime** | Add new crime records with severity rating to the database |

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/crimes` | List crimes (filterable) |
| GET | `/api/crimes/hotspots` | Aggregated hotspot data |
| GET | `/api/crimes/stats` | Statistics for charts |
| POST | `/api/alert/check` | Check safety at coordinates |
| POST | `/api/crimes/add` | Add a new crime record |
| POST | `/api/seed` | Seed sample data |

---

## 🧠 Algorithm Details

### Risk Score Formula
```
Risk Score = Crime Frequency × Severity Weight

Severity Weights:
  theft             → 1
  robbery           → 2
  sexual_harassment → 3
  assault_murders   → 4
  rape              → 5
  gangrape          → 5
  murder            → 5
```

### Alert Logic
- Haversine formula calculates distance from user location to every crime point
- Crimes within `radius_km` are collected
- Sum of severity weights = risk score
- HIGH: score > 20 | MEDIUM: score > 8 | LOW: score ≤ 8

### Hotspot Detection
- MongoDB aggregation groups crimes by district
- Clusters calculated using crime frequency + weighted severity
- Visualized as scaled circles on the map

---

## 🔧 VS Code Recommended Extensions

- **Python** (ms-python.python)
- **Pylance** (ms-python.vscode-pylance)
- **ES7+ React/Redux/React-Native snippets**
- **Prettier**
- **MongoDB for VS Code** (mongodb.mongodb-vscode)

---

## 🐛 Troubleshooting

**Backend won't start:**  
→ Make sure venv is activated (`venv\Scripts\activate` on Windows)  
→ Check MongoDB is running: `mongosh`

**Frontend shows "Failed to check alert":**  
→ Backend must be running on port 8000  
→ Check vite.config.js proxy config

**Map not showing:**  
→ Internet required for map tiles (CartoDB Dark Matter)

**No data on Dashboard:**  
→ Click "Seed Sample Data" button first
# crime-alert-system-
