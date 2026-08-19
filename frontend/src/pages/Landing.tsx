import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'

export default function Landing() {
  return (
    <div className="min-h-screen bg-dark-950">
      <Navbar />

      <main className="pt-20">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl sm:text-6xl font-bold text-white mb-6 leading-tight">
              CareerPilot <span className="text-primary-400">AI</span>
            </h1>
            <p className="text-xl text-dark-300 mb-4">
              Turn your skills into a career-ready roadmap.
            </p>
            <p className="text-base text-dark-400 mb-8 max-w-2xl mx-auto">
              AI-powered career guidance that understands your profile, identifies your skill gaps,
              recommends career paths, and builds a personalized learning journey.
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link
                to="/register"
                className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
              >
                Start Assessment
              </Link>
              <button
                onClick={() => {
                  localStorage.setItem('demo_mode', 'true')
                  window.location.href = '/onboarding'
                }}
                className="px-6 py-3 bg-dark-800 hover:bg-dark-700 text-white font-medium rounded-lg border border-dark-700 transition-colors"
              >
                View Demo
              </button>
            </div>
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-white text-center mb-12">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: '1', title: 'Share Your Profile', desc: 'Tell us about your education, skills, interests, and career goals.' },
              { step: '2', title: 'AI Analyzes', desc: 'Four specialized AI agents work together to understand your profile and identify gaps.' },
              { step: '3', title: 'Get Recommendations', desc: 'Receive personalized career recommendations matched to your skills and interests.' },
              { step: '4', title: 'Follow Your Roadmap', desc: 'Get a week-by-week learning plan designed to make you career-ready.' },
            ].map((item) => (
              <div key={item.step} className="bg-dark-900 rounded-xl border border-dark-800 p-6">
                <div className="w-10 h-10 rounded-full bg-primary-600/20 text-primary-400 flex items-center justify-center font-bold text-lg mb-4">
                  {item.step}
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-sm text-dark-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-white text-center mb-12">Four AI Agents Working Together</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { name: 'Profile Agent', desc: 'Analyzes and normalizes your background, education, skills, and career goals into a structured profile.', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
              { name: 'Skill Gap Agent', desc: 'Compares your current capabilities against industry requirements and identifies priority gaps.', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
              { name: 'Career Agent', desc: 'Recommends suitable career paths based on your profile, skills, and market outlook.', icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
              { name: 'Learning Agent', desc: 'Creates a personalized week-by-week roadmap to close your skill gaps and build portfolio.', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
            ].map((agent) => (
              <div key={agent.name} className="bg-dark-900 rounded-xl border border-dark-800 p-6 flex gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-600/10 flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={agent.icon} />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white mb-1">{agent.name}</h3>
                  <p className="text-sm text-dark-400">{agent.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="bg-dark-900 rounded-xl border border-dark-800 p-8 text-center">
            <h2 className="text-2xl font-bold text-white mb-4">Ready to Find Your Career Path?</h2>
            <p className="text-dark-400 mb-6 max-w-xl mx-auto">
              Get a complete career analysis in minutes. Powered by four specialized AI agents working together.
            </p>
            <Link
              to="/register"
              className="inline-block px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors"
            >
              Get Started
            </Link>
          </div>
        </section>

        <footer className="border-t border-dark-800 py-8 mt-16">
          <div className="max-w-7xl mx-auto px-4 text-center text-sm text-dark-500">
            CareerPilot AI - AI-powered career guidance platform
          </div>
        </footer>
      </main>
    </div>
  )
}
