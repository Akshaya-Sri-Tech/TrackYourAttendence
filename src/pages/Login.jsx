
import { useState } from 'react'
import { GraduationCap, User, Eye, EyeOff } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import '../styles/auth.css'

function Login({ onSignup, onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    const normalizedUsername = username.trim().toLowerCase()

    if (!/^[a-z0-9_]{3,20}$/.test(normalizedUsername)) {
      setError('Please enter a valid username.')
      return
    }

    try {
      setLoading(true)

      // Generate the same internal identifier used during signup
      const internalEmail =
        `${normalizedUsername}@users.example.com`

      // Verify username and password using Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email: internalEmail,
        password: password
      })

      if (error) {
        setError('Invalid username or password.')
        return
      }

      // Login successful
      onLogin(normalizedUsername)

    } catch (err) {
      console.error('Login error:', err)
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
            <h2>Log In</h2>
            <p>Enter your username and password to view your subjects.</p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="auth-field">
              <label htmlFor="login-username">Username</label>

              <div className="auth-input-wrapper">
                <User size={15} className="auth-input-icon" />

                <input
                  id="login-username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="login-password">Password</label>

              <div className="auth-input-wrapper">

                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            {error && (
              <p style={{
                color: '#b42323',
                fontSize: '13px',
                marginBottom: '10px'
              }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? 'Logging In...' : 'Log In'}
            </button>

          </form>

          <div className="auth-divider"></div>

          <div className="auth-switch">
            <span>New here?</span>
            <button type="button" onClick={onSignup}>
              Create an account
            </button>
          </div>

        </div>
      </div>
    </div>
  )
}

export default Login
