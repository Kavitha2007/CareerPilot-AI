import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import type { FinalAnalysis } from '../types'

export default function Profile() {
  const [data, setData] = useState<FinalAnalysis | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('analysis_result')
    if (stored) {
      try {
        setData(JSON.parse(stored))
      } catch {}
    }
  }, [])

  if (!data || !data.profile) return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Profile</h1>
          <div className="bg-dark-900 rounded-xl border border-dark-800 p-8 text-center">
            <p className="text-dark-400 mb-4">No profile data yet. Complete an assessment first.</p>
            <Link to="/onboarding" className="inline-block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">Start Assessment</Link>
          </div>
        </div>
      </div>
    </div>
  )
  const profile = data.profile

  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Profile</h1>
          <p className="text-sm text-dark-400 mb-8">Your analyzed student profile.</p>

          <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 mb-6">
            <h3 className="text-sm font-medium text-dark-400 mb-2">Summary</h3>
            <p className="text-sm text-dark-200">{profile.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-sm font-medium text-dark-400 mb-3">Education</h3>
              <p className="text-white font-medium">{profile.education}</p>
            </div>
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-sm font-medium text-dark-400 mb-3">Experience Level</h3>
              <p className="text-white font-medium">{profile.experience_level}</p>
            </div>
          </div>

          <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 mb-6">
            <h3 className="text-sm font-medium text-dark-400 mb-3">Skills</h3>
            <div className="space-y-2">
              {profile.skills.map((skill) => (
                <div key={skill.name} className="flex items-center gap-3">
                  <span className="text-sm text-white w-32">{skill.name}</span>
                  <div className="flex-1 h-2 bg-dark-700 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-500 rounded-full" style={{ width: `${skill.level}%` }} />
                  </div>
                  <span className="text-xs text-dark-400 w-10 text-right">{skill.level}%</span>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-sm font-medium text-dark-400 mb-3">Interests</h3>
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest) => (
                  <span key={interest} className="px-3 py-1 bg-primary-600/10 text-primary-400 rounded-full text-sm">
                    {interest}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-sm font-medium text-dark-400 mb-3">Projects</h3>
              <ul className="space-y-2">
                {profile.projects.map((project) => (
                  <li key={project} className="text-sm text-dark-300 flex items-start gap-2">
                    <span className="text-primary-400 mt-0.5">&#8226;</span>
                    {project}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {profile.profile_strengths.length > 0 && (
            <div className="mt-6 bg-dark-900 rounded-xl border border-dark-800 p-6">
              <h3 className="text-sm font-medium text-dark-400 mb-3">Strengths</h3>
              <div className="flex flex-wrap gap-2">
                {profile.profile_strengths.map((strength) => (
                  <span key={strength} className="px-3 py-1 bg-green-900/20 text-green-400 rounded-full text-sm">
                    {strength}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
