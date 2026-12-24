import { useState, useEffect } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem('user') || 'null')
  )

  const [isSignup, setIsSignup] = useState(false)
  const [authData, setAuthData] = useState({
    name: '',
    email: '',
    password: ''
  })

  const [sessions, setSessions] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(false)

  const [activePage, setActivePage] = useState('Dashboard')

  const [formData, setFormData] = useState({
    subject: '',
    topic: '',
    date: '',
    time: '',
    duration: ''
  })

  // Study Timer
  const [seconds, setSeconds] = useState(25 * 60)
  const [timerRunning, setTimerRunning] = useState(false)

  useEffect(() => {
    if (!timerRunning) return

    const timer = setInterval(() => {
      setSeconds(prev => {
        if (prev <= 1) {
          clearInterval(timer)
          setTimerRunning(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timerRunning])

  function resetTimer() {
    setTimerRunning(false)
    setSeconds(25 * 60)
  }

  const minutes = String(Math.floor(seconds / 60)).padStart(2, '0')
  const remainingSeconds = String(seconds % 60).padStart(2, '0')

  // Authentication
  async function handleAuth(e) {
    e.preventDefault()

    try {
      const endpoint = isSignup ? 'signup' : 'login'

      const response = await fetch(`${API_URL}/auth/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(authData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed')
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))

      setToken(data.token)
      setUser(data.user)

      alert(data.message)

    } catch (error) {
      alert(error.message)
    }
  }

  // Logout
  function logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setToken(null)
    setUser(null)
    setSessions([])
  }

  // Fetch sessions
  useEffect(() => {
    if (token) {
      fetchSessions()
    }
  }, [token])

  async function fetchSessions() {
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/sessions`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (response.status === 401 || response.status === 403) {
        logout()
        return
      }

      if (!response.ok) {
        throw new Error('Failed to fetch sessions')
      }

      const data = await response.json()
      setSessions(data)

    } catch (error) {
      console.error(error)
      alert('Unable to fetch study sessions!')
    } finally {
      setLoading(false)
    }
  }

  // Add or Update Session
  async function addSession(e) {
    e.preventDefault()

    try {
      const url = editingId
        ? `${API_URL}/sessions/${editingId}`
        : `${API_URL}/sessions`

      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      })

      if (!response.ok) {
        throw new Error('Failed to save session')
      }

      await fetchSessions()

      setEditingId(null)
      setShowForm(false)

      setFormData({
        subject: '',
        topic: '',
        date: '',
        time: '',
        duration: ''
      })

      setActivePage('My Sessions')

    } catch (error) {
      alert(error.message)
    }
  }

  // Complete Session
  async function completeSession(id) {
    try {
      const response = await fetch(
        `${API_URL}/sessions/${id}/complete`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      if (!response.ok) {
        throw new Error('Failed to complete session')
      }

      await fetchSessions()

    } catch (error) {
      alert(error.message)
    }
  }

  // Delete Session
  async function deleteSession(id) {
    if (!window.confirm('Are you sure you want to delete this session?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/sessions/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to delete session')
      }

      await fetchSessions()

    } catch (error) {
      alert(error.message)
    }
  }

  // Edit Session
  function editSession(session) {
    setFormData({
      subject: session.subject,
      topic: session.topic,
      date: session.date,
      time: session.time,
      duration: session.duration
    })

    setEditingId(session.id)
    setShowForm(true)
    setActivePage('Add Session')
  }

  function handleAuthChange(e) {
    setAuthData({
      ...authData,
      [e.target.name]: e.target.value
    })
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  function navigate(page) {
    setActivePage(page)

    if (page === 'Add Session') {
      setEditingId(null)
      setShowForm(true)
      setFormData({
        subject: '',
        topic: '',
        date: '',
        time: '',
        duration: ''
      })
    } else {
      setShowForm(false)
    }
  }

  // Login / Signup
  if (!token) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>📚 Smart Study Planner</h1>

          <p>Plan your studies. Achieve your goals.</p>

          <h2>{isSignup ? 'Create Account' : 'Welcome Back!'}</h2>

          <form onSubmit={handleAuth}>
            {isSignup && (
              <input
                type="text"
                name="name"
                placeholder="Your Name"
                value={authData.name}
                onChange={handleAuthChange}
                required
              />
            )}

            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={authData.email}
              onChange={handleAuthChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={authData.password}
              onChange={handleAuthChange}
              minLength="8"
              required
            />

            <button type="submit">
              {isSignup ? 'Sign Up' : 'Login'}
            </button>
          </form>

          <p>
            {isSignup
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              className="switch-btn"
              onClick={() => setIsSignup(!isSignup)}
            >
              {isSignup ? 'Login' : 'Sign Up'}
            </button>
          </p>
        </div>
      </div>
    )
  }

  // Dashboard Calculations
  const completed = sessions.filter(
    session => session.status === 'Completed'
  ).length

  const pending = sessions.filter(
    session => session.status === 'Pending'
  ).length

  const progress = sessions.length
    ? Math.round((completed / sessions.length) * 100)
    : 0

  const upcomingSessions = [...sessions]
    .filter(session => session.status === 'Pending')
    .sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
    )
    .slice(0, 3)

  const today = new Date().toLocaleDateString('en-CA')

  const todaySessions = sessions.filter(
    session => session.date === today
  )

  const calendarDate = new Date()
  const year = calendarDate.getFullYear()
  const month = calendarDate.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()

  function hasSession(day) {
    const date = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    return sessions.some(session => session.date === date)
  }

  // Dashboard
  return (
    <div className="main-layout">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="logo">
          <span>🎓</span>
          <h2>Smart Study Planner</h2>
        </div>

        <nav>
          {[
            ['🏠', 'Dashboard'],
            ['➕', 'Add Session'],
            ['📅', 'My Sessions'],
            ['📊', 'Analytics'],
            ['👤', 'Profile']
          ].map(([icon, page]) => (
            <button
              key={page}
              className={activePage === page ? 'nav-link active' : 'nav-link'}
              onClick={() => navigate(page)}
            >
              <span>{icon}</span>
              {page}
            </button>
          ))}
        </nav>

        <button className="logout-btn" onClick={logout}>
          🚪 Logout
        </button>

        <div className="sidebar-footer">
          Study Smart...<br />
          Achieve More! 💜
        </div>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        <header className="top-header">
          <div>
            <h1>Hello, {user?.name || 'Student'}! 👋</h1>
            <p>Plan your study, track your progress and reach your goals!</p>
          </div>

          <div className="profile-icon">👤</div>
        </header>

        {/* Dashboard Page */}
        {activePage === 'Dashboard' && (
          <>
            <section className="stats-grid">

              <div className="stat-card purple">
                <span>📚</span>
                <div>
                  <h2>{sessions.length}</h2>
                  <p>Total Sessions</p>
                </div>
              </div>

              <div className="stat-card green">
                <span>✅</span>
                <div>
                  <h2>{completed}</h2>
                  <p>Completed</p>
                </div>
              </div>

              <div className="stat-card pink">
                <span>⏰</span>
                <div>
                  <h2>{pending}</h2>
                  <p>Pending</p>
                </div>
              </div>

              <div className="stat-card blue">
                <span>📈</span>
                <div>
                  <h2>{progress}%</h2>
                  <p>Progress</p>
                </div>
              </div>

            </section>

            <section className="dashboard-grid">

              {/* Progress */}
              <div className="panel progress-panel">
                <h2>📊 Study Progress</h2>

                <div className="progress-content">
                  <div
                    className="progress-circle"
                    style={{
                      background: `conic-gradient(#7137b8 ${progress}%, #eadcff ${progress}% 100%)`
                    }}
                  >
                    <div className="progress-inner">
                      <h2>{progress}%</h2>
                    </div>
                  </div>

                  <div className="progress-details">
                    <p>🟣 Completed ({completed})</p>
                    <p>🟣 Pending ({pending})</p>
                  </div>
                </div>
              </div>

              {/* Calendar */}
              <div className="panel calendar-panel">
                <h2>📅 Study Calendar</h2>

                <h3>
                  {calendarDate.toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric'
                  })}
                </h3>

                <div className="calendar-grid">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <strong key={day}>{day}</strong>
                  ))}

                  {Array.from({ length: firstDay }).map((_, index) => (
                    <span key={`empty-${index}`}></span>
                  ))}

                  {Array.from({ length: daysInMonth }, (_, index) => {
                    const day = index + 1

                    return (
                      <span
                        key={day}
                        className={[
                          'calendar-day',
                          day === calendarDate.getDate() ? 'today' : '',
                          hasSession(day) ? 'has-session' : ''
                        ].join(' ')}
                      >
                        {day}
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* Upcoming Sessions */}
              <div className="panel upcoming-panel">
                <div className="panel-heading">
                  <h2>⭐ Upcoming Sessions</h2>
                  <button onClick={() => navigate('My Sessions')}>
                    View All →
                  </button>
                </div>

                {upcomingSessions.length === 0 ? (
                  <p>No upcoming sessions. Add a new session!</p>
                ) : (
                  upcomingSessions.map(session => (
                    <div className="upcoming-item" key={session.id}>
                      <div>
                        <h3>{session.subject}</h3>
                        <p>{session.topic}</p>
                        <small>📅 {session.date} | ⏰ {session.time}</small>
                      </div>

                      <button onClick={() => editSession(session)}>
                        Edit
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* Timer */}
              <div className="timer-panel">
                <h2>⏱️ Study Timer</h2>

                <div className="timer-display">
                  {minutes}:{remainingSeconds}
                </div>

                <div className="timer-buttons">
                  <button onClick={() => setTimerRunning(!timerRunning)}>
                    {timerRunning ? '⏸ Pause' : '▶ Start'}
                  </button>

                  <button onClick={resetTimer}>
                    ↻ Reset
                  </button>
                </div>

                <p>Focus on your studies. You can do it!</p>
              </div>

            </section>

            <div className="motivation-banner">
              <h2>🏆 Keep Going!</h2>
              <p>Every small step takes you closer to your goals. 💜</p>
            </div>
          </>
        )}

        {/* Add Session Page */}
        {activePage === 'Add Session' && (
          <section className="panel page-panel">
            <h2>{editingId ? 'Edit Study Session' : 'Add New Study Session'}</h2>

            <form onSubmit={addSession} className="study-form">

              <input
                type="text"
                name="subject"
                placeholder="Subject Name"
                value={formData.subject}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="topic"
                placeholder="Topic Name"
                value={formData.topic}
                onChange={handleChange}
                required
              />

              <label>Study Date</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                required
              />

              <label>Start Time</label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                required
              />

              <input
                type="number"
                name="duration"
                placeholder="Duration (minutes)"
                value={formData.duration}
                onChange={handleChange}
                min="1"
                required
              />

              <button type="submit">
                {editingId ? 'Update Session' : 'Save Session'}
              </button>

            </form>
          </section>
        )}

        {/* My Sessions Page */}
        {activePage === 'My Sessions' && (
          <section className="panel page-panel">
            <h2>📚 My Study Sessions</h2>

            <button onClick={() => navigate('Add Session')}>
              + Add New Session
            </button>

            {loading ? (
              <p>Loading sessions...</p>
            ) : sessions.length === 0 ? (
              <p>No study sessions added yet.</p>
            ) : (
              sessions.map(session => (
                <div className="session-card" key={session.id}>
                  <h3>{session.subject}</h3>
                  <p>Topic: {session.topic}</p>
                  <p>Date: {session.date}</p>
                  <p>Time: {session.time}</p>
                  <p>Duration: {session.duration} minutes</p>
                  <p>Status: {session.status}</p>

                  {session.status === 'Pending' && (
                    <button onClick={() => completeSession(session.id)}>
                      Mark as Completed
                    </button>
                  )}

                  <button onClick={() => editSession(session)}>
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteSession(session.id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </section>
        )}

        {/* Analytics Page */}
        {activePage === 'Analytics' && (
          <section className="panel page-panel">
            <h2>📊 Study Analytics</h2>

            <div className="analytics-grid">
              <div className="stat-card purple">
                <div>
                  <h2>{sessions.length}</h2>
                  <p>Total Sessions</p>
                </div>
              </div>

              <div className="stat-card green">
                <div>
                  <h2>{completed}</h2>
                  <p>Completed Sessions</p>
                </div>
              </div>

              <div className="stat-card pink">
                <div>
                  <h2>{pending}</h2>
                  <p>Pending Sessions</p>
                </div>
              </div>
            </div>

            <h3>Overall Study Progress: {progress}%</h3>

            <div className="analytics-bar">
              <div style={{ width: `${progress}%` }}></div>
            </div>
          </section>
        )}

        {/* Profile Page */}
        {activePage === 'Profile' && (
          <section className="panel page-panel profile-panel">
            <div className="profile-large">👤</div>
            <h2>{user?.name || 'Student'}</h2>
            <p>{user?.email || 'Email not available'}</p>

            <hr />

            <p>Total Study Sessions: {sessions.length}</p>
            <p>Completed Sessions: {completed}</p>
            <p>Pending Sessions: {pending}</p>
          </section>
        )}

      </main>
    </div>
  )
}

export default App