import { useState } from 'react'
import { Mail, MapPin, Phone, Send } from 'lucide-react'
import PublicNavbar from '../../components/public/PublicNavbar'
import PublicFooter from '../../components/public/PublicFooter'
import { isValidEmail } from '../../utils/errorUtils'
import toast from 'react-hot-toast'
import '../../styles/public.css'

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', company: '', message: '' })
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    const errs = {}
    if (!form.name.trim()) errs.name = 'Name is required'
    if (!isValidEmail(form.email)) errs.email = 'Valid email is required'
    if (!form.message.trim() || form.message.trim().length < 10) {
      errs.message = 'Message must be at least 10 characters'
    }
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      return
    }
    setSubmitted(true)
    toast.success('Inquiry recorded! Our team will respond shortly.')
  }

  return (
    <div className="pub-page">
      <PublicNavbar />
      <main className="pub-section" style={{ flex: 1 }}>
        <div className="pub-container">
          <div className="section-head">
            <h1>Contact Us</h1>
            <p>Have questions about setting up your company workspace or platform administration? Reach out below.</p>
          </div>

          <div className="grid-2" style={{ maxWidth: 960, margin: '0 auto' }}>
            <div className="info-card">
              <h3>Platform Support</h3>
              <p>Connect with our onboarding and security team for workspace assistance.</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', marginTop: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Mail size={16} color="var(--primary)" /> <span>support@employeehub.example.com</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <Phone size={16} color="var(--primary)" /> <span>+91-20-5555-0199</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <MapPin size={16} color="var(--primary)" /> <span>Baner Tech Park, Pune, India</span>
                </div>
              </div>
            </div>

            <div className="info-card">
              {submitted ? (
                <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                  <h3>Thank you for contacting EmployeeHub</h3>
                  <p style={{ marginTop: '0.5rem' }}>We received your message from {form.email}.</p>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ marginTop: '1rem' }}
                    onClick={() => {
                      setForm({ name: '', email: '', company: '', message: '' })
                      setSubmitted(false)
                    }}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
                  <div className="form-group">
                    <label htmlFor="contact-name" className="form-label">Your Name *</label>
                    <input
                      id="contact-name"
                      className={`form-input ${errors.name ? 'input-error' : ''}`}
                      value={form.name}
                      onChange={(e) => { setForm({ ...form, name: e.target.value }); setErrors({ ...errors, name: '' }) }}
                      placeholder="Full name"
                    />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-email" className="form-label">Work Email *</label>
                    <input
                      id="contact-email"
                      type="email"
                      className={`form-input ${errors.email ? 'input-error' : ''}`}
                      value={form.email}
                      onChange={(e) => { setForm({ ...form, email: e.target.value }); setErrors({ ...errors, email: '' }) }}
                      placeholder="you@company.com"
                    />
                    {errors.email && <span className="field-error">{errors.email}</span>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-company" className="form-label">Company Name</label>
                    <input
                      id="contact-company"
                      className="form-input"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Optional"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="contact-message" className="form-label">Message *</label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      className={`form-input ${errors.message ? 'input-error' : ''}`}
                      value={form.message}
                      onChange={(e) => { setForm({ ...form, message: e.target.value }); setErrors({ ...errors, message: '' }) }}
                      placeholder="How can we help?"
                    />
                    {errors.message && <span className="field-error">{errors.message}</span>}
                  </div>
                  <button type="submit" className="btn btn-primary">
                    <Send size={15} /> Send Message
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
