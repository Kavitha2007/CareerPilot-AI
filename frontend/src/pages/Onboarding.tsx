import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import type { SkillLevel, QuizQuestion, SkillQuizResult } from '../types'
import { analyzeStudent, uploadResume, generateQuiz } from '../services/api'
import { saveQuizResults } from '../utils/quizScores'
import LoadingAgents from '../components/LoadingAgents'
import QuizAssessment from '../components/QuizAssessment'
import { useAuth } from '../context/AuthContext'

interface Step {
  title: string
  description: string
}

const steps: Step[] = [
  { title: 'Resume Upload', description: 'Upload your resume to extract skills' },
  { title: 'Skill Assessment', description: 'Answer quiz questions to verify your proficiency' },
  { title: 'Personal Information', description: 'Tell us about yourself' },
  { title: 'Education', description: 'Your educational background' },
  { title: 'Experience & Projects', description: 'Your experience and projects' },
  { title: 'Interests', description: 'Areas you are interested in' },
  { title: 'Career Goal', description: 'Your target career role' },
]

export default function Onboarding() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [currentStep, setCurrentStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [agentStatus, setAgentStatus] = useState<Record<string, string>>({})
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    name: user?.full_name || '',
    education: '',
    degree: '',
    year: 1,
    experience: 'Beginner',
    interests: [] as string[],
    skills: [] as SkillLevel[],
    projects: [] as string[],
    certifications: [] as string[],
    career_goal: '',
    resume_text: '' as string,
  })

  const [uploading, setUploading] = useState(false)
  const [resumeName, setResumeName] = useState('')
  const [parsedSummary, setParsedSummary] = useState('')
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([])
  const [quizGenerating, setQuizGenerating] = useState(false)
  const [quizResults, setQuizResults] = useState<SkillQuizResult[] | null>(null)
  const [extractedSkills, setExtractedSkills] = useState<string[]>([])

  const [newProject, setNewProject] = useState('')
  const [newInterest, setNewInterest] = useState('')
  const [newCert, setNewCert] = useState('')

  const updateForm = (field: string, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const addProject = () => {
    if (newProject.trim()) {
      updateForm('projects', [...form.projects, newProject.trim()])
      setNewProject('')
    }
  }

  const addInterest = () => {
    if (newInterest.trim()) {
      updateForm('interests', [...form.interests, newInterest.trim()])
      setNewInterest('')
    }
  }

  const addCert = () => {
    if (newCert.trim()) {
      updateForm('certifications', [...form.certifications, newCert.trim()])
      setNewCert('')
    }
  }

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const result = await uploadResume(file)
      setResumeName(file.name)
      updateForm('resume_text', result.resume_text)

      if (result.parsed_data) {
        const pd = result.parsed_data
        if (pd.name) updateForm('name', pd.name)
        if (pd.education) updateForm('education', pd.education)
        if (pd.degree) updateForm('degree', pd.degree)
        if (pd.year && pd.year > 0) updateForm('year', pd.year)
        if (pd.experience) updateForm('experience', pd.experience)
        if (pd.interests && pd.interests.length > 0) updateForm('interests', pd.interests)
        if (pd.projects && pd.projects.length > 0) updateForm('projects', pd.projects)
        if (pd.certifications && pd.certifications.length > 0) updateForm('certifications', pd.certifications)
        if (pd.career_goal) updateForm('career_goal', pd.career_goal)
        if (pd.summary) setParsedSummary(pd.summary)

        if (pd.skills && pd.skills.length > 0) {
          const skillNames = pd.skills.map((s) => s.name)
          setExtractedSkills(skillNames)
          setForm((prev) => ({ ...prev, skills: pd.skills }))
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to upload resume')
    } finally {
      setUploading(false)
    }
  }

  const handleGenerateQuiz = async () => {
    if (extractedSkills.length === 0) {
      setError('No skills found in resume. Please add skills manually.')
      return
    }
    setQuizGenerating(true)
    setError('')
    try {
      const result = await generateQuiz(extractedSkills, form.career_goal, 3)
      setQuizQuestions(result.questions)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to generate quiz')
    } finally {
      setQuizGenerating(false)
    }
  }

  const handleQuizComplete = (results: SkillQuizResult[], skillLevels: { name: string; level: number }[]) => {
    setQuizResults(results)
    setForm((prev) => ({ ...prev, skills: skillLevels }))
    saveQuizResults(results)
    window.dispatchEvent(new Event('quiz-scores-updated'))
  }

  const validateStep = (): boolean => {
    switch (currentStep) {
      case 0:
        return true
      case 1:
        return quizResults !== null || extractedSkills.length === 0
      case 2:
        return form.name.trim().length > 0
      case 3:
        return form.education.trim().length > 0 && form.degree.trim().length > 0
      case 4:
        return true
      case 5:
        return form.interests.length > 0
      case 6:
        return form.career_goal.trim().length > 0
      default:
        return true
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError('')

    try {
      setAgentStatus({ profile: 'running', skill_gap: 'pending', career: 'pending', learning: 'pending' })

      const result = await analyzeStudent(form)

      setAgentStatus(result.agent_status || {})
      localStorage.setItem('analysis_result', JSON.stringify(result))

      await new Promise((r) => setTimeout(r, 800))
      navigate('/dashboard')
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Analysis failed. Please try again.')
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 flex items-center justify-center p-8">
        <LoadingAgents status={agentStatus} />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-dark-950 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Career Assessment</h1>
          <p className="text-sm text-dark-400 mt-1">Step {currentStep + 1} of {steps.length}: {steps[currentStep].description}</p>
        </div>

        <div className="flex gap-1 mb-8">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i <= currentStep ? 'bg-primary-500' : 'bg-dark-800'
              }`}
            />
          ))}
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-800 rounded-lg text-sm text-red-400">
            {error}
          </div>
        )}

        <div className="bg-dark-900 rounded-xl border border-dark-800 p-6 mb-6">
          {currentStep === 0 && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-600/10 flex items-center justify-center">
                  <svg className="w-8 h-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">Upload Your Resume</h3>
                <p className="text-sm text-dark-400 mb-6">Upload a PDF resume and our AI will extract your skills for assessment.</p>
              </div>

              <label className="block cursor-pointer">
                <div className="border-2 border-dashed border-dark-600 hover:border-primary-500 rounded-xl p-8 text-center transition-colors">
                  {uploading ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                      <span className="text-sm text-dark-400">AI is analyzing your resume...</span>
                    </div>
                  ) : resumeName ? (
                    <div className="flex flex-col items-center gap-2">
                      <svg className="w-8 h-8 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-sm text-white font-medium">{resumeName}</span>
                      <span className="text-xs text-green-400">Skills extracted successfully</span>
                      {parsedSummary && (
                        <p className="text-xs text-dark-300 mt-2 max-w-md">{parsedSummary}</p>
                      )}
                      {extractedSkills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2 justify-center">
                          {extractedSkills.map((skill) => (
                            <span key={skill} className="text-xs px-2 py-0.5 bg-primary-600/20 text-primary-400 rounded-full">
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2">
                      <svg className="w-8 h-8 text-dark-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      <span className="text-sm text-dark-300">Click to upload PDF resume</span>
                      <span className="text-xs text-dark-500">Max 5MB - Skills will be extracted for assessment</span>
                    </div>
                  )}
                </div>
                <input type="file" accept=".pdf" className="hidden" onChange={handleResumeUpload} disabled={uploading} />
              </label>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-4">
              {quizQuestions.length === 0 ? (
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary-600/10 flex items-center justify-center">
                    <svg className="w-8 h-8 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Skill Assessment Quiz</h3>
                  <p className="text-sm text-dark-400 mb-6">
                    {extractedSkills.length > 0
                      ? `We found ${extractedSkills.length} skills in your resume. Take a quick quiz to verify your proficiency.`
                      : 'Upload a resume first to extract skills for assessment, or skip to add skills manually.'}
                  </p>

                  {extractedSkills.length > 0 && (
                    <div className="mb-6">
                      <p className="text-xs text-dark-400 mb-2">Skills to assess:</p>
                      <div className="flex flex-wrap gap-2 justify-center">
                        {extractedSkills.map((skill) => (
                          <span key={skill} className="text-xs px-3 py-1 bg-dark-800 text-dark-300 rounded-full">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {quizGenerating ? (
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin" />
                      <span className="text-sm text-dark-400">Generating assessment questions...</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleGenerateQuiz}
                      disabled={extractedSkills.length === 0}
                      className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Start Assessment Quiz
                    </button>
                  )}
                </div>
              ) : (
                <QuizAssessment
                  questions={quizQuestions}
                  onComplete={handleQuizComplete}
                  onBack={() => {
                    setQuizQuestions([])
                    setQuizResults(null)
                  }}
                />
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateForm('name', e.target.value)}
                  className="w-full px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
                  placeholder="Enter your name"
                />
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">Education Level</label>
                <select
                  value={form.education}
                  onChange={(e) => updateForm('education', e.target.value)}
                  className="w-full px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
                >
                  <option value="">Select education level</option>
                  <option value="High School">High School</option>
                  <option value="Associate">Associate Degree</option>
                  <option value="B.Tech">B.Tech</option>
                  <option value="B.Sc">B.Sc</option>
                  <option value="B.A">B.A</option>
                  <option value="M.Tech">M.Tech</option>
                  <option value="M.Sc">M.Sc</option>
                  <option value="MBA">MBA</option>
                  <option value="PhD">PhD</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">Degree / Major</label>
                <input
                  type="text"
                  value={form.degree}
                  onChange={(e) => updateForm('degree', e.target.value)}
                  className="w-full px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
                  placeholder="e.g., Computer Science"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">Year of Study</label>
                <select
                  value={form.year}
                  onChange={(e) => updateForm('year', parseInt(e.target.value))}
                  className="w-full px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
                >
                  {[1, 2, 3, 4, 5].map((y) => (
                    <option key={y} value={y}>Year {y}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">Experience Level</label>
                <select
                  value={form.experience}
                  onChange={(e) => updateForm('experience', e.target.value)}
                  className="w-full px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">Projects</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newProject}
                    onChange={(e) => setNewProject(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
                    placeholder="Describe a project"
                    onKeyDown={(e) => e.key === 'Enter' && addProject()}
                  />
                  <button onClick={addProject} className="px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded-lg">Add</button>
                </div>
                {form.projects.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {form.projects.map((p, i) => (
                      <div key={i} className="flex items-center justify-between bg-dark-800 px-3 py-2 rounded-lg">
                        <span className="text-sm text-white">{p}</span>
                        <button onClick={() => updateForm('projects', form.projects.filter((_, j) => j !== i))} className="text-dark-500 hover:text-red-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">Certifications (optional)</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCert}
                    onChange={(e) => setNewCert(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
                    placeholder="Certification name"
                    onKeyDown={(e) => e.key === 'Enter' && addCert()}
                  />
                  <button onClick={addCert} className="px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded-lg">Add</button>
                </div>
                {form.certifications.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {form.certifications.map((c, i) => (
                      <div key={i} className="flex items-center justify-between bg-dark-800 px-3 py-2 rounded-lg">
                        <span className="text-sm text-white">{c}</span>
                        <button onClick={() => updateForm('certifications', form.certifications.filter((_, j) => j !== i))} className="text-dark-500 hover:text-red-400">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {currentStep === 5 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">Interests</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    className="flex-1 px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
                    placeholder="e.g., Machine Learning"
                    onKeyDown={(e) => e.key === 'Enter' && addInterest()}
                  />
                  <button onClick={addInterest} className="px-3 py-2 bg-primary-600 hover:bg-primary-700 text-white text-sm rounded-lg">Add</button>
                </div>
                {form.interests.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.interests.map((interest, i) => (
                      <span key={i} className="flex items-center gap-1 px-3 py-1 bg-primary-600/20 text-primary-400 rounded-full text-sm">
                        {interest}
                        <button onClick={() => updateForm('interests', form.interests.filter((_, j) => j !== i))} className="hover:text-white">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {currentStep === 6 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-dark-300 mb-1">Career Goal</label>
                <input
                  type="text"
                  value={form.career_goal}
                  onChange={(e) => updateForm('career_goal', e.target.value)}
                  className="w-full px-4 py-2.5 bg-dark-800 border border-dark-700 rounded-lg text-white text-sm focus:outline-none focus:border-primary-500"
                  placeholder="e.g., Machine Learning Engineer"
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between">
          <button
            onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
            disabled={currentStep === 0}
            className="px-6 py-2.5 bg-dark-800 hover:bg-dark-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Back
          </button>
          {currentStep < steps.length - 1 ? (
            <button
              onClick={() => setCurrentStep((prev) => prev + 1)}
              disabled={!validateStep()}
              className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={!validateStep()}
              className="px-6 py-2.5 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Analyze My Career Path
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
