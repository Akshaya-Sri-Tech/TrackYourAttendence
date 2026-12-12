
import { useState } from 'react'
import { X, BookPlus } from 'lucide-react'

function AddSubjectModal({ onClose, onSave }) {
  const [subjectName, setSubjectName] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()

    if (!subjectName.trim()) return

    onSave(subjectName.trim())
    setSubjectName('')
  }

  return (
    <div className="custom-modal-overlay" onClick={onClose}>
      <div className="custom-modal" onClick={(e) => e.stopPropagation()}>

        <div className="custom-modal-header">
          <div className="modal-heading-icon">
            <BookPlus size={21} />
          </div>

          <button className="modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <h2>Add New Subject</h2>
        <p className="modal-description">
          Enter the name of the subject you want to track.
        </p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="subject-name">Subject Name</label>

          <input
            id="subject-name"
            type="text"
            placeholder="e.g. Data Structures"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            autoFocus
            required
          />

          <div className="custom-modal-actions">
            <button type="button" className="modal-secondary" onClick={onClose}>
              Cancel
            </button>

            <button type="submit" className="modal-primary">
              Add Subject
            </button>
          </div>
        </form>

      </div>
    </div>
  )
}

export default AddSubjectModal
