import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import '../App.css'

function Login() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    document.title = 'Login | TekBazaar'
  }, [])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')

  function validateForm() {
    const newErrors = {}

    if (!email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address'
    }

    if (!password) {
      newErrors.password = 'Password is required'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    setErrors(newErrors)

    return Object.keys(newErrors).length === 0
  }

  function updateField(field, value, setter) {
    setter(value)

    setErrors((previous) => ({
      ...previous,
      [field]: '',
    }))

    setServerError('')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setServerError('')

    if (!validateForm()) return

    try {
      const user = await login(email.trim(), password)

      if (user.role === 'admin') {
        navigate('/admin')
      } else if (
        user.role === 'seller' &&
        user.status === 'active'
      ) {
        navigate('/seller')
      } else {
        navigate('/')
      }
    } catch (err) {
      setServerError(err.message || 'Login failed')
    }
  }

  return (
    <div className="auth-container">
      <h1>Welcome Back</h1>
      <p>Log in to your TekBazaar account.</p>

      <form onSubmit={handleSubmit} noValidate>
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
            placeholder="Enter your password"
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

        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>

      <p>
        Don't have an account? <Link to="/signup">Sign up</Link>
      </p>
    </div>
  )
}

export default Login