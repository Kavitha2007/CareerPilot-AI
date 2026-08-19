import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import SkillChart from '../components/SkillChart'
import SkillGapCard from '../components/SkillGapCard'
import ReadinessScore from '../components/ReadinessScore'
import type { FinalAnalysis } from '../types'

export default function Skills() {
  const [data, setData] = useState<FinalAnalysis | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('analysis_result')
    if (stored) {
      try {
        setData(JSON.parse(stored))
      } catch {}
    }
  }, [])

  if (!data || !data.skill_analysis) return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Skill Gap Analysis</h1>
          <div className="bg-dark-900 rounded-xl border border-dark-800 p-8 text-center">
            <p className="text-dark-400 mb-4">No skill analysis yet. Complete an assessment first.</p>
            <Link to="/onboarding" className="inline-block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">Start Assessment</Link>
          </div>
        </div>
      </div>
    </div>
  )
  const analysis = data.skill_analysis

  const radarData = analysis.skill_gaps.map((g) => ({
    name: g.skill,
    current_level: g.current_level,
    required_level: g.required_level,
  }))

  const highPriorityGaps = analysis.skill_gaps.filter((g) => g.priority === 'high')
  const mediumPriorityGaps = analysis.skill_gaps.filter((g) => g.priority === 'medium')
  const lowPriorityGaps = analysis.skill_gaps.filter((g) => g.priority === 'low')

  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Skill Gap Analysis</h1>
          <p className="text-sm text-dark-400 mb-8">Understand your current capabilities and areas to improve.</p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 flex flex-col items-center justify-center">
              <ReadinessScore score={analysis.readiness_score} />
            </div>

            <div className="lg:col-span-2">
              <SkillChart currentSkills={radarData} />
            </div>
          </div>

          {analysis.strengths.length > 0 && (
            <div className="mb-6 bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-base font-semibold text-white mb-3">Your Strengths</h3>
              <div className="flex flex-wrap gap-2">
                {analysis.strengths.map((s) => (
                  <span key={s} className="px-3 py-1 bg-green-900/20 text-green-400 rounded-full text-sm">{s}</span>
                ))}
              </div>
            </div>
          )}

          <div className="mb-6">
            <h3 className="text-base font-semibold text-white mb-4">Skill Gaps</h3>
            <SkillGapCard gaps={analysis.skill_gaps} />
          </div>

          {analysis.skills_to_acquire && analysis.skills_to_acquire.length > 0 && (
            <div className="mb-6">
              <h3 className="text-base font-semibold text-white mb-4">Skills to Acquire</h3>
              <p className="text-sm text-dark-400 mb-4">These are the specific skills you need to develop for your target career.</p>

              {highPriorityGaps.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    <h4 className="text-sm font-medium text-red-400">High Priority ({highPriorityGaps.length})</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.skills_to_acquire
                      .filter((s) => highPriorityGaps.some((g) => g.skill === s.skill))
                      .map((skill) => (
                        <div key={skill.skill} className="bg-dark-900 rounded-xl border border-red-900/30 p-5">
                          <div className="flex items-start justify-between mb-3">
                            <h5 className="text-sm font-semibold text-white">{skill.skill}</h5>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-red-900/30 text-red-400">
                              {skill.difficulty}
                            </span>
                          </div>
                          <p className="text-xs text-dark-300 mb-2">{skill.description}</p>
                          <p className="text-xs text-dark-400 mb-3">
                            <span className="font-medium text-dark-300">Why needed:</span> {skill.why_needed}
                          </p>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs text-dark-400">
                              <span className="font-medium text-dark-300">Est. hours:</span> {skill.estimated_hours}h
                            </span>
                          </div>
                          {skill.resources.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-dark-400 mb-1">Resources:</p>
                              <ul className="space-y-1">
                                {skill.resources.map((res, i) => (
                                  <li key={i} className="text-xs text-dark-300 flex items-start gap-1.5">
                                    <span className="text-primary-400 mt-0.5">&#8226;</span>
                                    {res}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {mediumPriorityGaps.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    <h4 className="text-sm font-medium text-yellow-400">Medium Priority ({mediumPriorityGaps.length})</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.skills_to_acquire
                      .filter((s) => mediumPriorityGaps.some((g) => g.skill === s.skill))
                      .map((skill) => (
                        <div key={skill.skill} className="bg-dark-900 rounded-xl border border-yellow-900/30 p-5">
                          <div className="flex items-start justify-between mb-3">
                            <h5 className="text-sm font-semibold text-white">{skill.skill}</h5>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-900/30 text-yellow-400">
                              {skill.difficulty}
                            </span>
                          </div>
                          <p className="text-xs text-dark-300 mb-2">{skill.description}</p>
                          <p className="text-xs text-dark-400 mb-3">
                            <span className="font-medium text-dark-300">Why needed:</span> {skill.why_needed}
                          </p>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs text-dark-400">
                              <span className="font-medium text-dark-300">Est. hours:</span> {skill.estimated_hours}h
                            </span>
                          </div>
                          {skill.resources.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-dark-400 mb-1">Resources:</p>
                              <ul className="space-y-1">
                                {skill.resources.map((res, i) => (
                                  <li key={i} className="text-xs text-dark-300 flex items-start gap-1.5">
                                    <span className="text-primary-400 mt-0.5">&#8226;</span>
                                    {res}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {lowPriorityGaps.length > 0 && (
                <div className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    <h4 className="text-sm font-medium text-green-400">Low Priority ({lowPriorityGaps.length})</h4>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.skills_to_acquire
                      .filter((s) => lowPriorityGaps.some((g) => g.skill === s.skill))
                      .map((skill) => (
                        <div key={skill.skill} className="bg-dark-900 rounded-xl border border-green-900/30 p-5">
                          <div className="flex items-start justify-between mb-3">
                            <h5 className="text-sm font-semibold text-white">{skill.skill}</h5>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-green-900/30 text-green-400">
                              {skill.difficulty}
                            </span>
                          </div>
                          <p className="text-xs text-dark-300 mb-2">{skill.description}</p>
                          <p className="text-xs text-dark-400 mb-3">
                            <span className="font-medium text-dark-300">Why needed:</span> {skill.why_needed}
                          </p>
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs text-dark-400">
                              <span className="font-medium text-dark-300">Est. hours:</span> {skill.estimated_hours}h
                            </span>
                          </div>
                          {skill.resources.length > 0 && (
                            <div>
                              <p className="text-xs font-medium text-dark-400 mb-1">Resources:</p>
                              <ul className="space-y-1">
                                {skill.resources.map((res, i) => (
                                  <li key={i} className="text-xs text-dark-300 flex items-start gap-1.5">
                                    <span className="text-primary-400 mt-0.5">&#8226;</span>
                                    {res}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {analysis.recommendations.length > 0 && (
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-base font-semibold text-white mb-3">Recommendations</h3>
              <ul className="space-y-2">
                {analysis.recommendations.map((rec, i) => (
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
