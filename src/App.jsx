
import { useState, useEffect } from 'react'

import Login from './pages/Login'
import Signup from './pages/Signup'
import Dashboard from './pages/Dashboard'

import { supabase } from './lib/supabaseClient'

import './App.css'

function App() {
  const [currentPage, setCurrentPage] = useState('login')
  const [loggedInUser, setLoggedInUser] = useState('')
  const [checkingSession, setCheckingSession] = useState(true)

  // Restore the Supabase session when the app starts
  useEffect(() => {
    let mounted = true

    const updateUser = (session) => {
      if (!mounted) return

      if (session) {
        const username =
          session.user.user_metadata?.username ||
          session.user.email?.split('@')[0] ||
          ''

        setLoggedInUser(username)
        setCurrentPage('dashboard')
      } else {
        setLoggedInUser('')
        setCurrentPage('login')
      }

      setCheckingSession(false)
    }

    // Listen for login and logout events
    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      updateUser(session)
    })

    // Check whether a session already exists
    const restoreSession = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Session restoration failed:', error.message)
      }

      updateUser(data?.session || null)
    }

    restoreSession()

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  // Called after successful login
  const handleLogin = (username) => {
    setLoggedInUser(username)
    setCurrentPage('dashboard')
  }

  // Logout from Supabase
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Logout failed:', error.message)
      return
    }

    setLoggedInUser('')
    setCurrentPage('login')
  }

  // Wait until Supabase checks the existing session
  if (checkingSession) {
    return (
      <div className="app">
        <p>Checking your session...</p>
      </div>
    )
  }

  return (
    <div className="app">

      {currentPage === 'login' && (
        <Login
          onLogin={handleLogin}
          onSignup={() => setCurrentPage('signup')}
        />
      )}

      {currentPage === 'signup' && (
        <Signup
          onLogin={() => setCurrentPage('login')}
        />
      )}

      {currentPage === 'dashboard' && (
        <Dashboard
          username={loggedInUser}
          onLogout={handleLogout}
        />
      )}

    </div>
  )
}

export default App
