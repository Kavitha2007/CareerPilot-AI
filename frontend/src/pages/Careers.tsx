import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import CareerCard from '../components/CareerCard'
import type { FinalAnalysis } from '../types'

export default function Careers() {
  const [data, setData] = useState<FinalAnalysis | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem('analysis_result')
    if (stored) {
      try {
        setData(JSON.parse(stored))
      } catch {}
    }
  }, [])

  if (!data) return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Career Recommendations</h1>
          <div className="bg-dark-900 rounded-xl border border-dark-800 p-8 text-center">
            <p className="text-dark-400 mb-4">No career recommendations yet. Complete an assessment first.</p>
            <Link to="/onboarding" className="inline-block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors">Start Assessment</Link>
          </div>
        </div>
      </div>
    </div>
  )

  const handleSelectCareer = (index: number) => {
    if (!data) return
    const updated = { ...data }
    updated.career_recommendations = data.career_recommendations.map((c, i) => ({
      ...c,
      recommended: i === index,
    }))
    updated.selected_career = data.career_recommendations[index]
    setData(updated)
    localStorage.setItem('analysis_result', JSON.stringify(updated))
  }

  const selectedCareer = data.career_recommendations.find((c) => c.recommended)

  return (
    <div className="min-h-screen bg-dark-950">
      <Sidebar />
      <div className="lg:pl-60 pt-16">
        <div className="p-6 lg:p-8">
          <h1 className="text-2xl font-bold text-white mb-2">Career Recommendations</h1>
          <p className="text-sm text-dark-400 mb-8">
            AI-analyzed career paths based on your profile and skills. Select a career to update your learning roadmap.
          </p>

          {selectedCareer && selectedCareer.career_guidelines && selectedCareer.career_guidelines.length > 0 && (
            <div className="mb-8 bg-dark-900 rounded-xl border border-primary-900/30 p-6">
              <h3 className="text-base font-semibold text-white mb-4">
                Career Path: {selectedCareer.title}
              </h3>
              <p className="text-sm text-dark-300 mb-4">{selectedCareer.reason}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {selectedCareer.career_guidelines.map((guide) => (
                  <div key={guide.step} className="bg-dark-800/50 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-primary-600/20 flex items-center justify-center">
                        <span className="text-xs font-medium text-primary-400">{guide.step}</span>
                      </div>
                      <h4 className="text-sm font-medium text-white">{guide.title}</h4>
                    </div>
                    <p className="text-xs text-dark-300 mb-2">{guide.description}</p>
                    {guide.timeline && (
                      <p className="text-xs text-dark-400 mb-2">
                        <span className="font-medium">Timeline:</span> {guide.timeline}
                      </p>
                    )}
                    {guide.focus_areas.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {guide.focus_areas.map((area) => (
                          <span key={area} className="text-xs px-1.5 py-0.5 bg-dark-700 text-dark-300 rounded">
                            {area}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.career_recommendations.map((career, index) => (
              <CareerCard
                key={index}
                career={career}
                selected={career.recommended}
                onSelect={() => handleSelectCareer(index)}
              />
            ))}
          </div>

          {data.career_recommendations.length === 0 && (
            <div className="bg-dark-900 rounded-xl border border-dark-800 p-8 text-center">
              <p className="text-dark-400">No career recommendations available.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
