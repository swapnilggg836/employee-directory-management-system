import AvatarInitials from './AvatarInitials'
import StatusBadge from './StatusBadge'
import { formatDate } from '../../utils/dateUtils'

export default function EmployeeCard({ emp, onView, onEdit, onToggleStatus, onDelete }) {
  return (
    <article className="mobile-card">
      <div className="mobile-card-header">
        <AvatarInitials name={emp.name} size={42} />
        <div className="mobile-card-identity">
          <div className="mobile-card-name">{emp.name}</div>
          <div className="mobile-card-title">{emp.job_title}</div>
        </div>
        <StatusBadge isActive={emp.is_active} />
      </div>
      <div className="mobile-card-body">
        <div className="mobile-card-info">
          <span>Email:</span> {emp.email}
        </div>
        <div className="mobile-card-info">
          <span>Department:</span> {emp.department?.name || '—'}
        </div>
        <div className="mobile-card-info">
          <span>Joined:</span> {formatDate(emp.joining_date)}
        </div>
      </div>
      <div className="mobile-card-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onView(emp.id)}>
          View
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onEdit(emp.id)}>
          Edit
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onToggleStatus(emp)}>
          {emp.is_active ? 'Deactivate' : 'Activate'}
        </button>
        <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(emp)}>
          Delete
        </button>
      </div>
    </article>
  )
}
