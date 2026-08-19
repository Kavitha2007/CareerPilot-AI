import { useState, useEffect } from 'react'
import type { LearningWeek } from '../types'

interface RoadmapTimelineProps {
  weeks: LearningWeek[]
}

const difficultyColors: Record<string, string> = {
  Beginner: 'bg-green-900/30 text-green-400',
  Intermediate: 'bg-yellow-900/30 text-yellow-400',
  Advanced: 'bg-red-900/30 text-red-400',
}

const resourceTypeIcons: Record<string, string> = {
  course: 'M12 14l9-5-9-5-9 5 9 5z M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z',
  documentation: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
  tutorial: 'M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z',
  book: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
  practice: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
}

export default function RoadmapTimeline({ weeks }: RoadmapTimelineProps) {
  const [completed, setCompleted] = useState<Record<number, boolean>>({})

  useEffect(() => {
    const saved = localStorage.getItem('roadmap_progress')
    if (saved) {
      try {
        setCompleted(JSON.parse(saved))
      } catch {}
    }
  }, [])

  const toggleComplete = (week: number) => {
    const updated = { ...completed, [week]: !completed[week] }
    setCompleted(updated)
    localStorage.setItem('roadmap_progress', JSON.stringify(updated))
  }

  const completedCount = Object.values(completed).filter(Boolean).length
  const progress = weeks.length > 0 ? (completedCount / weeks.length) * 100 : 0

  return (
    <div className="space-y-6">
      <div className="bg-dark-900 rounded-xl border border-dark-800 p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-dark-300">Overall Progress</span>
          <span className="text-sm font-medium text-white">{completedCount}/{weeks.length} weeks</span>
        </div>
        <div className="h-2 bg-dark-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-500 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="relative">
        <div className="absolute left-6 top-0 bottom-0 w-px bg-dark-700" />
        <div className="space-y-6">
          {weeks.map((week) => (
            <div key={week.week} className="relative pl-14">
              <div
                className={`absolute left-4 w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 ${
                  completed[week.week]
                    ? 'bg-green-500 border-green-500'
                    : 'bg-dark-900 border-dark-600'
                }`}
              >
                {completed[week.week] && (
                  <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>

              <div className="bg-dark-900 rounded-xl border border-dark-800 p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <span className="text-xs font-medium text-primary-400">Week {week.week}</span>
                    <h3 className="text-base font-semibold text-white mt-1">{week.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {week.estimated_hours > 0 && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-dark-800 text-dark-300">
                        {week.estimated_hours}h
                      </span>
                    )}
                    {week.difficulty && (
                      <span className={`text-xs px-2 py-0.5 rounded-full ${difficultyColors[week.difficulty] || 'bg-dark-800 text-dark-300'}`}>
                        {week.difficulty}
                      </span>
                    )}
                    <button
                      onClick={() => toggleComplete(week.week)}
                      className={`px-3 py-1 text-xs rounded-lg font-medium transition-colors ${
                        completed[week.week]
                          ? 'bg-green-900/30 text-green-400'
                          : 'bg-dark-800 text-dark-400 hover:text-white'
                      }`}
                    >
                      {completed[week.week] ? 'Completed' : 'Mark Complete'}
                    </button>
                  </div>
                </div>

                {week.topics.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-dark-400 mb-1">Topics</p>
                    <div className="flex flex-wrap gap-1">
                      {week.topics.map((topic) => (
                        <span key={topic} className="px-2 py-0.5 text-xs bg-dark-800 text-dark-300 rounded">
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {week.exercises.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-dark-400 mb-1">Exercises</p>
                    <ul className="text-xs text-dark-300 space-y-1">
                      {week.exercises.map((ex) => (
                        <li key={ex} className="flex items-start gap-1.5">
                          <span className="text-primary-400 mt-0.5">&#8226;</span>
                          {ex}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {week.project && (
                  <div className="mb-3 p-3 bg-dark-800/50 rounded-lg">
                    <p className="text-xs font-medium text-dark-400 mb-1">Project</p>
                    <p className="text-xs text-dark-300">{week.project}</p>
                  </div>
                )}

                {week.resources && week.resources.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-medium text-dark-400 mb-2">Learning Resources</p>
                    <div className="space-y-2">
                      {week.resources.map((resource, i) => (
                        <div key={i} className="flex items-start gap-2 p-2 bg-dark-800/50 rounded-lg">
                          <svg className="w-4 h-4 text-primary-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={resourceTypeIcons[resource.type] || resourceTypeIcons.course} />
                          </svg>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-medium text-white">{resource.title}</p>
                              <span className="text-xs px-1.5 py-0.5 bg-dark-700 text-dark-400 rounded">
                                {resource.type}
                              </span>
                            </div>
                            {resource.description && (
                              <p className="text-xs text-dark-400 mt-0.5">{resource.description}</p>
                            )}
                            {resource.url && (
                              <a
                                href={resource.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-primary-400 hover:text-primary-300 mt-0.5 inline-block"
                                onClick={(e) => e.stopPropagation()}
                              >
                                View Resource &rarr;
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-4 text-xs text-dark-400">
                  <span><span className="font-medium">Milestone:</span> {week.milestone}</span>
                </div>
                <p className="text-xs text-dark-400 mt-1">
                  <span className="font-medium">Outcome:</span> {week.expected_outcome}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
