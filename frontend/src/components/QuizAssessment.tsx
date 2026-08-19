import { useState } from 'react'
import type { QuizQuestion, SkillQuizResult } from '../types'
import { submitQuiz } from '../services/api'

interface QuizAssessmentProps {
  questions: QuizQuestion[]
  onComplete: (results: SkillQuizResult[], skillLevels: { name: string; level: number }[]) => void
  onBack: () => void
}

export default function QuizAssessment({ questions, onComplete, onBack }: QuizAssessmentProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [showResult, setShowResult] = useState(false)
  const [results, setResults] = useState<SkillQuizResult[] | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const currentQuestion = questions[currentIndex]
  const totalQuestions = questions.length
  const progress = ((currentIndex + 1) / totalQuestions) * 100
  const answeredCount = Object.keys(answers).length

  const handleAnswer = (optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }))
  }

  const handleNext = () => {
    if (currentIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => prev + 1)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1)
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    setError('')
    try {
      const answerList = Object.entries(answers).map(([qid, answer]) => ({
        question_id: parseInt(qid),
        selected_answer: answer,
      }))

      const data = await submitQuiz(answerList)
      setResults(data.results)
      setShowResult(true)

      const skillLevels = data.results.map((r: SkillQuizResult) => ({
        name: r.skill,
        level: r.level,
      }))
      onComplete(data.results, skillLevels)
    } catch (err: any) {
      const msg = err?.response?.data?.detail || err?.message || 'Failed to submit quiz. Please try again.'
      setError(msg)
      console.error('Quiz submission error:', err)
    } finally {
      setSubmitting(false)
    }
  }

  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'easy': return 'text-green-400 bg-green-900/30'
      case 'medium': return 'text-yellow-400 bg-yellow-900/30'
      case 'hard': return 'text-red-400 bg-red-900/30'
      default: return 'text-dark-400 bg-dark-800'
    }
  }

  if (showResult && results) {
    return (
      <div className="space-y-6">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-600/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Assessment Complete</h3>
          <p className="text-sm text-dark-400">Here are your skill assessment results</p>
        </div>

        <div className="space-y-3">
          {results.map((result) => (
            <div key={result.skill} className="bg-dark-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-white">{result.skill}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-dark-400">{result.correct}/{result.total}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    result.percentage >= 70 ? 'bg-green-900/30 text-green-400' :
                    result.percentage >= 40 ? 'bg-yellow-900/30 text-yellow-400' :
                    'bg-red-900/30 text-red-400'
                  }`}>
                    {result.percentage}%
                  </span>
                </div>
              </div>
              <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    result.percentage >= 70 ? 'bg-green-500' :
                    result.percentage >= 40 ? 'bg-yellow-500' :
                    'bg-red-500'
                  }`}
                  style={{ width: `${result.percentage}%` }}
                />
              </div>
              <div className="mt-2 flex gap-4 text-xs text-dark-400">
                <span>Level: {result.level}%</span>
                {Object.entries(result.difficulty_breakdown).map(([diff, stats]) => (
                  <span key={diff} className={getDifficultyColor(diff)}>
                    {diff}: {stats.correct}/{stats.total}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-dark-800 rounded-lg p-4 text-center">
          <p className="text-sm text-dark-300">
            Overall Score: <span className="font-semibold text-white">{results.reduce((a, r) => a + r.percentage, 0) / results.length}%</span>
          </p>
          <p className="text-xs text-dark-400 mt-1">
            Skill levels have been updated based on your assessment
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 bg-red-900/20 border border-red-800 rounded-lg text-sm text-red-400">
          {error}
        </div>
      )}
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-dark-400">
          Question {currentIndex + 1} of {totalQuestions}
        </span>
        <span className="text-sm text-dark-400">
          {answeredCount}/{totalQuestions} answered
        </span>
      </div>

      <div className="h-2 bg-dark-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-primary-500 rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="bg-dark-800 rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs font-medium text-primary-400">{currentQuestion.skill}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${getDifficultyColor(currentQuestion.difficulty)}`}>
            {currentQuestion.difficulty}
          </span>
        </div>

        <h3 className="text-base font-medium text-white mb-4">{currentQuestion.question}</h3>

        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = answers[currentQuestion.id] === index
            return (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                className={`w-full text-left p-3 rounded-lg border transition-all ${
                  isSelected
                    ? 'border-primary-500 bg-primary-600/10 text-white'
                    : 'border-dark-700 bg-dark-900 text-dark-300 hover:border-dark-600 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    isSelected ? 'border-primary-500 bg-primary-500' : 'border-dark-600'
                  }`}>
                    {isSelected && (
                      <div className="w-2 h-2 rounded-full bg-white" />
                    )}
                  </div>
                  <span className="text-sm">{option}</span>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex justify-between">
        <button
          onClick={currentIndex === 0 ? onBack : handlePrevious}
          className="px-4 py-2 bg-dark-800 hover:bg-dark-700 text-white text-sm font-medium rounded-lg transition-colors"
        >
          {currentIndex === 0 ? 'Back' : 'Previous'}
        </button>

        {currentIndex < totalQuestions - 1 ? (
          <button
            onClick={handleNext}
            disabled={answers[currentQuestion.id] === undefined}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={answeredCount < totalQuestions || submitting}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? 'Scoring...' : error ? 'Retry Submit' : 'Submit Assessment'}
          </button>
        )}
      </div>
    </div>
  )
}
