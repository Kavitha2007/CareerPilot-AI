import type { SkillQuizResult } from '../types'

const STORAGE_KEY = 'quiz_scores'

export interface StoredQuizScore {
  skill: string
  level: number
  percentage: number
  correct: number
  total: number
  assessed_at: string
  difficulty_breakdown: Record<string, { correct: number; total: number }>
}

export function getQuizScores(): StoredQuizScore[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw)
  } catch {
    return []
  }
}

export function getLatestQuizScores(): Map<string, StoredQuizScore> {
  const scores = getQuizScores()
  const latest = new Map<string, StoredQuizScore>()
  for (const s of scores) {
    const existing = latest.get(s.skill)
    if (!existing || new Date(s.assessed_at) > new Date(existing.assessed_at)) {
      latest.set(s.skill, s)
    }
  }
  return latest
}

export function saveQuizResults(results: SkillQuizResult[]) {
  const existing = getQuizScores()
  const now = new Date().toISOString()
  for (const r of results) {
    existing.push({
      skill: r.skill,
      level: r.level,
      percentage: r.percentage,
      correct: r.correct,
      total: r.total,
      assessed_at: now,
      difficulty_breakdown: r.difficulty_breakdown,
    })
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existing))
}

export function clearQuizScores() {
  localStorage.removeItem(STORAGE_KEY)
}

export function getLastAssessmentTime(): string | null {
  const scores = getQuizScores()
  if (scores.length === 0) return null
  const latest = scores.reduce((a, b) =>
    new Date(a.assessed_at) > new Date(b.assessed_at) ? a : b
  )
  return latest.assessed_at
}

export function getTotalAssessments(): number {
  const scores = getQuizScores()
  const uniqueDates = new Set(scores.map(s => s.assessed_at))
  return uniqueDates.size
}
