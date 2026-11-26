import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { createEmployee, getEmployee, updateEmployee } from '../api/employeeApi'
import { getDepartments } from '../api/departmentApi'
import Layout from '../components/layout/Layout'
import EmployeeFormComponent from '../components/employees/EmployeeFormComponent'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { extractApiError } from '../utils/errorUtils'
import toast from 'react-hot-toast'

export default function EmployeeForm({ mode = 'create' }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [initialValues, setInitialValues] = useState({
    name: '',
    email: '',
    job_title: '',
    department_id: '',
    joining_date: '',
    is_active: true,
  })
  const [departments, setDepartments] = useState([])
  const [serverErrors, setServerErrors] = useState({})
  const [loading, setLoading] = useState(mode === 'edit')
  const [notFound, setNotFound] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getDepartments()
      .then((res) => setDepartments(res.data))
      .catch((err) => toast.error(extractApiError(err, 'Failed to load departments')))

    if (mode === 'edit' && id) {
      getEmployee(id)
        .then((res) => {
          const emp = res.data
          setInitialValues({
            name: emp.name || '',
            email: emp.email || '',
            job_title: emp.job_title || '',
            department_id: String(emp.department?.id || ''),
            joining_date: emp.joining_date || '',
            is_active: Boolean(emp.is_active),
          })
        })
        .catch((err) => {
          if (err.response?.status === 404) {
            setNotFound(true)
          } else {
            toast.error(extractApiError(err, 'Failed to load employee'))
          }
        })
        .finally(() => setLoading(false))
    }
  }, [id, mode])

  const handleSubmit = async (payload) => {
    setSaving(true)
    setServerErrors({})
    try {
      if (mode === 'create') {
        const res = await createEmployee(payload)
        toast.success('Employee added successfully')
        navigate(`/employees/${res.data.id}`)
      } else {
        await updateEmployee(id, payload)
        toast.success('Employee updated successfully')
        navigate(`/employees/${id}`)
      }
    } catch (err) {
      const msg = extractApiError(err, 'Failed to save employee')
      if (err.response?.data?.fields) {
        setServerErrors(err.response.data.fields)
      }
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  const pageTitle = mode === 'edit' ? 'Edit Employee' : 'Add Employee'

  if (loading) {
    return (
      <Layout title={pageTitle}>
        <LoadingSpinner fullPage />
      </Layout>
    )
  }

  if (notFound) {
    return (
      <Layout title="Employee Not Found">
        <div className="empty-state">
          <h3>Employee Not Found</h3>
          <p>This employee does not exist or belongs to another workspace.</p>
          <button type="button" className="btn btn-primary" onClick={() => navigate('/')}>
            Back to Directory
          </button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout title={pageTitle}>
      <div className="form-page">
        <div className="form-header">
          <button type="button" onClick={() => navigate(-1)} className="btn btn-ghost">
            <ArrowLeft size={16} /> Back
          </button>
          <h2>{mode === 'edit' ? 'Edit Employee' : 'Add New Employee'}</h2>
        </div>
        <div className="form-card">
          <EmployeeFormComponent
            key={mode === 'edit' ? id : 'create'}
            initialValues={initialValues}
            departments={departments}
            serverErrors={serverErrors}
            saving={saving}
            submitLabel={mode === 'edit' ? 'Update Employee' : 'Add Employee'}
            onSubmit={handleSubmit}
            onCancel={() => navigate(-1)}
          />
        </div>
      </div>
    </Layout>
  )
}
