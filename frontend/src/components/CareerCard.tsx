import type { CareerRecommendation } from '../types'

interface CareerCardProps {
  career: CareerRecommendation
  selected?: boolean
  onSelect?: () => void
}

export default function CareerCard({ career, selected, onSelect }: CareerCardProps) {
  const matchColor =
    career.match_percentage >= 80
      ? 'text-green-400'
      : career.match_percentage >= 60
      ? 'text-yellow-400'
      : 'text-orange-400'

  return (
    <div
      className={`bg-dark-900 rounded-xl border p-6 transition-all cursor-pointer ${
        selected
          ? 'border-primary-500 ring-1 ring-primary-500/50'
          : 'border-dark-800 hover:border-dark-700'
      }`}
      onClick={onSelect}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-lg font-semibold text-white">{career.title}</h3>
          {career.recommended && (
            <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium bg-primary-600/20 text-primary-400 rounded-full">
              Best Match
            </span>
          )}
        </div>
        <div className={`text-2xl font-bold ${matchColor}`}>
          {career.match_percentage}%
        </div>
      </div>

      <p className="text-sm text-dark-300 mb-4">{career.reason}</p>

      <div className="space-y-3">
        {career.salary_range && (
          <div>
            <p className="text-xs font-medium text-dark-400 mb-1">Salary Range</p>
            <p className="text-sm text-dark-200">{career.salary_range}</p>
          </div>
        )}

        {career.industry_demand && (
          <div>
            <p className="text-xs font-medium text-dark-400 mb-1">Industry Demand</p>
            <p className="text-sm text-dark-200">{career.industry_demand}</p>
          </div>
        )}

        {career.student_matching_skills.length > 0 && (
          <div>
            <p className="text-xs font-medium text-dark-400 mb-1">Matching Skills</p>
            <div className="flex flex-wrap gap-1">
              {career.student_matching_skills.map((skill) => (
                <span key={skill} className="px-2 py-0.5 text-xs bg-green-900/30 text-green-400 rounded">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {career.missing_skills.length > 0 && (
          <div>
            <p className="text-xs font-medium text-dark-400 mb-1">Missing Skills</p>
            <div className="flex flex-wrap gap-1">
              {career.missing_skills.map((skill) => (
                <span key={skill} className="px-2 py-0.5 text-xs bg-red-900/30 text-red-400 rounded">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {career.career_guidelines && career.career_guidelines.length > 0 && (
          <div className="pt-3 border-t border-dark-800">
            <p className="text-xs font-medium text-dark-400 mb-2">Career Guidelines</p>
            <div className="space-y-2">
              {career.career_guidelines.map((guide) => (
                <div key={guide.step} className="flex gap-3">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-600/20 flex items-center justify-center">
                    <span className="text-xs font-medium text-primary-400">{guide.step}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-xs font-medium text-white">{guide.title}</p>
                      {guide.timeline && (
                        <span className="text-xs text-dark-500">({guide.timeline})</span>
                      )}
                    </div>
                    <p className="text-xs text-dark-300">{guide.description}</p>
                    {guide.focus_areas.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {guide.focus_areas.map((area) => (
                          <span key={area} className="text-xs px-1.5 py-0.5 bg-dark-800 text-dark-400 rounded">
                            {area}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 border-t border-dark-800">
          <p className="text-xs text-dark-400">
            <span className="font-medium">Outlook:</span> {career.career_outlook}
          </p>
        </div>
      </div>
    </div>
  )
}
