import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import ReadinessScore from '../components/ReadinessScore'
import { useAuth } from '../context/AuthContext'
import type { FinalAnalysis } from '../types'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [data, setData] = useState<FinalAnalysis | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('analysis_result')
    if (stored) {
      try {
        setData(JSON.parse(stored))
      } catch {
        // invalid data, show empty dashboard
      }
    }
  }, [])

  if (!data || !data.profile) {
    return (
      <div className="min-h-screen bg-dark-950">
        <Sidebar />
        <div className="lg:pl-60 pt-16">
          <div className="p-6 lg:p-8">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white">
                Welcome, {user?.full_name || 'Student'}
              </h1>
              <p className="text-sm text-dark-400 mt-1">Your personalized career intelligence dashboard.</p>
            </div>

            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 mb-6">
              <h3 className="text-base font-semibold text-white mb-4">Your Profile</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-dark-400 mb-1">Name</p>
                  <p className="text-sm text-white">{user?.full_name || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-dark-400 mb-1">Email</p>
                  <p className="text-sm text-white">{user?.email || '-'}</p>
                </div>
                <div>
                  <p className="text-xs text-dark-400 mb-1">Phone</p>
                  <p className="text-sm text-white">{user?.phone || '-'}</p>
                </div>
              </div>
            </div>

            <div className="bg-dark-900 rounded-xl border border-dark-800 p-8 text-center">
              <h3 className="text-lg font-semibold text-white mb-2">No analysis yet</h3>
              <p className="text-sm text-dark-400 mb-6">Complete your career assessment to see your personalized dashboard.</p>
              <Link
                to="/onboarding"
                className="inline-block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
              >
                Start Assessment
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const skillCount = data.skill_analysis?.covered_skills?.length || 0
  const totalRequired = data.skill_analysis?.total_required || 0
  const highPriorityGaps = data.skill_analysis?.skill_gaps?.filter((g) => g.priority === 'high').length || 0

  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">
              Good day, {user?.full_name?.split(' ')[0] || data.profile?.education?.split(' ')[0] || 'Student'}
            </h1>
            <p className="text-sm text-dark-400 mt-1">Your personalized career intelligence dashboard.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-5 flex items-center justify-center">
              <ReadinessScore score={data.skill_analysis?.readiness_score || 0} />
            </div>

            <div className="bg-dark-900 rounded-xl border border-dark-800 p-5">
              <p className="text-xs text-dark-400 mb-1">Target Role</p>
              <p className="text-lg font-semibold text-white">{data.selected_career?.title || 'N/A'}</p>
            </div>

            <div className="bg-dark-900 rounded-xl border border-dark-800 p-5">
              <p className="text-xs text-dark-400 mb-1">Skill Coverage</p>
              <p className="text-lg font-semibold text-white">{skillCount}/{totalRequired}</p>
            </div>

            <div className="bg-dark-900 rounded-xl border border-dark-800 p-5">
              <p className="text-xs text-dark-400 mb-1">Priority Gaps</p>
              <p className="text-lg font-semibold text-white">{highPriorityGaps}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Link to="/profile" className="bg-dark-900 rounded-xl border border-dark-800 p-6 hover:border-dark-700 transition-colors">
              <h3 className="text-base font-semibold text-white mb-2">Profile Summary</h3>
              <p className="text-sm text-dark-400 line-clamp-3">{data.profile.summary}</p>
            </Link>

            <Link to="/skills" className="bg-dark-900 rounded-xl border border-dark-800 p-6 hover:border-dark-700 transition-colors">
              <h3 className="text-base font-semibold text-white mb-2">Skill Gaps</h3>
              <p className="text-sm text-dark-400">
                {data.skill_analysis?.skill_gaps?.length || 0} skills to develop.
                {highPriorityGaps > 0 && ` ${highPriorityGaps} high priority.`}
              </p>
            </Link>

            <Link to="/careers" className="bg-dark-900 rounded-xl border border-dark-800 p-6 hover:border-dark-700 transition-colors">
              <h3 className="text-base font-semibold text-white mb-2">Career Recommendations</h3>
              <p className="text-sm text-dark-400">
                {data.career_recommendations.length} careers recommended.
              </p>
            </Link>
          </div>

          {data.skill_analysis?.recommendations && data.skill_analysis.recommendations.length > 0 && (
            <div className="mt-8 bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-base font-semibold text-white mb-4">AI Recommendations</h3>
              <ul className="space-y-2">
                {data.skill_analysis.recommendations.map((rec, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-dark-300">
                    <span className="text-primary-400 mt-0.5">&#8226;</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.learning_roadmap && (
            <div className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-white">Learning Roadmap</h3>
                  {data.learning_roadmap.total_estimated_hours > 0 && (
                    <p className="text-xs text-dark-400 mt-1">
                      {data.learning_roadmap.duration} - ~{data.learning_roadmap.total_estimated_hours} hours total
                    </p>
                  )}
                </div>
                <Link to="/roadmap" className="text-sm text-primary-400 hover:text-primary-300">View Full Roadmap &rarr;</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {data.learning_roadmap.weekly_goals.map((week) => (
                  <div key={week.week} className="bg-dark-900 rounded-xl border border-dark-800 p-4">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-primary-400">Week {week.week}</span>
                      {week.estimated_hours > 0 && (
                        <span className="text-xs text-dark-500">{week.estimated_hours}h</span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-white mt-1">{week.title}</p>
                    <p className="text-xs text-dark-400 mt-1">{week.milestone}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
