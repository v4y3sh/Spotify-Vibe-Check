import os
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MinMaxScaler
import numpy as np

app = FastAPI(title="Spotify Vibe Check API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Audio feature columns used for similarity + radar chart
FEATURE_COLS = [
    "danceability", "energy", "speechiness",
    "acousticness", "instrumentalness", "liveness", "valence"
]

# Load and preprocess data at startup
CSV_PATH = os.path.join(os.path.dirname(__file__), "..", "final_spotify_clusters.csv")

print("Loading dataset...")
df = pd.read_csv(CSV_PATH)

# Normalize track_name for case-insensitive lookup
df["track_name_lower"] = df["track_name"].str.strip().str.lower()

# Drop rows missing critical columns
df.dropna(subset=FEATURE_COLS + ["track_name", "cluster"], inplace=True)

# Fix popularity: stored as 0–1 float in this CSV, convert to 0–100 int
if df["popularity"].max() <= 1.0:
    df["popularity"] = (df["popularity"] * 100).round().astype(int)
else:
    df["popularity"] = df["popularity"].round().astype(int)

# Normalize features to [0,1] for cosine similarity
scaler = MinMaxScaler()
df[FEATURE_COLS] = scaler.fit_transform(df[FEATURE_COLS])

print(f"Dataset loaded: {len(df):,} tracks across {df['cluster'].nunique()} clusters.")


def safe_str(val, default=""):
    """Return string or default if NaN."""
    if pd.isna(val):
        return default
    return str(val).strip()


def song_dict(row, extra=None):
    """Build a standard song response dict from a DataFrame row."""
    d = {
        "track_id":   safe_str(row.get("track_id", "")),
        "track_name": safe_str(row["track_name"]),
        "artists":    safe_str(row["artists"]),
        "cluster":    int(row["cluster"]),
        "popularity": int(row["popularity"]) if not pd.isna(row["popularity"]) else 0,
        "track_genre": safe_str(row.get("track_genre", "")),
    }
    if extra:
        d.update(extra)
    return d


@app.get("/search")
def search(q: str = Query(..., min_length=1)):
    """Autocomplete: return top 10 matching track names."""
    q_lower = q.strip().lower()
    matches = df[df["track_name_lower"].str.contains(q_lower, na=False, regex=False)]
    results = (
        matches[["track_id", "track_name", "artists", "popularity", "cluster"]]
        .drop_duplicates(subset=["track_name", "artists"])
        .sort_values("popularity", ascending=False)
        .head(10)
    )
    return [
        {
            "track_id":   safe_str(row["track_id"]),
            "track_name": row["track_name"],
            "artists":    row["artists"],
            "cluster":    int(row["cluster"]),
        }
        for _, row in results.iterrows()
    ]


@app.get("/random")
def random_song():
    """Pick a random cluster, then a random popular song from it."""
    cluster_id = int(df["cluster"].sample(1).values[0])
    cluster_df = df[df["cluster"] == cluster_id]
    popular = cluster_df[cluster_df["popularity"] > 0]
    pool = popular if len(popular) > 0 else cluster_df
    song = pool.sample(1).iloc[0]
    return {
        "track_id":   safe_str(song.get("track_id", "")),
        "track_name": song["track_name"],
        "artists":    song["artists"],
        "cluster":    int(song["cluster"]),
    }


@app.get("/recommend")
def recommend(track: str = Query(..., min_length=1), artist: str = Query(None)):
    """Find a song's cluster and return the top 5 most similar songs via cosine similarity."""
    track_lower = track.strip().lower()

    candidates = df[df["track_name_lower"] == track_lower]
    if candidates.empty:
        raise HTTPException(status_code=404, detail=f"Track '{track}' not found.")

    if artist and len(candidates) > 1:
        by_artist = candidates[candidates["artists"].str.lower().str.contains(artist.lower(), na=False)]
        if not by_artist.empty:
            candidates = by_artist

    song = candidates.iloc[0]
    cluster_id = int(song["cluster"])

    input_features = song[FEATURE_COLS].values.reshape(1, -1)

    cluster_df = df[
        (df["cluster"] == cluster_id) &
        (df["track_name_lower"] != track_lower)
    ].copy()

    if cluster_df.empty:
        raise HTTPException(status_code=404, detail="Not enough songs in this cluster.")

    cluster_features = cluster_df[FEATURE_COLS].values
    similarities = cosine_similarity(input_features, cluster_features)[0]
    cluster_df["similarity"] = similarities

    top5 = (
        cluster_df.sort_values("similarity", ascending=False)
        .drop_duplicates(subset=["track_name", "artists"])
        .head(5)
    )

    radar_values = [round(float(v), 4) for v in input_features[0]]

    return {
        "input_song": {
            **song_dict(song),
            "radar": {
                "labels": FEATURE_COLS,
                "values": radar_values,
            },
        },
        "recommendations": [
            {
                **song_dict(row),
                "similarity": round(float(row["similarity"]), 4),
                "radar": {
                    "labels": FEATURE_COLS,
                    "values": [round(float(v), 4) for v in row[FEATURE_COLS].values],
                },
            }
            for _, row in top5.iterrows()
        ],
    }
