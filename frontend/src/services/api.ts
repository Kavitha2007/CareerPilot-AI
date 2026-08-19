import axios from 'axios';
import type { StudentInput, FinalAnalysis, User, ResumeParseResult, QuizQuestion, SkillQuizResult } from '../types';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 120000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function registerUser(data: { full_name: string; email: string; password: string; phone?: string }): Promise<User> {
  const response = await api.post<User>('/api/auth/register', data);
  return response.data;
}

export async function loginUser(data: { email: string; password: string }): Promise<{ access_token: string }> {
  const response = await api.post<{ access_token: string }>('/api/auth/login', data);
  return response.data;
}

export async function getMe(): Promise<User> {
  const response = await api.get<User>('/api/auth/me');
  return response.data;
}

export async function uploadResume(file: File): Promise<{ resume_text: string; parsed_data: ResumeParseResult | null }> {
  const formData = new FormData();
  formData.append('file', file);
  const response = await api.post<{ resume_text: string; parsed_data: ResumeParseResult | null }>('/api/upload-resume', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 60000,
  });
  return response.data;
}

export async function analyzeStudent(input: StudentInput): Promise<FinalAnalysis> {
  const response = await api.post<FinalAnalysis>('/api/analyze', input);
  return response.data;
}

export async function healthCheck(): Promise<{ status: string }> {
  const response = await api.get('/api/health');
  return response.data;
}

export async function getAnalysisHistory(): Promise<Array<{ id: number; name: string; career_goal: string; readiness_score: number; created_at: string }>> {
  const response = await api.get('/api/history');
  return response.data;
}

export async function generateQuiz(skills: string[], careerGoal: string = '', numQuestions: number = 3): Promise<{ questions: QuizQuestion[]; total_skills: number; skill_names: string[] }> {
  const response = await api.post('/api/quiz/generate', {
    skills,
    career_goal: careerGoal,
    num_questions: numQuestions,
  }, { timeout: 60000 });
  return response.data;
}

export async function submitQuiz(answers: { question_id: number; selected_answer: number }[]): Promise<{ results: SkillQuizResult[]; overall_score: number; overall_level: number; skills_assessed: number }> {
  const response = await api.post('/api/quiz/submit', { answers }, { timeout: 30000 });
  return response.data;
}
