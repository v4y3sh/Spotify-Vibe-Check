# 🎵 Spotify Vibe Check

A full-stack, content-based music recommendation engine that analyzes the explicit "vibe" (audio features) of your favorite Spotify tracks and visually recommends mathematically identical songs. 

![Project Interface](https://via.placeholder.com/800x400?text=Insert+Screenshot+Here) *(Replace this line with an actual screenshot of your site)*

## 🚀 Key Features
- **Smart Recommendations:** Uses `Cosine Similarity` to find songs with the exact same multidimensional vibe (energy, danceability, acousticness).
- **Vibe Visualization:** Features interactive **Radar Charts** that dynamically map and compare the mathematical audio features between tracks.
- **Lightning Fast:** Employs **K-Means Clustering** on the dataset prior to runtime for highly optimized, instant $O(N/k)$ search queries.
- **Embedded Audio:** Listen directly in the application using native Spotify embedded web players.

## 🛠️ Tech Stack
- **Frontend:** React, Vite, Chart.js (or Recharts), CSS
- **Backend:** Python, FastAPI, Uvicorn
- **Machine Learning Layer:** Scikit-Learn, Pandas

---

## 💻 Running the Project Locally

The application uses an offline-first pre-clustered dataset (`final_spotify_clusters.csv`). You do **not** need to register for a Spotify Developer API key to run this locally!

### 1. Start the Backend Data Server (Terminal 1)
```bash
cd backend

# Create and activate a Virtual Environment
python3 -m venv venv
source venv/bin/activate  # On Windows, use: venv\Scripts\activate

# Install dependencies and run FastAPI
pip install -r requirements.txt
uvicorn main:app --reload
```
*The backend API will start running at `http://127.0.0.1:8000`*

### 2. Start the Frontend Application (Terminal 2)
```bash
cd frontend

# Install Node modules
npm install

# Start the Vite development environment
npm run dev
```
*The frontend will start running at `http://localhost:5173`. Open this URL in your browser to view the application!*

---

## 🧠 How the Algorithm Works

Traditional recommendation algorithms (like Collaborative Filtering) often suffer from popularity biases. **Spotify Vibe Check** instead uses pure **Content-Based Filtering**:

1. **Preprocessing (K-Means):** The massive dataset of tracks was grouped into localized regions via Unsupervised K-Means Clustering based strictly on their audio features (ignoring artist/genre tags).
2. **Real-time Query (Cosine Similarity):** When a user selects a track, the backend filters down to that track's designated cluster matrix and executes a Cosine Similarity vector dot-product.
3. **Result:** The system strictly returns the top 5 tracks that share the exact emotional and acoustic geometry, proving high precision similarity scores (usually $>0.95$).
