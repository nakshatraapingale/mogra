import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getSession, joinSession, addPresenter, activatePresenter } from '../lib/api'
import EvaluationForm from '../components/EvaluationForm'

export default function Session() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [participant, setParticipant] = useState(null)
  const [name, setName] = useState('')
  const [joining, setJoining] = useState(false)
  const [newPresenter, setNewPresenter] = useState('')
  const [addingPresenter, setAddingPresenter] = useState(false)
  const [selectedPresenter, setSelectedPresenter] = useState(null)
  const [showAdmin, setShowAdmin] = useState(false)

  useEffect(() => {
    loadSession()
    // Check localStorage for existing participant
    const saved = localStorage.getItem(`pitch-perfect-${id}`)
    if (saved) {
      setParticipant(JSON.parse(saved))
    }
  }, [id])

  const loadSession = async () => {
    try {
      const data = await getSession(id)
      setSession(data)
      // Auto-select active presenter
      const active = data.presenters.find(p => p.is_active)
      if (active && !selectedPresenter) {
        setSelectedPresenter(active)
      }
    } catch (err) {
      setError('Session not found')
    }
    setLoading(false)
  }

  const handleJoin = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setJoining(true)
    try {
      const p = await joinSession(id, name.trim())
      setParticipant(p)
      localStorage.setItem(`pitch-perfect-${id}`, JSON.stringify(p))
    } catch (err) {
      alert('Failed to join session')
    }
    setJoining(false)
  }

  const handleAddPresenter = async (e) => {
    e.preventDefault()
    if (!newPresenter.trim()) return
    setAddingPresenter(true)
    try {
      await addPresenter(id, newPresenter.trim())
      setNewPresenter('')
      loadSession()
    } catch (err) {
      alert('Failed to add presenter')
    }
    setAddingPresenter(false)
  }

  const handleActivate = async (presenter) => {
    await activatePresenter(id, presenter.id)
    loadSession()
    setSelectedPresenter(presenter)
  }

  const copyLink = () => {
    navigator.clipboard.writeText(window.location.href)
    alert('Session link copied!')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-red-400 text-xl mb-4">{error}</div>
        <button
          onClick={() => navigate('/')}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg"
        >
          Go Home
        </button>
      </div>
    )
  }

  // Not joined yet - show join form
  if (!participant) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">🎤 {session.name}</h1>
          <p className="text-gray-400">Join to give feedback</p>
        </div>
        <form onSubmit={handleJoin} className="w-full max-w-md">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8">
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-emerald-500 mb-4"
              autoFocus
            />
            <button
              type="submit"
              disabled={joining}
              className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition disabled:opacity-50"
            >
              {joining ? 'Joining...' : 'Join Session'}
            </button>
          </div>
        </form>
      </div>
    )
  }

  // Joined - show main UI
  return (
    <div className="min-h-screen p-4 pb-24">
      {/* Header */}
      <div className="max-w-2xl mx-auto mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">🎤 {session.name}</h1>
            <p className="text-gray-400 text-sm">Logged in as {participant.name}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={copyLink}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm transition"
            >
              📋 Copy Link
            </button>
            <button
              onClick={() => setShowAdmin(!showAdmin)}
              className="px-3 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm transition"
            >
              ⚙️
            </button>
          </div>
        </div>

        {/* Session Code */}
        <div className="mt-4 bg-white/5 rounded-lg p-3 flex items-center justify-between">
          <span className="text-gray-400 text-sm">Session Code:</span>
          <code className="text-indigo-400 font-mono font-bold text-lg">{id}</code>
        </div>
      </div>

      {/* Admin Panel */}
      {showAdmin && (
        <div className="max-w-2xl mx-auto mb-6 bg-white/5 rounded-xl p-4">
          <h3 className="text-white font-semibold mb-3">Admin Panel</h3>
          
          {/* Add Presenter */}
          <form onSubmit={handleAddPresenter} className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Add presenter name"
              value={newPresenter}
              onChange={(e) => setNewPresenter(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={addingPresenter}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition disabled:opacity-50"
            >
              Add
            </button>
          </form>

          {/* Presenter List with Activate */}
          <div className="space-y-2">
            {session.presenters.map((p) => (
              <div
                key={p.id}
                className={`flex items-center justify-between p-3 rounded-lg ${
                  p.is_active ? 'bg-emerald-600/20 border border-emerald-500/50' : 'bg-white/5'
                }`}
              >
                <div className="flex items-center gap-2">
                  {p.is_active && <span className="text-emerald-400">🎙️</span>}
                  <span className="text-white">{p.name}</span>
                  <span className="text-gray-500 text-sm">({p.eval_count} evals)</span>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/feedback/${p.id}`}
                    className="px-3 py-1 bg-white/10 hover:bg-white/20 text-white rounded text-sm transition"
                  >
                    📊
                  </Link>
                  {!p.is_active && (
                    <button
                      onClick={() => handleActivate(p)}
                      className="px-3 py-1 bg-emerald-600/50 hover:bg-emerald-600 text-white rounded text-sm transition"
                    >
                      Set Active
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Participants Count */}
          <div className="mt-4 text-gray-400 text-sm">
            👥 {session.participants.length} participants joined
          </div>
        </div>
      )}

      {/* Presenters Grid */}
      <div className="max-w-2xl mx-auto mb-6">
        <h3 className="text-white font-semibold mb-3">Select Presenter to Rate</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {session.presenters.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedPresenter(p)}
              className={`p-4 rounded-xl text-left transition-all ${
                selectedPresenter?.id === p.id
                  ? 'bg-indigo-600 ring-2 ring-indigo-400'
                  : p.is_active
                  ? 'bg-emerald-600/30 hover:bg-emerald-600/40 ring-1 ring-emerald-500/50'
                  : 'bg-white/5 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center gap-2">
                {p.is_active && <span>🎙️</span>}
                <span className="text-white font-medium">{p.name}</span>
              </div>
              <div className="text-gray-400 text-xs mt-1">{p.eval_count} evals</div>
            </button>
          ))}
        </div>
        
        {session.presenters.length === 0 && (
          <div className="text-center py-8 text-gray-400">
            No presenters yet. Use the admin panel (⚙️) to add them.
          </div>
        )}
      </div>

      {/* Evaluation Form */}
      {selectedPresenter && (
        <div className="max-w-2xl mx-auto">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
            <EvaluationForm
              key={selectedPresenter.id}
              presenter={selectedPresenter}
              participantId={participant.id}
              onSubmitted={loadSession}
            />
          </div>
        </div>
      )}
    </div>
  )
}
