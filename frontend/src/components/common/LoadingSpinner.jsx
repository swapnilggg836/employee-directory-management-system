export default function LoadingSpinner({ fullPage = false, size = 'md' }) {
  const spinner = (
    <div className={`spinner spinner-${size}`} role="status" aria-label="Loading">
      <div className="spinner-ring" />
    </div>
  )
  if (fullPage) {
    return <div className="spinner-fullpage">{spinner}</div>
  }
  return spinner
}
