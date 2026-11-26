import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import PortalLayout from '../../components/layout/PortalLayout'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { createDepartment, deleteDepartment } from '../../api/adminApi'
import { getDepartments } from '../../api/departmentApi'
import { extractApiError } from '../../utils/errorUtils'
import toast from 'react-hot-toast'

export default function AdminDepartments() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', description: '' })
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    getDepartments()
      .then((res) => setDepartments(res.data || []))
      .catch((err) => toast.error(extractApiError(err, 'Failed to load departments')))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    setSaving(true)
    try {
      await createDepartment({ name: form.name.trim(), description: form.description.trim() || null })
      toast.success('Department created')
      setForm({ name: '', description: '' })
      load()
    } catch (err) {
      toast.error(extractApiError(err, 'Failed to create department'))
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (dept) => {
    try {
      await deleteDepartment(dept.id)
      toast.success(`Deleted ${dept.name}`)
      load()
    } catch (err) {
      toast.error(extractApiError(err, 'Department is in use and cannot be deleted'))
    }
  }

  return (
    <PortalLayout title="Department Management">
      <div className="grid-2">
        <div className="form-card">
          <h2 className="section-title" style={{ marginBottom: '1rem' }}>Add Shared Department</h2>
          <form onSubmit={handleCreate}>
            <div className="form-group">
              <label htmlFor="dept-name" className="form-label">Department Name *</label>
              <input
                id="dept-name"
                className="form-input"
                placeholder="e.g. Legal & Compliance"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="dept-desc" className="form-label">Description</label>
              <input
                id="dept-desc"
                className="form-input"
                placeholder="Optional description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Plus size={16} /> {saving ? 'Adding...' : 'Add Department'}
            </button>
          </form>
        </div>

        <div className="directory-section">
          <div className="directory-header">
            <h2 className="section-title">Shared Departments ({departments.length})</h2>
          </div>
          <div style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {loading ? <LoadingSpinner /> : departments.map((d) => (
              <div key={d.id} className="department-item">
                <div>
                  <div className="department-item-name">{d.name}</div>
                  {d.description && <div className="department-item-desc">{d.description}</div>}
                </div>
                <button
                  type="button"
                  className="action-btn action-btn-danger"
                  title="Delete department"
                  onClick={() => handleDelete(d)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PortalLayout>
  )
}
