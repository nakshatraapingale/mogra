import { useState, useEffect } from 'react'
import StarRating from './StarRating'
import { submitEvaluation, checkEvaluation } from '../lib/api'

const CRITERIA = [
  { key: 'confidence', label: '💪 Confidence', desc: 'Presence, poise, conviction' },
  { key: 'clarity', label: '🎯 Clarity', desc: 'Easy to understand, well-structured' },
  { key: 'positioning', label: '🏆 Positioning', desc: 'Unique value prop, differentiation' },
  { key: 'storytelling', label: '📖 Storytelling', desc: 'Engaging narrative, hooks attention' },
  { key: 'qa_handling', label: '❓ Q&A Handling', desc: 'Handles questions well' },
]

export default function EvaluationForm({ presenter, participantId, onSubmitted }) {
  const [ratings, setRatings] = useState({
    confidence: 0,
    clarity: 0,
    positioning: 0,
    storytelling: 0,
    qa_handling: 0,
  })
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if already evaluated
    checkEvaluation(presenter.id, participantId).then(({ evaluated, evaluation }) => {
      if (evaluated && evaluation) {
        setRatings({
          confidence: evaluation.confidence,
          clarity: evaluation.clarity,
          positioning: evaluation.positioning,
          storytelling: evaluation.storytelling,
          qa_handling: evaluation.qa_handling,
        })
        setComment(evaluation.comment || '')
        setSubmitted(true)
      }
      setLoading(false)
    })
  }, [presenter.id, participantId])

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validate all ratings filled
    const allFilled = Object.values(ratings).every(r => r > 0)
    if (!allFilled) {
      alert('Please rate all criteria')
      return
    }

    setSubmitting(true)
    try {
      await submitEvaluation({
        presenter_id: presenter.id,
        participant_id: participantId,
        ...ratings,
        comment: comment.trim() || null
      })
      setSubmitted(true)
      onSubmitted?.()
    } catch (err) {
      alert('Failed to submit evaluation')
    }
    setSubmitting(false)
  }

  if (loading) {
    return <div className="text-gray-400 text-center py-8">Loading...</div>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <h3 className="text-xl font-bold text-white">Rate {presenter.name}</h3>
        <p className="text-gray-400 text-sm">Your feedback is anonymous</p>
      </div>

      {CRITERIA.map(({ key, label, desc }) => (
        <div key={key} className="bg-white/5 rounded-lg p-4">
          <StarRating
            value={ratings[key]}
            onChange={(val) => setRatings(prev => ({ ...prev, [key]: val }))}
            label={label}
          />
          <p className="text-gray-500 text-xs">{desc}</p>
        </div>
      ))}

      <div className="bg-white/5 rounded-lg p-4">
        <label className="block text-gray-300 text-sm font-medium mb-2">
          💬 Anonymous Comment (optional)
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What went well? What could be improved?"
          className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 resize-none"
          rows={3}
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
          submitted 
            ? 'bg-emerald-600 hover:bg-emerald-700' 
            : 'bg-indigo-600 hover:bg-indigo-700'
        } text-white disabled:opacity-50`}
      >
        {submitting ? 'Submitting...' : submitted ? '✓ Update Feedback' : 'Submit Feedback'}
      </button>

      {submitted && (
        <p className="text-emerald-400 text-center text-sm">
          ✓ Feedback submitted! You can update it anytime.
        </p>
      )}
    </form>
  )
}
