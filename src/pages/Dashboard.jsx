import { useState, useEffect } from 'react'
import { GraduationCap, LogOut, Trash2 } from 'lucide-react'

import StatsCards from '../components/StatsCards'
import SubjectList from '../components/SubjectList'
import Calendar from '../components/Calendar'
import AddSubjectModal from '../components/AddSubjectModal'
import ConfirmModal from '../components/ConfirmModal'

import { supabase } from '../lib/supabaseClient'

import '../styles/dashboard.css'
import '../styles/components.css'
import '../styles/modal.css'


function Dashboard({ username, onLogout }) {
  const [subjects, setSubjects] = useState([])
  const [selectedId, setSelectedId] = useState(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showAddModal, setShowAddModal] = useState(false)
  const [confirmData, setConfirmData] = useState(null)

  
useEffect(() => {
  const fetchSubjects = async () => {
    try {
      setLoading(true)
      setError('')

      // 1. Get the authenticated user
      const { data: { user }, error: userError } =
        await supabase.auth.getUser()

      if (userError) throw userError

      if (!user) {
        setError('Please log in again.')
        return
      }

      // 2. Fetch this user's subjects
      const { data: subjectData, error: subjectError } =
        await supabase
          .from('subjects')
          .select('id, name')
          .eq('user_id', user.id)
          .order('created_at', { ascending: true })

      if (subjectError) throw subjectError

      // 3. Fetch this user's attendance records
      const { data: attendanceData, error: attendanceError } =
        await supabase
          .from('attendance_records')
          .select('subject_id, attendance_date, hours, status')
          .eq('user_id', user.id)

      if (attendanceError) throw attendanceError

      // 4. Prepare subjects in the format our UI expects
      const formattedSubjects = subjectData.map((subject) => ({
        id: subject.id,
        name: subject.name,
        attended: 0,
        total: 0,
        records: {}
      }))

      // 5. Connect each attendance record to its subject
      attendanceData.forEach((record) => {
        const subject = formattedSubjects.find(
          (item) => item.id === record.subject_id
        )

        if (!subject) return

        const date = record.attendance_date

        // Create the date entry if it doesn't exist
        if (!subject.records[date]) {
          subject.records[date] = {
            presentHours: 0,
            totalHours: 0
          }
        }

        // Every entry contributes to total hours
        subject.records[date].totalHours += record.hours
        subject.total += record.hours

        // Only Present entries contribute to attended hours
        if (record.status === 'present') {
          subject.records[date].presentHours += record.hours
          subject.attended += record.hours
        }
      })

      // 6. Update React state
      setSubjects(formattedSubjects)
      setSelectedId(formattedSubjects[0]?.id ?? null)

    } catch (err) {
      console.error('Error fetching dashboard data:', err)
      setError('Unable to load your dashboard. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  fetchSubjects()
}, [])



  const selectedSubject = subjects.find(
    (subject) => subject.id === selectedId
  ) || subjects[0] || null


  
const handleAddSubject = async (name) => {
  try {
    // Get the currently logged-in user
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError) throw userError

    if (!user) {
      setError('Please log in again.')
      return
    }

    // Insert the subject into PostgreSQL
    const { data, error } = await supabase
      .from('subjects')
      .insert({
        user_id: user.id,
        name: name
      })
      .select()
      .single()

    if (error) throw error

    // Add the database-generated subject to React state
    const newSubject = {
      id: data.id,
      name: data.name,
      attended: 0,
      total: 0,
      records: {}
    }

    setSubjects((prev) => [...prev, newSubject])
    setSelectedId(newSubject.id)
    setShowAddModal(false)

  } catch (err) {
    console.error('Error adding subject:', err)
    setError('Unable to add subject. Please try again.')
  }
}


  const requestDeleteSubject = (subject) => {
  setConfirmData({
    title: 'Delete Subject?',
    message: `Are you sure you want to delete "${subject.name}" and all its attendance records?`,
    action: async () => {
      try {
        const { error } = await supabase
          .from('subjects')
          .delete()
          .eq('id', subject.id)

        if (error) throw error

        setSubjects((prev) =>
          prev.filter((item) => item.id !== subject.id)
        )

        if (selectedId === subject.id) {
          setSelectedId(null)
        }

      } catch (err) {
        console.error('Error deleting subject:', err)
        setError('Unable to delete subject. Please try again.')
      }
    }
  })
}

  const handleConfirm = async () => {
  await confirmData?.action()
  setConfirmData(null)
}


const handleAddAttendance = async (subjectId, date, hours, status) => {
  try {
    setError('')

    // 1. Get the logged-in user
    const { data: { user }, error: userError } =
      await supabase.auth.getUser()

    if (userError) throw userError

    if (!user) {
      setError('Please log in again.')
      return false
    }

    // 2. Insert attendance into PostgreSQL
    const { data, error } = await supabase
      .from('attendance_records')
      .insert({
        user_id: user.id,
        subject_id: subjectId,
        attendance_date: date,
        hours: hours,
        status: status
      })
      .select()
      .single()

    if (error) throw error

    // 3. Update the selected subject in React state
    setSubjects((prev) =>
      prev.map((subject) => {
        if (subject.id !== subjectId) return subject

        const records = { ...subject.records }

        const existingRecord = records[date] || {
          presentHours: 0,
          totalHours: 0
        }

        records[date] = {
          presentHours:
            existingRecord.presentHours +
            (data.status === 'present' ? data.hours : 0),

          totalHours:
            existingRecord.totalHours + data.hours
        }

        return {
          ...subject,
          attended:
            subject.attended +
            (data.status === 'present' ? data.hours : 0),

          total: subject.total + data.hours,
          records
        }
      })
    )

    return true

  } catch (err) {
    console.error('Error adding attendance:', err)
    setError('Unable to add attendance. Please try again.')
    return false
  }
}



const requestDeleteAttendance = (subjectId, date) => {
  const subject = subjects.find(
    (item) => item.id === subjectId
  )

  const record = subject?.records[date]

  if (!record) return

  setConfirmData({
    title: 'Delete Attendance?',
    message: `Delete all ${record.totalHours} recorded hours for this date? This action cannot be undone.`,

    action: async () => {
      try {
        setError('')

        const { error } = await supabase
          .from('attendance_records')
          .delete()
          .eq('subject_id', subjectId)
          .eq('attendance_date', date)

        if (error) throw error

        setSubjects((prev) =>
          prev.map((item) => {
            if (item.id !== subjectId) return item

            const records = { ...item.records }
            delete records[date]

            return {
              ...item,
              attended: item.attended - record.presentHours,
              total: item.total - record.totalHours,
              records
            }
          })
        )

      } catch (err) {
        console.error('Error deleting attendance:', err)
        setError('Unable to delete attendance. Please try again.')
      }
    }
  })
}


  return (
    <div className="dashboard-page">

      {loading && (
      <p>Loading your subjects...</p>
      )}

      {error && (
      <p style={{ color: '#b42323' }}>{error}</p>
      )}
      <header className="dashboard-header">

        <div className="dashboard-brand">
          <GraduationCap size={21} />

          <div>
            <h2>Track Your Attendence</h2>
            <p>Your partner to maintain 75%</p>
          </div>
        </div>

        <div className="dashboard-user">
          <span className="username-badge">{username}</span>

          <button className="logout-btn" onClick={onLogout}>
            <LogOut size={15} />
            Log Out
          </button>
        </div>

      </header>

      <main className="dashboard-container">

        <div className="dashboard-title-row">

          <div>
            <p className="dashboard-eyebrow">
              Semester Overview · Target 75%
            </p>

            <h1>Attendance Overview</h1>
          </div>

          <div className="dashboard-top-actions">

            <button
              className="dashboard-add-btn"
              onClick={() => setShowAddModal(true)}
            >
              + Add Subject
            </button>

            <button
              className="dashboard-delete-btn"
              disabled={!selectedSubject}
              onClick={() => selectedSubject &&
                requestDeleteSubject(selectedSubject)}
            >
              <Trash2 size={15} />
              Delete Subject
            </button>

          </div>

        </div>

        <StatsCards subjects={subjects} />

        <div className="dashboard-content-grid">

          <SubjectList
            subjects={subjects}
            selectedSubject={selectedSubject}
            onSelect={(subject) => setSelectedId(subject.id)}
            onAdd={() => setShowAddModal(true)}
            onDelete={requestDeleteSubject}
          />

          <Calendar
            subject={selectedSubject}
            onAddAttendance={handleAddAttendance}
            onDeleteAttendance={requestDeleteAttendance}
          />

        </div>

      </main>

      {showAddModal && (
        <AddSubjectModal
          onClose={() => setShowAddModal(false)}
          onSave={handleAddSubject}
        />
      )}

      {confirmData && (
        <ConfirmModal
          title={confirmData.title}
          message={confirmData.message}
          onConfirm={handleConfirm}
          onCancel={() => setConfirmData(null)}
        />
      )}

    </div>
  )
}

export default Dashboard
