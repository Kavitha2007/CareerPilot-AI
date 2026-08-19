import { useState, useEffect } from 'react'

const agents = [
  { key: 'profile', label: 'Profile Agent', description: 'Understanding your background...' },
  { key: 'skill_gap', label: 'Skill Gap Agent', description: 'Analyzing your current skills...' },
  { key: 'career', label: 'Career Agent', description: 'Finding suitable career paths...' },
  { key: 'learning', label: 'Learning Agent', description: 'Building your personalized roadmap...' },
]

interface LoadingAgentsProps {
  status: Record<string, string>
}

export default function LoadingAgents({ status }: LoadingAgentsProps) {
  return (
    <div className="max-w-md mx-auto space-y-4">
      <h2 className="text-xl font-semibold text-white text-center mb-6">
        AI Agents at Work
      </h2>
      {agents.map((agent, index) => {
        const agentStatus = status[agent.key] || 'pending'
        const isRunning = agentStatus === 'running'
        const isCompleted = agentStatus === 'completed'
        const isError = agentStatus === 'error'

        return (
          <div
            key={agent.key}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
              isCompleted
                ? 'bg-green-900/10 border-green-800/50'
                : isRunning
                ? 'bg-primary-900/10 border-primary-800/50 animate-pulse'
                : isError
                ? 'bg-red-900/10 border-red-800/50'
                : 'bg-dark-900 border-dark-800'
            }`}
          >
            <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
              isCompleted
                ? 'bg-green-500/20 text-green-400'
                : isRunning
                ? 'bg-primary-500/20 text-primary-400'
                : isError
                ? 'bg-red-500/20 text-red-400'
                : 'bg-dark-800 text-dark-500'
            }`}>
              {isCompleted ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : isRunning ? (
                <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : isError ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              )}
            </div>
            <div>
              <p className={`text-sm font-medium ${
                isCompleted ? 'text-green-400' : isRunning ? 'text-primary-400' : isError ? 'text-red-400' : 'text-dark-400'
              }`}>
                {agent.label}
              </p>
              <p className="text-xs text-dark-400">
                {isCompleted ? 'Complete' : isRunning ? agent.description : isError ? 'Error occurred' : 'Waiting...'}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
