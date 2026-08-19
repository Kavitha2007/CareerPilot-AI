export interface User {
  id: number;
  full_name: string;
  email: string;
  phone: string | null;
}

export interface SkillLevel {
  name: string;
  level: number;
}

export interface StudentInput {
  name: string;
  education: string;
  degree: string;
  year: number;
  experience: string;
  interests: string[];
  skills: SkillLevel[];
  projects: string[];
  certifications: string[];
  career_goal: string;
  resume_text?: string;
}

export interface SkillInfo {
  name: string;
  level: number;
}

export interface ProfileResult {
  summary: string;
  education: string;
  experience_level: string;
  interests: string[];
  skills: SkillInfo[];
  projects: string[];
  career_goal: string;
  profile_strengths: string[];
}

export interface SkillGapItem {
  skill: string;
  current_level: number;
  required_level: number;
  gap: number;
  priority: string;
}

export interface SkillToAcquire {
  skill: string;
  description: string;
  why_needed: string;
  difficulty: string;
  estimated_hours: number;
  resources: string[];
}

export interface SkillAnalysis {
  readiness_score: number;
  strengths: string[];
  skill_gaps: SkillGapItem[];
  skills_to_acquire: SkillToAcquire[];
  recommendations: string[];
  covered_skills: string[];
  total_required: number;
}

export interface CareerGuideline {
  step: number;
  title: string;
  description: string;
  timeline: string;
  focus_areas: string[];
}

export interface CareerRecommendation {
  title: string;
  match_percentage: number;
  reason: string;
  required_skills: string[];
  student_matching_skills: string[];
  missing_skills: string[];
  career_outlook: string;
  recommended: boolean;
  salary_range: string;
  industry_demand: string;
  career_guidelines: CareerGuideline[];
}

export interface LearningResource {
  title: string;
  type: string;
  url: string;
  description: string;
}

export interface LearningWeek {
  week: number;
  title: string;
  topics: string[];
  exercises: string[];
  project: string;
  milestone: string;
  expected_outcome: string;
  estimated_hours: number;
  difficulty: string;
  resources: LearningResource[];
}

export interface LearningRoadmap {
  duration: string;
  weekly_goals: LearningWeek[];
  overall_outcome: string;
  total_estimated_hours: number;
}

export interface FinalAnalysis {
  profile: ProfileResult | null;
  skill_analysis: SkillAnalysis | null;
  career_recommendations: CareerRecommendation[];
  selected_career: CareerRecommendation | null;
  learning_roadmap: LearningRoadmap | null;
  agent_status: Record<string, string>;
  errors: string[];
}

export interface ResumeParseResult {
  name: string;
  education: string;
  degree: string;
  year: number;
  experience: string;
  interests: string[];
  skills: SkillLevel[];
  projects: string[];
  certifications: string[];
  career_goal: string;
  summary: string;
}

export interface QuizQuestion {
  id: number;
  skill: string;
  question: string;
  options: string[];
  correct_answer: number;
  difficulty: string;
  explanation: string;
}

export interface SkillQuizResult {
  skill: string;
  correct: number;
  total: number;
  percentage: number;
  level: number;
  difficulty_breakdown: Record<string, { correct: number; total: number }>;
}
