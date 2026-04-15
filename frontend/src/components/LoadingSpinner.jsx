export default function LoadingSpinner({ message = 'Finding your vibe...' }) {
  return (
    <div className="loading-container">
      <div className="loading-rings">
        <span></span>
        <span></span>
        <span></span>
      </div>
      <p className="loading-text">{message}</p>
    </div>
  )
}
