export default function StatusBadge({ isActive }) {
  return (
    <span className={`badge ${isActive ? 'badge-success' : 'badge-danger'}`}>
      {isActive ? 'Active' : 'Inactive'}
    </span>
  )
}
