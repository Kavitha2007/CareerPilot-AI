import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import RoadmapTimeline from '../components/RoadmapTimeline'
import type { FinalAnalysis } from '../types'

export default function Roadmap() {
  const [data, setData] = useState<FinalAnalysis | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('analysis_result')
    if (stored) {
      try {
        setData(JSON.parse(stored))
      } catch {}
    }
  }, [])

  if (!data || !data.learning_roadmap) return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Learning Roadmap</h1>
          <div className="bg-dark-900 rounded-xl border border-dark-800 p-8 text-center">
            <p className="text-dark-400 mb-4">No roadmap yet. Complete an assessment first.</p>
            <Link to="/onboarding" className="inline-block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">Start Assessment</Link>
          </div>
        </div>
      </div>
    </div>
  )
  const roadmap = data.learning_roadmap

  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Learning Roadmap</h1>
          <p className="text-sm text-dark-400 mb-2">
            Personalized {roadmap.duration} learning plan for {data.selected_career?.title || 'your career goal'}.
          </p>
          {roadmap.total_estimated_hours > 0 && (
            <p className="text-sm text-dark-300 mb-2">
              Total estimated time: <span className="font-medium text-white">{roadmap.total_estimated_hours} hours</span>
            </p>
          )}
          {roadmap.overall_outcome && (
            <p className="text-sm text-dark-300 mb-8">{roadmap.overall_outcome}</p>
          )}

          <RoadmapTimeline weeks={roadmap.weekly_goals} />
        </div>
      </div>
    </div>
  )
}
