import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
} from 'recharts'

interface SkillChartProps {
  currentSkills: Array<{ name: string; current_level: number; required_level: number }>
}

export default function SkillChart({ currentSkills }: SkillChartProps) {
  const data = currentSkills.map((s) => ({
    skill: s.name,
    current: s.current_level,
    required: s.required_level,
  }))

  if (data.length === 0) {
    return (
      <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 text-center text-dark-400">
        No skill data available
      </div>
    )
  }

  return (
    <div className="bg-dark-900 rounded-xl border border-dark-800 p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Skills Radar</h3>
      <ResponsiveContainer width="100%" height={350}>
        <RadarChart data={data}>
          <PolarGrid stroke="#334155" />
          <PolarAngleAxis dataKey="skill" tick={{ fill: '#94a3b8', fontSize: 12 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
          <Radar name="Current" dataKey="current" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
          <Radar name="Required" dataKey="required" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.1} />
          <Legend wrapperStyle={{ color: '#94a3b8' }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  )
}
