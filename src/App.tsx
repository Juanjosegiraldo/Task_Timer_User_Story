import { useState, useEffect } from 'react'
import { Card } from './components/Card'
import './App.css'

interface Task {
  id: string
  title: string
  status: 'pending' | 'inProgress' | 'done'
  time: number       // accumulated seconds when not running
  startedAt: number | null  // timestamp when current session started
}

const STORAGE_KEY = 'task-timer-tasks'

function loadFromStorage(): Task[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(loadFromStorage)
  const [input, setInput] = useState('')
  const [, setTick] = useState(0)

  // save to localStorage every time tasks change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
  }, [tasks])

  // tick every second to update the timer display
  useEffect(() => {
    const hasActive = tasks.some(t => t.status === 'inProgress')
    if (!hasActive) return
    const id = setInterval(() => setTick(n => n + 1), 1000)
    return () => clearInterval(id)
  }, [tasks])

  const addTask = () => {
    const trimmed = input.trim()
    if (!trimmed) return
    const task: Task = {
      id: crypto.randomUUID(),
      title: trimmed,
      status: 'pending',
      time: 0,
      startedAt: null,
    }
    setTasks(prev => [...prev, task])
    setInput('')
  }

  const startTask = (id: string) => {
    setTasks(prev =>
      prev.map(t =>
        t.id === id ? { ...t, status: 'inProgress', startedAt: Date.now() } : t
      )
    )
  }

  const finishTask = (id: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id !== id) return t
        const elapsed = t.startedAt
          ? Math.floor((Date.now() - t.startedAt) / 1000)
          : 0
        return { ...t, status: 'done', time: t.time + elapsed, startedAt: null }
      })
    )
  }

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  // compute live elapsed time for inProgress tasks
  const getDisplayTime = (task: Task): number => {
    if (task.status === 'inProgress' && task.startedAt) {
      return task.time + Math.floor((Date.now() - task.startedAt) / 1000)
    }
    return task.time
  }

  return (
    <div className="app">
      <header>
        <h1>Task Timer</h1>
      </header>

      <main>
        <div className="form">
          <input
            type="text"
            placeholder="New task..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTask()}
          />
          <button onClick={addTask}>Create</button>
        </div>

        <div className="task-list">
          {tasks.length === 0 ? (
            <p className="empty">No tasks yet. Create one to get started!</p>
          ) : (
            tasks.map(task => (
              <Card
                key={task.id}
                title={task.title}
                status={task.status}
                time={getDisplayTime(task)}
                onStart={() => startTask(task.id)}
                onFinish={() => finishTask(task.id)}
                onDelete={() => deleteTask(task.id)}
              />
            ))
          )}
        </div>
      </main>
    </div>
  )
}

export default App
