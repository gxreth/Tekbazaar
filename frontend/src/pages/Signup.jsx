import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import '../App.css'

function Signup() {
  const { signup, loading } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  useEffect(() => {
    document.title = 'Sign Up | TekBazaar'
  }, [])

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // "Sell on TekBazaar" links here with ?role=seller, so Seller is already picked
  const [chosenRole, setRole] = useState(null)
  const defaultRole = searchParams.get('role') === 'seller' ? 'seller' : 'buyer'
  const role = chosenRole ?? defaultRole

  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  function validateForm() {
    const newErrors = {}

    if (!name.trim()) {
      newErrors.name = 'Full name is required'
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address'
    }

    if (!password) {
      newErrors.password = 'Password is required'
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')

    if (!validateForm()) return

    try {
      await signup(name.trim(), email.trim(), password, role)
      navigate('/')
    } catch (err) {
      setServerError(err.message || 'Registration failed')
    }
  }

  function updateField(field, value, setter) {
    setter(value)

    setErrors((previous) => ({
      ...previous,
      [field]: '',
    }))

    setServerError('')
  }

  return (
    <div className="auth-container">
      <h1>Create Account</h1>
      <p>Join the TekBazaar community.</p>

      <form onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="name">Full Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) =>
              updateField('name', e.target.value, setName)
            }
            placeholder="Enter your full name"
            aria-invalid={Boolean(errors.name)}
            aria-describedby="name-error"
            required
          />
          {errors.name && (
            <small id="name-error" className="error-message">
              {errors.name}
            </small>
          )}
        </div>

        <div>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) =>
              updateField('email', e.target.value, setEmail)
            }
            placeholder="Enter your email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby="email-error"
            required
          />
          {errors.email && (
            <small id="email-error" className="error-message">
              {errors.email}
            </small>
          )}

          {serverError && (
            <p className="error-message" role="alert">
              {serverError}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) =>
              updateField('password', e.target.value, setPassword)
            }
            placeholder="At least 8 characters"
            aria-invalid={Boolean(errors.password)}
            aria-describedby="password-error"
            required
          />
          {errors.password && (
            <small id="password-error" className="error-message">
              {errors.password}
            </small>
          )}
        </div>

        <div>
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) =>
              updateField(
                'confirmPassword',
                e.target.value,
                setConfirmPassword
              )
            }
            placeholder="Re-enter your password"
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby="confirm-password-error"
            required
          />
          {errors.confirmPassword && (
            <small
              id="confirm-password-error"
              className="error-message"
            >
              {errors.confirmPassword}
            </small>
          )}
        </div>

        <div>
          <label htmlFor="role">Account Type</label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="buyer">Buyer</option>
            <option value="seller">Seller</option>
          </select>
        </div>

        <button type="submit" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  )
}

export default Signup