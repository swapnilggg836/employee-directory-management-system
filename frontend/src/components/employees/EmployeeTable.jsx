import { Eye, Pencil, ToggleLeft, ToggleRight, Trash2, Users } from 'lucide-react'
import AvatarInitials from './AvatarInitials'
import StatusBadge from './StatusBadge'
import SkeletonRow from '../common/SkeletonRow'
import { formatDate } from '../../utils/dateUtils'

export default function EmployeeTable({
  employees,
  loading,
  hasFilters,
  onClearFilters,
  onView,
  onEdit,
  onToggleStatus,
  onDelete,
  skeletonCount = 5,
}) {
  return (
    <table className="emp-table">
      <thead>
        <tr>
          <th>Employee</th>
          <th>Email</th>
          <th>Job Title</th>
          <th>Department</th>
          <th>Joining Date</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {loading ? (
          Array.from({ length: skeletonCount }).map((_, i) => <SkeletonRow key={i} cols={7} />)
        ) : employees.length === 0 ? (
          <tr>
            <td colSpan={7}>
              <div className="empty-state">
                <Users size={48} color="var(--muted)" />
                <h3>No employees found</h3>
                <p>Try changing your search or filters.</p>
                {hasFilters && (
                  <button type="button" className="btn btn-secondary" onClick={onClearFilters}>
                    Clear Filters
                  </button>
                )}
              </div>
            </td>
          </tr>
        ) : (
          employees.map((emp) => (
            <tr key={emp.id} className="emp-row">
              <td>
                <div className="emp-name-cell">
                  <AvatarInitials name={emp.name} size={36} />
                  <span className="emp-name-text">{emp.name}</span>
                </div>
              </td>
              <td className="text-muted">{emp.email}</td>
              <td>{emp.job_title}</td>
              <td>
                <span className="dept-badge">{emp.department?.name || '—'}</span>
              </td>
              <td className="text-muted">{formatDate(emp.joining_date)}</td>
              <td>
                <StatusBadge isActive={emp.is_active} />
              </td>
              <td>
                <div className="action-buttons">
                  <button
                    type="button"
                    className="action-btn"
                    title="View details"
                    aria-label={`View ${emp.name}`}
                    onClick={() => onView(emp.id)}
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    type="button"
                    className="action-btn"
                    title="Edit employee"
                    aria-label={`Edit ${emp.name}`}
                    onClick={() => onEdit(emp.id)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="action-btn"
                    title={emp.is_active ? 'Deactivate' : 'Activate'}
                    aria-label={`${emp.is_active ? 'Deactivate' : 'Activate'} ${emp.name}`}
                    onClick={() => onToggleStatus(emp)}
                  >
                    {emp.is_active ? <ToggleLeft size={15} /> : <ToggleRight size={15} />}
                  </button>
                  <button
                    type="button"
                    className="action-btn action-btn-danger"
                    title="Delete employee"
                    aria-label={`Delete ${emp.name}`}
                    onClick={() => onDelete(emp)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  )
}
