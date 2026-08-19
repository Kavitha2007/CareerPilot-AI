import { useEffect, useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import ReadinessScore from '../components/ReadinessScore'
import SkillBar from '../components/SkillBar'
import { useAuth } from '../context/AuthContext'
import { getLatestQuizScores, getTotalAssessments, getLastAssessmentTime } from '../utils/quizScores'
import type { FinalAnalysis, SkillInfo } from '../types'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [data, setData] = useState<FinalAnalysis | null>(null)
  const [, setTick] = useState(0)

  useEffect(() => {
    const stored = localStorage.getItem('analysis_result')
    if (stored) {
      try { setData(JSON.parse(stored)) } catch {}
    }
  }, [])

  useEffect(() => {
    const handler = () => setTick(t => t + 1)
    window.addEventListener('quiz-scores-updated', handler)
    return () => window.removeEventListener('quiz-scores-updated', handler)
  }, [])

  const quizScores = useMemo(() => getLatestQuizScores(), [data])
  const totalAssessments = getTotalAssessments()
  const lastAssessment = getLastAssessmentTime()

  const mergedSkills = useMemo(() => {
    if (!data?.profile?.skills) return []
    const map = new Map<string, { name: string; level: number; assessed: boolean; assessedAt?: string; required?: number }>()

    for (const s of data.profile.skills) {
      map.set(s.name.toLowerCase(), { name: s.name, level: s.level, assessed: false })
    }

    for (const gap of data.skill_analysis?.skill_gaps || []) {
      const key = gap.skill.toLowerCase()
      if (!map.has(key)) {
        map.set(key, { name: gap.skill, level: gap.current_level, assessed: false, required: gap.required_level })
      } else {
        map.get(key)!.required = gap.required_level
      }
    }

    for (const [skillName, qs] of quizScores) {
      const key = skillName.toLowerCase()
      if (map.has(key)) {
        const existing = map.get(key)!
        existing.level = qs.level
        existing.assessed = true
        existing.assessedAt = qs.assessed_at
      } else {
        map.set(key, { name: skillName, level: qs.level, assessed: true, assessedAt: qs.assessed_at })
      }
    }

    return Array.from(map.values()).sort((a, b) => b.level - a.level)
  }, [data, quizScores])

  const strongSkills = mergedSkills.filter(s => s.level >= 70)
  const moderateSkills = mergedSkills.filter(s => s.level >= 40 && s.level < 70)
  const weakSkills = mergedSkills.filter(s => s.level < 40)

  if (!data || !data.profile) {
    return (
      <div className="min-h-screen bg-dark-950">
        <Sidebar />
        <div className="lg:pl-60 pt-16">
          <div className="p-6 lg:p-8">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-white">Welcome, {user?.full_name || 'Student'}</h1>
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
              </div>
            </div>
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-8 text-center">
              <h3 className="text-lg font-semibold text-white mb-2">No analysis yet</h3>
              <p className="text-sm text-dark-400 mb-6">Complete your career assessment to see your personalized dashboard.</p>
              <Link to="/onboarding" className="inline-block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">
                Start Assessment
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const readinessScore = data.skill_analysis?.readiness_score || 0
  const highPriorityGaps = data.skill_analysis?.skill_gaps?.filter(g => g.priority === 'high') || []
  const selectedCareer = data.selected_career
  const totalGaps = data.skill_analysis?.skill_gaps?.length || 0
  const coveredSkills = data.skill_analysis?.covered_skills?.length || 0

  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">
              Good day, {user?.full_name?.split(' ')[0] || 'Student'}
            </h1>
            <p className="text-sm text-dark-400 mt-1">
              Here&apos;s your career readiness overview.
              {lastAssessment && (
                <span className="ml-1">
                  Last assessed {new Date(lastAssessment).toLocaleDateString()}.
                </span>
              )}
            </p>
          </div>

          {/* Top Stats Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-5 flex items-center justify-center">
              <ReadinessScore score={readinessScore} />
            </div>

            <div className="bg-dark-900 rounded-xl border border-dark-800 p-5">
              <p className="text-xs text-dark-400 mb-1">Best Match</p>
              <p className="text-lg font-semibold text-white truncate">{selectedCareer?.title || 'N/A'}</p>
              {selectedCareer && (
                <p className="text-xs text-primary-400 mt-1">{selectedCareer.match_percentage}% match</p>
              )}
            </div>

            <div className="bg-dark-900 rounded-xl border border-dark-800 p-5">
              <p className="text-xs text-dark-400 mb-1">Skills Assessed</p>
              <p className="text-lg font-semibold text-white">{mergedSkills.length}</p>
              <p className="text-xs text-dark-400 mt-1">{totalAssessments} quiz{totalAssessments !== 1 ? 'es' : ''} taken</p>
            </div>

            <div className="bg-dark-900 rounded-xl border border-dark-800 p-5">
              <p className="text-xs text-dark-400 mb-1">Priority Gaps</p>
              <p className="text-lg font-semibold text-white">{highPriorityGaps.length}</p>
              <p className="text-xs text-dark-400 mt-1">{coveredSkills} skills covered</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Skill Proficiency Grid — Left Column */}
            <div className="lg:col-span-2 bg-dark-900 rounded-xl border border-dark-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-semibold text-white">Skill Proficiency</h3>
                <Link to="/assessment" className="text-xs text-primary-400 hover:text-primary-300 transition-colors">
                  Take Quiz &rarr;
                </Link>
              </div>
              {mergedSkills.length > 0 ? (
                <div className="space-y-3">
                  {mergedSkills.slice(0, 12).map(s => (
                    <SkillBar
                      key={s.name}
                      name={s.name}
                      current={s.level}
                      required={s.required}
                      assessed={s.assessed}
                      assessedAt={s.assessedAt}
                      color={s.level >= 70 ? 'green' : s.level >= 40 ? 'blue' : 'red'}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-dark-400">No skills detected yet. Complete an assessment.</p>
              )}
              {mergedSkills.length > 12 && (
                <Link to="/skills" className="block mt-4 text-xs text-primary-400 hover:text-primary-300">
                  View all {mergedSkills.length} skills &rarr;
                </Link>
              )}
            </div>

            {/* Best Match Career Card — Right Column */}
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-base font-semibold text-white mb-4">Career Match</h3>
              {selectedCareer ? (
                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="text-3xl font-bold text-primary-400">{selectedCareer.match_percentage}%</div>
                    <div>
                      <p className="text-sm font-semibold text-white">{selectedCareer.title}</p>
                      <span className="text-xs px-2 py-0.5 bg-primary-600/20 text-primary-400 rounded-full">Best Match</span>
                    </div>
                  </div>
                  <p className="text-xs text-dark-300 mb-3">{selectedCareer.reason}</p>
                  {selectedCareer.salary_range && (
                    <div className="mb-2">
                      <p className="text-xs text-dark-400">Salary Range</p>
                      <p className="text-xs text-dark-200">{selectedCareer.salary_range}</p>
                    </div>
                  )}
                  {selectedCareer.industry_demand && (
                    <div className="mb-3">
                      <p className="text-xs text-dark-400">Demand</p>
                      <p className="text-xs text-dark-200">{selectedCareer.industry_demand}</p>
                    </div>
                  )}
                  {selectedCareer.student_matching_skills.length > 0 && (
                    <div className="mb-2">
                      <p className="text-xs text-dark-400 mb-1">Your Matching Skills</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedCareer.student_matching_skills.map(s => (
                          <span key={s} className="px-2 py-0.5 text-xs bg-green-900/30 text-green-400 rounded">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  {selectedCareer.missing_skills.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs text-dark-400 mb-1">Skills to Develop</p>
                      <div className="flex flex-wrap gap-1">
                        {selectedCareer.missing_skills.map(s => (
                          <span key={s} className="px-2 py-0.5 text-xs bg-red-900/30 text-red-400 rounded">{s}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  <Link to="/careers" className="block mt-3 text-xs text-primary-400 hover:text-primary-300">
                    View all recommendations &rarr;
                  </Link>
                </div>
              ) : (
                <p className="text-sm text-dark-400">No career match yet.</p>
              )}
            </div>
          </div>

          {/* Strong Skills, Skill Gaps, Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Strong Skills */}
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-base font-semibold text-white mb-3">Strong Skills</h3>
              {strongSkills.length > 0 ? (
                <div className="space-y-2">
                  {strongSkills.map(s => (
                    <div key={s.name} className="flex items-center justify-between">
                      <span className="text-sm text-dark-200">{s.name}</span>
                      <span className="text-xs text-green-400">{s.level}%</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-dark-400">No strong skills identified yet. Take a quiz to assess.</p>
              )}
            </div>

            {/* Skill Gaps */}
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-base font-semibold text-white mb-3">Skill Gaps</h3>
              {weakSkills.length > 0 || highPriorityGaps.length > 0 ? (
                <div className="space-y-2">
                  {(highPriorityGaps.length > 0 ? highPriorityGaps.slice(0, 5) : weakSkills.slice(0, 5)).map(g => (
                    <div key={g.skill} className="flex items-center justify-between">
                      <span className="text-sm text-dark-200">{g.skill}</span>
                      <div className="flex items-center gap-2">
                        {g.priority && (
                          <span className={`text-xs px-1.5 py-0.5 rounded ${g.priority === 'high' ? 'bg-red-900/30 text-red-400' : 'bg-yellow-900/30 text-yellow-400'}`}>
                            {g.priority}
                          </span>
                        )}
                        {g.gap !== undefined && (
                          <span className="text-xs text-dark-400">-{g.gap}%</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-dark-400">No significant gaps. Keep learning!</p>
              )}
              <Link to="/skills" className="block mt-3 text-xs text-primary-400 hover:text-primary-300">
                View full analysis &rarr;
              </Link>
            </div>

            {/* Quick Actions */}
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-base font-semibold text-white mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <Link to="/assessment" className="flex items-center gap-3 p-3 bg-dark-800 rounded-lg hover:bg-dark-700 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-primary-600/20 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Take Skill Quiz</p>
                    <p className="text-xs text-dark-400">Test and update your proficiency</p>
                  </div>
                </Link>
                <Link to="/careers" className="flex items-center gap-3 p-3 bg-dark-800 rounded-lg hover:bg-dark-700 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-green-600/20 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Explore Careers</p>
                    <p className="text-xs text-dark-400">View AI-matched career paths</p>
                  </div>
                </Link>
                <Link to="/roadmap" className="flex items-center gap-3 p-3 bg-dark-800 rounded-lg hover:bg-dark-700 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-yellow-600/20 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Learning Roadmap</p>
                    <p className="text-xs text-dark-400">Continue your learning plan</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Learning Roadmap Preview */}
          {data.learning_roadmap && data.learning_roadmap.weekly_goals.length > 0 && (
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 mb-8">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-semibold text-white">Learning Roadmap</h3>
                  {data.learning_roadmap.total_estimated_hours > 0 && (
                    <p className="text-xs text-dark-400 mt-1">
                      {data.learning_roadmap.duration} &middot; ~{data.learning_roadmap.total_estimated_hours} hours
                    </p>
                  )}
                </div>
                <Link to="/roadmap" className="text-sm text-primary-400 hover:text-primary-300">View Full &rarr;</Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {data.learning_roadmap.weekly_goals.map(week => (
                  <div key={week.week} className="bg-dark-800 rounded-lg p-4">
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

          {/* AI Recommendations */}
          {data.skill_analysis?.recommendations && data.skill_analysis.recommendations.length > 0 && (
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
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
        </div>
      </div>
    </div>
  )
}
