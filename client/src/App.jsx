import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createSession } from './lib/api'

function App() {
  const [mode, setMode] = useState(null) // 'create' | 'join'
  const [sessionName, setSessionName] = useState('')
  const [sessionCode, setSessionCode] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!sessionName.trim()) return
    setLoading(true)
    try {
      const session = await createSession(sessionName)
      navigate(`/session/${session.id}`)
    } catch (err) {
      alert('Failed to create session')
    }
    setLoading(false)
  }

  const handleJoin = (e) => {
    e.preventDefault()
    if (!sessionCode.trim()) return
    navigate(`/session/${sessionCode.trim()}`)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-white mb-2">🎤 Pitch Perfect</h1>
        <p className="text-gray-400 text-lg">Anonymous pitch feedback for demo days</p>
      </div>

      {!mode && (
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => setMode('create')}
            className="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold text-lg transition-all transform hover:scale-105"
          >
            🚀 Create Demo Day
          </button>
          <button
            onClick={() => setMode('join')}
            className="px-8 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-lg transition-all transform hover:scale-105"
          >
            🎯 Join Session
          </button>
        </div>
      )}

      {mode === 'create' && (
        <form onSubmit={handleCreate} className="w-full max-w-md">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Create Demo Day</h2>
            <input
              type="text"
              placeholder="Demo Day Name (e.g., Week 4 Pitches)"
              value={sessionName}
              onChange={(e) => setSessionName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setMode(null)}
                className="flex-1 py-3 rounded-lg border border-white/20 text-white hover:bg-white/10 transition"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold transition disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>
        </form>
      )}

      {mode === 'join' && (
        <form onSubmit={handleJoin} className="w-full max-w-md">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
            <h2 className="text-2xl font-bold text-white mb-6">Join Session</h2>
            <input
              type="text"
              placeholder="Enter session code"
              value={sessionCode}
              onChange={(e) => setSessionCode(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 mb-4 uppercase"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setMode(null)}
                className="flex-1 py-3 rounded-lg border border-white/20 text-white hover:bg-white/10 transition"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition"
              >
                Join
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}

export default App
