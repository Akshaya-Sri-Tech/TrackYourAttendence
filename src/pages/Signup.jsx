
import { useState } from 'react'
import { GraduationCap, User, Eye, EyeOff } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import '../styles/auth.css'

function Signup({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSignup = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    // 1. Normalize username
    const normalizedUsername = username.trim().toLowerCase()

    // 2. Validate username
    const usernamePattern = /^[a-z0-9_]{3,20}$/

    if (!usernamePattern.test(normalizedUsername)) {
      setError('Username must be 3–20 characters and contain only letters, numbers or underscores.')
      return
    }

    // 3. Validate passwords
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    try {
      setLoading(true)

      // 4. Create an internal identifier for Supabase Auth
      const internalEmail =
        `${normalizedUsername}@users.example.com`

      // 5. Create the account in Supabase
      const { error } = await supabase.auth.signUp({
        email: internalEmail,
        password: password,
        options: {
          data: {
            username: normalizedUsername
          }
        }
      })

      if (error) {
        console.error('Signup error:', error)
        setError(
          'Account creation failed. This username may already be taken. Please try again.'
        )
        return
      }

      // 6. Display success message
      setSuccess('Account created successfully! You can now log in.')

      // Clear form fields
      setUsername('')
      setPassword('')
      setConfirmPassword('')

    } catch (err) {
      console.error('Unexpected signup error:', err)
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-wrapper">

        <div className="auth-brand">
          <GraduationCap className="auth-brand-icon" size={23} />
          <h1>Track Your Attendence</h1>
          <p>Your partner to maintain 75%</p>
        </div>

        <div className="auth-card">

          <div className="auth-card-heading">
            <h2>Create Account</h2>
            <p>
              Create your account to start tracking attendance.
            </p>
          </div>

          <form onSubmit={handleSignup}>

            <div className="auth-field">
              <label htmlFor="signup-username">Username</label>

              <div className="auth-input-wrapper">
                <User size={15} className="auth-input-icon" />

                <input
                  id="signup-username"
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="signup-password">Password</label>

              <div className="auth-input-wrapper">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Create a password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="confirm-password">Confirm Password</label>

              <div className="auth-input-wrapper">
                <input
                  id="confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>
            </div>

            {error && (
              <p style={{
                color: '#b42323',
                fontSize: '13px',
                marginBottom: '10px'
              }}>
                {error}
              </p>
            )}

            {success && (
              <p style={{
                color: '#16803c',
                fontSize: '13px',
                marginBottom: '10px'
              }}>
                {success}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

          </form>

          <div className="auth-divider"></div>

          <div className="auth-switch">
            <span>Already have an account?</span>

            <button type="button" onClick={onLogin}>
              Log In
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Signup
