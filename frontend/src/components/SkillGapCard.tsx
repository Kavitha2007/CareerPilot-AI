import type { SkillGapItem } from '../types'

interface SkillGapCardProps {
  gaps: SkillGapItem[]
}

const priorityColors: Record<string, string> = {
  high: 'bg-red-500',
  medium: 'bg-yellow-500',
  low: 'bg-green-500',
}

const priorityLabels: Record<string, string> = {
  high: 'Needs Improvement',
  medium: 'Developing',
  low: 'Strong',
}

const priorityTextColors: Record<string, string> = {
  high: 'text-red-400',
  medium: 'text-yellow-400',
  low: 'text-green-400',
}

const priorityBgColors: Record<string, string> = {
  high: 'bg-red-900/30',
  medium: 'bg-yellow-900/30',
  low: 'bg-green-900/30',
}

export default function SkillGapCard({ gaps }: SkillGapCardProps) {
  if (gaps.length === 0) {
    return (
      <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 text-center text-dark-400">
        No skill gap data available
      </div>
    )
  }

  const sortedGaps = [...gaps].sort((a, b) => {
    const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 }
    return (priorityOrder[a.priority] || 2) - (priorityOrder[b.priority] || 2)
  })

  return (
    <div className="space-y-3">
      {sortedGaps.map((gap) => (
        <div key={gap.skill} className="bg-dark-900 rounded-xl border border-dark-800 p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-white">{gap.skill}</span>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${priorityBgColors[gap.priority] || 'bg-dark-600'} ${priorityTextColors[gap.priority] || 'text-dark-300'}`}>
                {priorityLabels[gap.priority] || gap.priority}
              </span>
              <span className="text-xs text-dark-400">Gap: {gap.gap}%</span>
            </div>
          </div>
          <div className="relative h-2 bg-dark-700 rounded-full overflow-hidden mb-1">
            <div
              className="absolute left-0 top-0 h-full bg-primary-500 rounded-full"
              style={{ width: `${gap.current_level}%` }}
            />
            <div
              className="absolute left-0 top-0 h-full border-r-2 border-dashed border-yellow-400"
              style={{ left: `${gap.required_level}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-dark-400">
            <span>Current: {gap.current_level}%</span>
            <span>Required: {gap.required_level}%</span>
          </div>
        </div>
      ))}
    </div>
  )
}
