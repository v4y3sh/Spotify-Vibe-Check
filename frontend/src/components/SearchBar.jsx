import { useState, useEffect, useRef } from 'react'

const API_BASE = '/api'

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

export default function SearchBar({ onSelect }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const debouncedQuery = useDebounce(query, 300)
  const wrapperRef = useRef(null)

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([])
      setOpen(false)
      return
    }
    setLoading(true)
    fetch(`${API_BASE}/search?q=${encodeURIComponent(debouncedQuery)}`)
      .then(r => r.json())
      .then(data => {
        setResults(Array.isArray(data) ? data : [])
        setOpen(true)
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false))
  }, [debouncedQuery])

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handleSelect(item) {
    setQuery(item.track_name)
    setOpen(false)
    onSelect(item)
  }

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <div className="search-input-container">
        <span className="search-icon">
          {loading ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="8"
                style={{ animation: 'ring-spin 1s linear infinite', transformOrigin: 'center' }} />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
            </svg>
          )}
        </span>
        <input
          id="song-search-input"
          className="search-input"
          type="text"
          placeholder="Search for a song... (e.g. Comedy, Brave, Shape of You)"
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          autoComplete="off"
        />
      </div>

      {open && results.length > 0 && (
        <div className="search-dropdown">
          {results.map((item, i) => (
            <div
              key={`${item.track_name}-${item.artists}-${i}`}
              className="dropdown-item"
              onMouseDown={() => handleSelect(item)}
            >
              <div className="dropdown-item-left">
                <span className="dropdown-track">{item.track_name}</span>
                <span className="dropdown-artist">{item.artists}</span>
              </div>
              <span className="dropdown-cluster-badge">Cluster {item.cluster}</span>
            </div>
          ))}
        </div>
      )}

      {open && debouncedQuery.length >= 2 && results.length === 0 && !loading && (
        <div className="search-dropdown">
          <div className="dropdown-item">
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              No songs found for "{debouncedQuery}"
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
