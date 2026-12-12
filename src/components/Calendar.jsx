
import { useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Trash2
} from 'lucide-react'

function Calendar({
  subject,
  onAddAttendance,
  onDeleteAttendance
}) {
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showModal, setShowModal] = useState(false)

  const [hours, setHours] = useState(1)
  const [status, setStatus] = useState('present')

  if (!subject) {
    return (
      <div className="calendar-panel">
        <p className="empty-calendar">
          Add or select a subject to view attendance.
        </p>
      </div>
    )
  }

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const dateKey = (date) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')

    return `${y}-${m}-${d}`
  }

  const selectedKey = dateKey(selectedDate)
  const selectedRecord = subject.records?.[selectedKey]

  const changeMonth = (direction) => {
    setCurrentMonth(new Date(year, month + direction, 1))
  }

  const openModal = () => {
    setHours(1)
    setStatus('present')
    setShowModal(true)
  }

  const saveAttendance = async () => {
  const success = await onAddAttendance(
    subject.id,
    selectedKey,
    hours,
    status
  )

  if (success) {
    setShowModal(false)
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

        // Delete all attendance entries for this subject and date
        const { error } = await supabase
          .from('attendance_records')
          .delete()
          .eq('subject_id', subjectId)
          .eq('attendance_date', date)

        if (error) throw error

        // Update React state after successful deletion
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


  const calendarDays = []

  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null)
  }

  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day)
  }

  const presentHours = selectedRecord?.presentHours || 0
  const totalHours = selectedRecord?.totalHours || 0

  const selectedStatus = !selectedRecord
    ? 'No record'
    : presentHours === totalHours
      ? 'Present'
      : presentHours === 0
        ? 'Absent'
        : 'Mixed attendance'

  const deleteAttendance = () => {
  if (selectedRecord) {
    onDeleteAttendance(subject.id, selectedKey)
  }
}

  return (
    <div className="calendar-panel">

      <div className="calendar-subject-header">
        <div>
          <span className="small-label">Selected Subject</span>

          <h2>{subject.name}</h2>

          <p>
            {subject.attended} attended / {subject.total} total hours
            {' · '}
            {subject.total
              ? ((subject.attended / subject.total) * 100).toFixed(1)
              : '0.0'}%
          </p>
        </div>

        <span className={`percentage-badge ${
          subject.total && subject.attended / subject.total >= 0.75
            ? 'good'
            : 'low'
        }`}>
          {subject.total && subject.attended / subject.total >= 0.75
            ? 'Above 75%'
            : 'Below 75%'}
        </span>
      </div>

      <div className="calendar-divider" />

      <div className="calendar-month-header">
        <h3>
          {currentMonth.toLocaleString('en-US', {
            month: 'long',
            year: 'numeric'
          })}
        </h3>

        <div className="month-controls">
          <button onClick={() => changeMonth(-1)}>
            <ChevronLeft size={19} />
          </button>

          <button onClick={() => changeMonth(1)}>
            <ChevronRight size={19} />
          </button>
        </div>
      </div>

      <div className="calendar-grid">

        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div className="calendar-weekday" key={day}>
            {day}
          </div>
        ))}

        {calendarDays.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} />
          }

          const date = new Date(year, month, day)
          const key = dateKey(date)
          const record = subject.records?.[key]

          const isSelected = selectedKey === key
          const isToday = key === dateKey(new Date())

          let dayStatus = ''

          if (record) {
            if (record.presentHours === record.totalHours) {
              dayStatus = 'present'
            } else if (record.presentHours === 0) {
              dayStatus = 'absent'
            } else {
              dayStatus = 'mixed'
            }
          }

          return (
            <button
              key={day}
              className={`calendar-day ${dayStatus} ${
                isSelected ? 'active-day' : ''
              } ${isToday ? 'today' : ''}`}
              onClick={() => setSelectedDate(date)}
              title={record
                ? `${record.presentHours}/${record.totalHours} hours present`
                : 'No attendance'}
            >
              {day}
            </button>
          )
        })}

      </div>

      <div className="calendar-legend">
        <div>
          <span className="legend-dot present-dot" />
          Present
        </div>

        <div>
          <span className="legend-dot absent-dot" />
          Absent
        </div>

        <div>
          <span className="legend-dot mixed-dot" />
          Mixed
        </div>
      </div>

      <div className="calendar-divider" />

      <div className="selected-attendance-info">
        <div>
          <span className="small-label">Selected Date</span>

          <h4>
            {selectedDate.toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric'
            })}
          </h4>
        </div>

        <div className="date-hours">
          <strong>
            {presentHours}/{totalHours}
          </strong>
          <span>Hours Present</span>
        </div>
      </div>

      <p className="selected-date-status">
        {selectedStatus}
      </p>

      <div className="attendance-actions">

        <button
          className="add-attendance-btn"
          onClick={openModal}
        >
          <PlusCircle size={16} />
          Add Attendance
        </button>

        <button
          className="delete-attendance-btn"
          onClick={deleteAttendance}
          disabled={!selectedRecord}
        >
          <Trash2 size={15} />
          Delete Attendance
        </button>

      </div>

      {showModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowModal(false)}
        >
          <div
            className="attendance-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <h3>Add Attendance</h3>

            <p className="modal-date">
              {selectedDate.toDateString()}
            </p>

            {selectedRecord && (
              <div className="existing-attendance">
                Already recorded: {selectedRecord.presentHours}/
                {selectedRecord.totalHours} hours present
              </div>
            )}

            <label>How many hours?</label>

            <select
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((hour) => (
                <option key={hour} value={hour}>
                  {hour} {hour === 1 ? 'Hour' : 'Hours'}
                </option>
              ))}
            </select>

            <label>Attendance Status</label>

            <div className="status-options">

              <label className={`status-option ${
                status === 'present' ? 'present-selected' : ''
              }`}>
                <input
                  type="radio"
                  name="attendance-status"
                  checked={status === 'present'}
                  onChange={() => setStatus('present')}
                />
                Present
              </label>

              <label className={`status-option ${
                status === 'absent' ? 'absent-selected' : ''
              }`}>
                <input
                  type="radio"
                  name="attendance-status"
                  checked={status === 'absent'}
                  onChange={() => setStatus('absent')}
                />
                Absent
              </label>

            </div>

            <div className="modal-actions">

              <button
                className="modal-cancel"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </button>

              <button
                className="modal-save"
                onClick={saveAttendance}
              >
                Add Attendance
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default Calendar
