import { useState, useRef, useEffect } from 'react'

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
]

// Helper to format date for display e.g. "21 Aug 2021"
function formatDateDisplay(dateStr) {
  if (!dateStr) return ''
  const [year, month, day] = dateStr.split('-')
  const date = new Date(year, parseInt(month) - 1, day)
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

export default function CustomDatePicker({ value, onChange, disabled }) {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  // Current view month/year
  const [currentDate, setCurrentDate] = useState(() => {
    if (value) {
      const [y, m] = value.split('-')
      return new Date(y, parseInt(m) - 1, 1)
    }
    return new Date()
  })

  // Close when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function handlePrevMonth() {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1))
  }

  function handleNextMonth() {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1))
  }

  function handleSelectDate(day) {
    const year = currentDate.getFullYear()
    const month = String(currentDate.getMonth() + 1).padStart(2, '0')
    const dayStr = String(day).padStart(2, '0')
    onChange(`${year}-${month}-${dayStr}`)
    setIsOpen(false)
  }

  // Calculate days to display
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  // Generate grid
  const days = []
  // Empty slots for previous month
  for (let i = 0; i < firstDay; i++) {
    days.push(<div key={`empty-${i}`} className="date-picker-day disabled"></div>)
  }
  // Days of current month
  for (let d = 1; d <= daysInMonth; d++) {
    const isSelected = value && value === `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push(
      <div
        key={`day-${d}`}
        className={`date-picker-day${isSelected ? ' selected' : ''}`}
        onClick={() => handleSelectDate(d)}
      >
        {d}
      </div>
    )
  }

  return (
    <div className="custom-dropdown-container" ref={dropdownRef}>
      <button
        type="button"
        className="form-input form-select-wrapper"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        style={{ textAlign: 'left', opacity: disabled ? 0.5 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}
      >
        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
          {formatDateDisplay(value)}
        </span>
        <svg style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)' }} width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M14 2h-1V0h-2v2H5V0H3v2H2C.89 2 0 2.9 0 4v10c0 1.1.89 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 12H2V7h12v7z" fill="#7E88C3"/>
        </svg>
      </button>

      {isOpen && !disabled && (
        <div className="date-picker-menu">
          <div className="date-picker-header">
            <button type="button" onClick={handlePrevMonth}>
              <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
                <path d="M6 1L2 5l4 4" stroke="#7C5DFA" strokeWidth="2"/>
              </svg>
            </button>
            <span className="date-picker-month">
              {MONTHS[month]} {year}
            </span>
            <button type="button" onClick={handleNextMonth}>
              <svg width="7" height="10" viewBox="0 0 7 10" fill="none">
                <path d="M1 1l4 4-4 4" stroke="#7C5DFA" strokeWidth="2"/>
              </svg>
            </button>
          </div>
          <div className="date-picker-grid">
            {days}
          </div>
        </div>
      )}
    </div>
  )
}
