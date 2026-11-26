import { useEffect } from 'react'
import { Building2, X } from 'lucide-react'

export default function DepartmentsModal({ isOpen, onClose, departments, onSelectDepartment }) {
  useEffect(() => {
    if (!isOpen) return undefined
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="departments-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="modal-box modal-box-wide">
        <div className="modal-header">
          <h3 id="departments-modal-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Building2 size={18} color="var(--primary)" /> Organization Departments
          </h3>
          <button type="button" onClick={onClose} className="modal-close" aria-label="Close departments">
            <X size={18} />
          </button>
        </div>
        <div className="departments-list">
          {departments.length === 0 ? (
            <p className="text-muted" style={{ padding: '1rem 0' }}>No departments available.</p>
          ) : (
            departments.map((dept) => (
              <div key={dept.id} className="department-item">
                <div>
                  <div className="department-item-name">{dept.name}</div>
                  {dept.description && (
                    <div className="department-item-desc">{dept.description}</div>
                  )}
                </div>
                {onSelectDepartment && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      onSelectDepartment(String(dept.id))
                      onClose()
                    }}
                  >
                    Filter
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
