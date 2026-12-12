
function StatsCards({ subjects }) {
  const totalClasses = subjects.reduce(
    (sum, subject) => sum + subject.total,
    0
  )

  const attendedClasses = subjects.reduce(
    (sum, subject) => sum + subject.attended,
    0
  )

  const percentage = totalClasses
    ? ((attendedClasses / totalClasses) * 100).toFixed(1)
    : '0.0'

  const aboveTarget = subjects.filter(
    (subject) => subject.total > 0 &&
      (subject.attended / subject.total) * 100 >= 75
  ).length

  return (
    <div className="stats-grid">

      <div className="stat-card">
        <p>Overall Attendance</p>
        <h2>{percentage}%</h2>
      </div>

      <div className="stat-card">
        <p>Total Classes</p>
        <h2>{attendedClasses} / {totalClasses}</h2>
      </div>

      <div className="stat-card">
        <p>Subjects at 75%+</p>
        <h2>{aboveTarget} / {subjects.length}</h2>
      </div>

    </div>
  )
}

export default StatsCards
