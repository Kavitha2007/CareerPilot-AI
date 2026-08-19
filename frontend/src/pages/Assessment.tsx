import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import QuizAssessment from '../components/QuizAssessment'
import { generateQuiz } from '../services/api'
import { saveQuizResults, getLatestQuizScores } from '../utils/quizScores'
import type { QuizQuestion, SkillQuizResult, FinalAnalysis } from '../types'

export default function Assessment() {
  const [analysis, setAnalysis] = useState<FinalAnalysis | null>(null)
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [careerGoal, setCareerGoal] = useState('')
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([])
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [lastResults, setLastResults] = useState<SkillQuizResult[] | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('analysis_result')
    if (stored) {
      try {
        const data: FinalAnalysis = JSON.parse(stored)
        setAnalysis(data)
        if (data.selected_career?.title) setCareerGoal(data.selected_career.title)
      } catch {}
    }
  }, [])

  const existingSkills = useMemo(() => {
    if (!analysis?.profile?.skills) return []
    return analysis.profile.skills.map(s => s.name)
  }, [analysis])

  const quizScores = useMemo(() => getLatestQuizScores(), [lastResults])

  const toggleSkill = (skill: string) => {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    )
  }

  const handleGenerate = async () => {
    if (selectedSkills.length === 0) {
      setError('Select at least one skill to assess.')
      return
    }
    setGenerating(true)
    setError('')
    try {
      const result = await generateQuiz(selectedSkills, careerGoal, 3)
      setQuizQuestions(result.questions)
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to generate quiz. Please try again.')
    } finally {
      setGenerating(false)
    }
  }

  const handleQuizComplete = (results: SkillQuizResult[]) => {
    saveQuizResults(results)
    setLastResults(results)
    setQuizQuestions([])
    window.dispatchEvent(new Event('quiz-scores-updated'))
  }

  const handleBackFromQuiz = () => {
    setQuizQuestions([])
  }

  if (!analysis || !analysis.profile) {
    return (
      <div className="min-h-screen bg-dark-950">
        <Sidebar />
        <div className="lg:pl-60 pt-16">
          <div className="p-6 lg:p-8">
            <h1 className="text-2xl font-bold text-white mb-2">Skill Assessment</h1>
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-8 text-center">
              <p className="text-dark-400 mb-4">Complete the career assessment first to take skill quizzes.</p>
              <Link to="/onboarding" className="inline-block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">
                Start Assessment
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (quizQuestions.length > 0) {
    return (
      <div className="min-h-screen bg-dark-950">
        <Sidebar />
        <div className="lg:pl-60 pt-16">
          <div className="p-6 lg:p-8 max-w-2xl mx-auto">
            <QuizAssessment questions={quizQuestions} onComplete={handleQuizComplete} onBack={handleBackFromQuiz} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8 max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold text-white mb-1">Skill Assessment</h1>
          <p className="text-sm text-dark-400 mb-6">
            Test your proficiency. Quiz scores update your dashboard in real time.
          </p>

          {lastResults && (
            <div className="mb-6 bg-green-900/20 border border-green-800 rounded-xl p-4">
              <p className="text-sm font-medium text-green-400 mb-2">Quiz Completed!</p>
              <div className="space-y-1">
                {lastResults.map(r => (
                  <div key={r.skill} className="flex items-center justify-between text-xs">
                    <span className="text-dark-200">{r.skill}</span>
                    <span className={`font-medium ${r.percentage >= 70 ? 'text-green-400' : r.percentage >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {r.percentage}% (Level {r.level}%)
                    </span>
                  </div>
                ))}
              </div>
              <Link to="/dashboard" className="block mt-3 text-xs text-primary-400 hover:text-primary-300">
                View updated dashboard &rarr;
              </Link>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 mb-6">
            <h3 className="text-sm font-semibold text-white mb-3">Select Skills to Assess</h3>
            {existingSkills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {existingSkills.map(skill => {
                  const selected = selectedSkills.includes(skill)
                  const score = quizScores.get(skill)
                  return (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        selected
                          ? 'bg-primary-600 text-white'
                          : 'bg-dark-800 text-dark-300 hover:bg-dark-700 hover:text-white'
                      }`}
                    >
                      {skill}
                      {score && (
                        <span className="ml-1.5 text-xs opacity-70">({score.level}%)</span>
                      )}
                    </button>
                  )
                })}
              </div>
            ) : (
              <p className="text-xs text-dark-400">No skills from profile. Complete the full assessment first.</p>
            )}
          </div>

          <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 mb-6">
            <label className="block text-sm font-medium text-dark-300 mb-1">Career Goal (optional)</label>
            <input
              type="text"
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              className="w-full px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
              placeholder="e.g., Machine Learning Engineer"
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={selectedSkills.length === 0 || generating}
            className="w-full px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {generating ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Generating Quiz...
              </span>
            ) : (
              'Start Assessment Quiz'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
