
function SubjectList({
  subjects,
  selectedSubject,
  onSelect,
  onAdd,
  onDelete
}) {
  return (
    <div className="subject-section">

      <div className="subject-heading">
        <h3>Your Subjects :</h3>

        <button className="add-subject-btn" onClick={onAdd}>
          + Add Subject
        </button>
      </div>

      <div className="subject-list">

        {subjects.map((subject) => {
          const percentage = subject.total
            ? (subject.attended / subject.total) * 100
            : 0

          const isAbove = percentage >= 75

          return (
            <div
              key={subject.id}
              className={`subject-card ${
                selectedSubject?.id === subject.id ? 'selected' : ''
              }`}
              onClick={() => onSelect(subject)}
            >

              <div className="subject-card-top">

                <div>
                  <h4>{subject.name}</h4>

                  <p>
                    {subject.attended} / {subject.total} classes
                  </p>
                </div>

                <span className={`percentage-badge ${
                  isAbove ? 'good' : 'low'
                }`}>
                  {percentage.toFixed(1)}%
                </span>

              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${
                    isAbove ? 'good-fill' : 'low-fill'
                  }`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>

              {selectedSubject?.id === subject.id && (
                <button
                  className="delete-subject-small"
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(subject)
                  }}
                  aria-label={`Delete ${subject.name}`}
                  title="Delete subject"
                >
                  Delete
                </button>
              )}

            </div>
          )
        })}

        {subjects.length === 0 && (
          <p className="empty-subjects">
            No subjects added yet.
          </p>
        )}

      </div>

    </div>
  )
}

export default SubjectList
