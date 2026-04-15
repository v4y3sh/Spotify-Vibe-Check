import SpotifyPlayer from './SpotifyPlayer'

const MUSIC_EMOJIS = ['🎵', '🎶', '🎸', '🎹', '🎺', '🥁', '🎻', '🎤']

function pickEmoji(str) {
  let hash = 0
  for (let c of str) hash = ((hash << 5) - hash) + c.charCodeAt(0)
  return MUSIC_EMOJIS[Math.abs(hash) % MUSIC_EMOJIS.length]
}

export default function SongCard({ track_id, track_name, artists, popularity, similarity, track_genre, cluster, rank }) {
  const emoji = pickEmoji(track_name + artists)
  const simPct = Math.round(similarity * 100)
  const popPct = Math.min(100, popularity)

  return (
    <div className="song-card">
      <div className="card-rank">#{rank} Match</div>
      <div className="card-music-icon">{emoji}</div>
      <div className="card-track" title={track_name}>{track_name}</div>
      <div className="card-artist" title={artists}>{artists}</div>

      <div className="card-pop-bar" style={{ marginBottom: 12 }}>
        <span className="popularity-label" style={{ fontSize: '0.7rem' }}>Popularity</span>
        <div className="popularity-bar-track">
          <div
            className="popularity-bar-fill"
            style={{ width: `${popPct}%` }}
          />
        </div>
        <span className="popularity-value">{popularity}</span>
      </div>

      <SpotifyPlayer trackId={track_id} compact={true} />

      <div className="card-footer" style={{ marginTop: 14 }}>
        <span className="card-similarity">⚡ {simPct}% vibe match</span>
        {track_genre && (
          <span className="card-genre-tag" title={track_genre}>
            {track_genre}
          </span>
        )}
      </div>
    </div>
  )
}

