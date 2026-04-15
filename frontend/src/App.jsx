import { useState, useEffect } from 'react'
import SearchBar from './components/SearchBar'
import RadarChart from './components/RadarChart'
import SongCard from './components/SongCard'
import LoadingSpinner from './components/LoadingSpinner'
import MathModal from './components/MathModal'
import SpotifyPlayer from './components/SpotifyPlayer'

const API_BASE = '/api'

export default function App() {
  const [loading, setLoading] = useState(false)
  const [surpriseLoading, setSurpriseLoading] = useState(false)
  const [error, setError] = useState(null)
  const [result, setResult] = useState(null)
  const [showMathModal, setShowMathModal] = useState(false)
  
  // Ambient cursor effect
  useEffect(() => {
    function handleMouseMove(e) {
      document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`)
      document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`)
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  async function fetchRecommendations(trackName, artistName) {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const params = new URLSearchParams({ track: trackName, artist: artistName })
      const res = await fetch(`${API_BASE}/recommend?${params}`)
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.detail || 'Failed to fetch recommendations.')
      }
      const data = await res.json()
      setResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleSongSelect(item) {
    await fetchRecommendations(item.track_name, item.artists)
  }

  async function handleSurpriseMe() {
    setSurpriseLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_BASE}/random`)
      if (!res.ok) throw new Error('Could not fetch a random song.')
      const item = await res.json()
      await fetchRecommendations(item.track_name, item.artists)
    } catch (e) {
      setError(e.message)
      setLoading(false)
    } finally {
      setSurpriseLoading(false)
    }
  }

  const song = result?.input_song
  const recs  = result?.recommendations ?? []

  return (
    <div className="app">
      <div className="ambient-mouse" />

      {/* Math Modal */}
      {showMathModal && <MathModal onClose={() => setShowMathModal(false)} />}

      {/* ── Header ── */}
      <header className="header">
        <div className="header-badge">
          <span className="dot" />
          AI-Powered Music Clustering
        </div>
        <h1>Spotify Vibe Check</h1>
        <p className="header-sub">
          Find songs that match your exact vibe — powered by K-Means clusters &amp; Cosine Similarity.
        </p>
      </header>

      {/* ── Main ── */}
      <main className="main-content">
        {/* Search + Surprise Me */}
        <section className="search-section">
          <SearchBar onSelect={handleSongSelect} />

          <div className="search-actions">
            <button
              id="surprise-me-btn"
              className="surprise-btn"
              onClick={handleSurpriseMe}
              disabled={surpriseLoading || loading}
            >
              {surpriseLoading ? (
                <>
                  <span className="btn-spinner" />
                  Finding a vibe...
                </>
              ) : (
                <>🎲 Discover New Vibe</>
              )}
            </button>
          </div>
        </section>

        {/* States */}
        {(loading || surpriseLoading) && !result && (
          <LoadingSpinner message="Analysing vibe &amp; finding matches..." />
        )}

        {error && (
          <div className="error-box">⚠️ {error}</div>
        )}

        {!loading && !surpriseLoading && !error && !result && (
          <div className="empty-state">
            <div className="emoji">🎧</div>
            <p>
              Search for any song above — or hit <strong style={{ color: 'var(--green)' }}>Discover New Vibe</strong> to explore
              a random cluster. Each song shows its <strong style={{ color: 'var(--green)' }}>vibe radar</strong> and top 5 most similar tracks.
            </p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="vibe-result">

            {/* ── Input Song Hero ── */}
            <div className="selected-song-hero">
              <div className="song-hero-info">
                {song.track_genre && (
                  <span className="hero-genre-tag">🎵 {song.track_genre}</span>
                )}
                <div className="hero-track-name">{song.track_name}</div>
                <div className="hero-artist">{song.artists}</div>
                <div className="hero-cluster" style={{ marginBottom: '8px' }}>
                  Cluster:
                  <span className="cluster-pill">{song.cluster}</span>
                </div>
                <div className="popularity-row">
                  <span className="popularity-label">Popularity</span>
                  <div className="popularity-bar-track">
                    <div
                      className="popularity-bar-fill"
                      style={{ width: `${Math.min(100, song.popularity)}%` }}
                    />
                  </div>
                  <span className="popularity-value">{song.popularity}</span>
                </div>
                
                <SpotifyPlayer trackId={song.track_id} />
              </div>

              <div className="radar-wrapper">
                <div className="radar-title-row">
                  <span className="radar-title">🎛️ Vibe Fingerprint</span>
                  <button
                    id="math-info-btn"
                    className="info-btn"
                    onClick={() => setShowMathModal(true)}
                    title="How does this work?"
                    aria-label="Math breakdown"
                  >
                    ⓘ
                  </button>
                </div>
                <RadarChart
                  labels={song.radar.labels}
                  values={song.radar.values}
                  color="#1DB954"
                  label={song.track_name}
                />
              </div>
            </div>

            {/* ── Recommendations ── */}
            {recs.length > 0 && (
              <>
                <div className="section-header">
                  <span className="section-title">🔥 Same Vibe Songs</span>
                  <div className="section-line" />
                  <span className="section-count">{recs.length} tracks</span>
                </div>
                <div className="recommendations-grid">
                  {recs.map((rec, i) => (
                    <SongCard
                      key={`${rec.track_name}-${rec.artists}-${i}`}
                      rank={i + 1}
                      {...rec}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="footer">
        Built with <span>♥</span> using FastAPI &amp; React · K-Means + Cosine Similarity
      </footer>
    </div>
  )
}
