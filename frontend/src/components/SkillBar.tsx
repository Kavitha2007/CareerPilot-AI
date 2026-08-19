interface SkillBarProps {
  name: string
  current: number
  required?: number
  assessed?: boolean
  assessedAt?: string
  color?: 'blue' | 'green' | 'yellow' | 'red'
}

const barColors = {
  blue: 'bg-primary-500',
  green: 'bg-green-500',
  yellow: 'bg-yellow-500',
  red: 'bg-red-500',
}

export default function SkillBar({ name, current, required, assessed, assessedAt, color = 'blue' }: SkillBarProps) {
  const displayLevel = Math.max(0, Math.min(100, current))

  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-white w-28 truncate flex-shrink-0">{name}</span>
      <div className="flex-1 relative h-2.5 bg-dark-700 rounded-full overflow-visible">
        <div
          className={`absolute left-0 top-0 h-full rounded-full transition-all duration-500 ${barColors[color]}`}
          style={{ width: `${displayLevel}%` }}
        />
        {required !== undefined && required > 0 && (
          <div
            className="absolute top-0 h-full w-0.5 bg-yellow-400/70"
            style={{ left: `${Math.min(required, 100)}%` }}
            title={`Required: ${required}%`}
          />
        )}
      </div>
      <div className="flex items-center gap-1.5 w-20 flex-shrink-0 justify-end">
        <span className="text-xs text-dark-400">{displayLevel}%</span>
        {assessed && (
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 flex-shrink-0" title={assessedAt ? `Assessed ${new Date(assessedAt).toLocaleDateString()}` : 'Assessed'} />
        )}
      </div>
    </div>
  )
}
