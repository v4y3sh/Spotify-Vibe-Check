import { useEffect } from 'react'

export default function MathModal({ onClose }) {
  // Close on Escape key
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal-header">
          <span className="modal-icon">🧮</span>
          <h2 className="modal-title">How the Math Works</h2>
          <p className="modal-subtitle">The linear algebra powering your recommendations</p>
        </div>

        <div className="modal-body">

          {/* Step 1 */}
          <div className="math-step">
            <div className="math-step-number">01</div>
            <div className="math-step-content">
              <h3>K-Means Clustering</h3>
              <p>
                Every song is represented as a vector in 7-dimensional feature space:
              </p>
              <div className="math-formula">
                <code>x = [danceability, energy, speechiness, acousticness, instrumentalness, liveness, valence]</code>
              </div>
              <p>
                K-Means groups <strong>81,343 songs</strong> into <strong>6 clusters</strong> by minimising
                the within-cluster sum of squared distances to each cluster centroid <em>μₖ</em>:
              </p>
              <div className="math-formula">
                <code>argmin<sub>S</sub> Σₖ Σ<sub>x∈Sₖ</sub> ‖x − μₖ‖²</code>
              </div>
              <p>
                This gives us a <em>broad musical neighbourhood</em> — songs with similar acoustic
                characteristics live together in the same cluster.
              </p>
            </div>
          </div>

          <div className="math-divider" />

          {/* Step 2 */}
          <div className="math-step">
            <div className="math-step-number">02</div>
            <div className="math-step-content">
              <h3>Cosine Similarity</h3>
              <p>
                Within the cluster, we rank songs by <strong>Cosine Similarity</strong> to the
                query song. Unlike Euclidean distance, cosine similarity measures the <em>angle</em> between
                two vectors — making it robust to magnitude differences:
              </p>
              <div className="math-formula">
                <code>cos(θ) = (A · B) / (‖A‖ · ‖B‖)</code>
              </div>
              <p>
                A value of <strong>1.0 = identical vibe</strong>, <strong>0.0 = completely different</strong>.
                We return the 5 songs with the highest cosine similarity to your chosen track.
              </p>
            </div>
          </div>

          <div className="math-divider" />

          {/* Why two steps */}
          <div className="math-step">
            <div className="math-step-number">03</div>
            <div className="math-step-content">
              <h3>Why Both?</h3>
              <p>
                Running cosine similarity over all 81K songs would be slow and noisy —
                songs from completely different genres would pollute results. K-Means acts as
                a fast <strong>pre-filter</strong>, narrowing the search space to a musically
                coherent neighbourhood. Cosine similarity then provides <strong>fine-grained ranking</strong> within it.
              </p>
              <div className="math-pipeline">
                <span className="pipeline-step">81,343 songs</span>
                <span className="pipeline-arrow">→ K-Means →</span>
                <span className="pipeline-step">1 cluster (~13K songs)</span>
                <span className="pipeline-arrow">→ Cosine Sim →</span>
                <span className="pipeline-step final">Top 5 matches</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
