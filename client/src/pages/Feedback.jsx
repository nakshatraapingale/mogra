import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getFeedback } from '../lib/api'

const CRITERIA_LABELS = {
  confidence: { label: 'Confidence', emoji: '💪' },
  clarity: { label: 'Clarity', emoji: '🎯' },
  positioning: { label: 'Positioning', emoji: '🏆' },
  storytelling: { label: 'Storytelling', emoji: '📖' },
  qa_handling: { label: 'Q&A Handling', emoji: '❓' },
}

function StarDisplay({ value, max = 5 }) {
  return (
    <div className="flex items-center gap-1">
      {[...Array(max)].map((_, i) => (
        <span
          key={i}
          className={`text-xl ${i < Math.round(value) ? 'text-yellow-400' : 'text-gray-600'}`}
        >
          ★
        </span>
      ))}
      <span className="ml-2 text-white font-medium">{value.toFixed(1)}</span>
    </div>
  )
}

function RatingBar({ value, max = 5, color = 'indigo' }) {
  const percentage = (value / max) * 100
  return (
    <div className="w-full bg-white/10 rounded-full h-3">
      <div
        className={`bg-${color}-500 h-3 rounded-full transition-all duration-500`}
        style={{ width: `${percentage}%`, backgroundColor: getColor(value) }}
      />
    </div>
  )
}

function getColor(value) {
  if (value >= 4) return '#10b981' // green
  if (value >= 3) return '#f59e0b' // yellow
  return '#ef4444' // red
}

export default function Feedback() {
  const { presenterId } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFeedback()
    // Poll for updates every 10 seconds
    const interval = setInterval(loadFeedback, 10000)
    return () => clearInterval(interval)
  }, [presenterId])

  const loadFeedback = async () => {
    try {
      const result = await getFeedback(presenterId)
      setData(result)
    } catch (err) {
      console.error('Failed to load feedback')
    }
    setLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white text-xl">Loading feedback...</div>
      </div>
    )
  }

  if (!data || !data.presenter) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4">
        <div className="text-red-400 text-xl mb-4">Presenter not found</div>
        <Link to="/" className="px-6 py-2 bg-indigo-600 text-white rounded-lg">
          Go Home
        </Link>
      </div>
    )
  }

  const { presenter, count, averages, comments } = data

  return (
    <div className="min-h-screen p-4 pb-24">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">📊 Feedback for {presenter.name}</h1>
          <p className="text-gray-400">
            {count > 0 ? `Based on ${count} anonymous evaluation${count !== 1 ? 's' : ''}` : 'No evaluations yet'}
          </p>
        </div>

        {!averages ? (
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center">
            <div className="text-6xl mb-4">🎤</div>
            <h2 className="text-xl text-white mb-2">Waiting for feedback</h2>
            <p className="text-gray-400">
              Share the session link with your audience to start receiving anonymous evaluations.
            </p>
          </div>
        ) : (
          <>
            {/* Overall Score */}
            <div className="bg-gradient-to-br from-indigo-600/30 to-purple-600/30 backdrop-blur-lg rounded-2xl p-8 mb-6 text-center">
              <h2 className="text-gray-300 text-sm uppercase tracking-wide mb-2">Overall Score</h2>
              <div className="text-6xl font-bold text-white mb-2">
                {averages.overall.toFixed(1)}
              </div>
              <StarDisplay value={averages.overall} />
            </div>

            {/* Individual Scores */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 mb-6">
              <h2 className="text-white font-semibold mb-4">Breakdown</h2>
              <div className="space-y-4">
                {Object.entries(CRITERIA_LABELS).map(([key, { label, emoji }]) => (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-gray-300">
                        {emoji} {label}
                      </span>
                      <span className="text-white font-medium">
                        {averages[key].toFixed(1)} / 5
                      </span>
                    </div>
                    <RatingBar value={averages[key]} />
                  </div>
                ))}
              </div>
            </div>

            {/* Comments */}
            {comments && comments.length > 0 && (
              <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6">
                <h2 className="text-white font-semibold mb-4">💬 Anonymous Comments</h2>
                <div className="space-y-3">
                  {comments.map((comment, i) => (
                    <div
                      key={i}
                      className="bg-white/5 rounded-lg p-4 text-gray-300 italic"
                    >
                      "{comment}"
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {/* Refresh indicator */}
        <div className="text-center mt-6 text-gray-500 text-sm">
          Auto-refreshes every 10 seconds
        </div>
      </div>
    </div>
  )
}
