import './card.css'

interface CardProps {
  title: string
  status: 'pending' | 'inProgress' | 'done'
  time: number
  onStart: () => void
  onFinish: () => void
  onDelete: () => void
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

const statusLabel: Record<CardProps['status'], string> = {
  pending: 'Pending',
  inProgress: 'In Progress',
  done: 'Done',
}

export const Card = ({ title, status, time, onStart, onFinish, onDelete }: CardProps) => {
  return (
    <div className={`card card--${status}`}>
      <div className="card-info">
        <span className="card-title">{title}</span>
        <span className="card-status">{statusLabel[status]}</span>
      </div>

      <div className="card-time">{formatTime(time)}</div>

      <div className="card-actions">
        {status === 'pending' && (
          <button className="btn btn-start" onClick={onStart}>
            Start
          </button>
        )}
        {status === 'inProgress' && (
          <button className="btn btn-finish" onClick={onFinish}>
            Finish
          </button>
        )}
        <button className="btn btn-delete" onClick={onDelete}>
          Delete
        </button>
      </div>
    </div>
  )
}
