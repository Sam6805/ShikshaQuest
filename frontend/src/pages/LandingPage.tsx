import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { LanguageSwitcher } from '../components/layout/LanguageSwitcher'
import { useTheme } from '../app/providers/ThemeProvider'
import { useAuth } from '../features/auth/authContext'

const features = [
  {
    icon: '📱',
    title: 'Offline-first',
    desc: 'Cache lessons, attempt quizzes offline, auto-sync when back online.',
  },
  {
    icon: '🎮',
    title: 'Gamified',
    desc: 'XP, coins, streaks, badges, leaderboards — learning feels like a game.',
  },
  {
    icon: '🌐',
    title: 'Multilingual',
    desc: 'Full support for English, हिन्दी, and मराठी.',
  },
  {
    icon: '👩‍🏫',
    title: 'Teacher insights',
    desc: 'Progress tracking, weak topic analysis, and downloadable reports.',
  },
]

export function LandingPage() {
  const { t } = useTranslation()
  const { theme, toggle } = useTheme()
  const { user } = useAuth()

  return (
    <div className="min-h-dvh bg-slate-50 dark:bg-slate-950 flex flex-col">
      {/* ── Navbar ── */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-quest-600 text-lg text-white shadow">
              🚀
            </div>
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white">
                {t('appName')}
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">Rural STEM Learning</div>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <button
              className="btn-ghost px-2 py-2 text-base"
              onClick={toggle}
              aria-label={t('darkMode')}
            >
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            {user ? (
              <Link className="btn-primary" to="/dashboard">
                {t('nav_dashboard')}
              </Link>
            ) : (
              <>
                <Link className="btn-ghost hidden sm:inline-flex" to="/login">
                  {t('login')}
                </Link>
                <Link className="btn-primary" to="/register">
                  {t('register')}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ── Hero ── */}
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-14 md:py-20">
          <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
            <div>
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-quest-50 px-3 py-1 text-xs font-semibold text-quest-700 ring-1 ring-quest-200 dark:bg-quest-950/40 dark:text-quest-300 dark:ring-quest-800">
                  🏆 Free for rural schools
                </span>
                <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 dark:text-white md:text-5xl">
                  STEM learning that works{' '}
                  <span className="text-quest-600">even offline</span>
                </h1>
                <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
                  Gamified quizzes, missions & mini-games built for low-cost Android phones and weak internet — in English, Hindi & Marathi.
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="mt-7 flex flex-wrap gap-3"
              >
                <Link
                  className="btn-primary px-6 py-2.5 text-base shadow-lg shadow-quest-500/20"
                  to="/register"
                >
                  🚀 {t('register')}
                </Link>
                <Link className="btn-ghost px-6 py-2.5 text-base" to="/login">
                  {t('login')}
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.25 }}
                className="mt-8 flex flex-wrap gap-6 text-sm text-slate-500 dark:text-slate-400"
              >
                {[
                  { v: '500+', l: 'Quiz questions' },
                  { v: '3', l: 'Languages' },
                  { v: '2G', l: 'Works on 2G' },
                  { v: 'PWA', l: 'Installable app' },
                ].map((s) => (
                  <div key={s.l}>
                    <span className="text-xl font-extrabold text-slate-900 dark:text-white">
                      {s.v}
                    </span>{' '}
                    {s.l}
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.15 }}
            >
              <div className="rounded-2xl bg-white p-1.5 shadow-2xl ring-1 ring-slate-900/5 dark:bg-slate-900 dark:ring-slate-700">
                <div className="rounded-xl bg-gradient-to-br from-quest-500 to-purple-500 p-6 text-white">
                  <div className="text-xs font-semibold uppercase tracking-widest opacity-80">
                    Today's Quest
                  </div>
                  <div className="mt-1.5 text-2xl font-extrabold">Unlock the "Math Maze"</div>
                  <div className="mt-2 text-sm leading-relaxed opacity-90">
                    Solve 5 quick puzzles. Earn 40 XP + 15 coins. Keep your streak alive!
                  </div>
                  <div className="mt-4 flex gap-2">
                    {['+40 XP', '+15 Coins', 'Streak +1'].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-1.5 grid grid-cols-3 gap-1.5 px-1 pb-1">
                  {[
                    { icon: '⚡', label: 'XP', value: '1,240' },
                    { icon: '🪙', label: 'Coins', value: '380' },
                    { icon: '🔥', label: 'Streak', value: '7 days' },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="flex flex-col items-center rounded-lg bg-slate-50 py-3 dark:bg-slate-800"
                    >
                      <span className="text-xl">{s.icon}</span>
                      <span className="mt-0.5 text-base font-extrabold text-slate-900 dark:text-white">
                        {s.value}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-slate-400 dark:text-slate-500">
                Install as a PWA for the best offline experience
              </p>
            </motion.div>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="text-center text-2xl font-extrabold text-slate-900 dark:text-white">
              Built for India's rural classrooms
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="rounded-2xl bg-slate-50 p-5 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700"
                >
                  <div className="text-3xl">{f.icon}</div>
                  <div className="mt-3 font-bold text-slate-900 dark:text-white">{f.title}</div>
                  <div className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {f.desc}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="mx-auto max-w-6xl px-4 py-14 text-center">
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Ready to start your learning quest?
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Join thousands of students across rural India learning STEM the fun way.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              className="btn-primary px-8 py-3 text-base shadow-lg shadow-quest-500/20"
              to="/register"
            >
              🚀 Create free account
            </Link>
            <Link className="btn-ghost px-8 py-3 text-base" to="/login">
              Already have an account? Log in
            </Link>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-400 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-500">
        Made with ❤️ for STEM education in rural India · STEMQuest {new Date().getFullYear()}
      </footer>
    </div>
  )
}
