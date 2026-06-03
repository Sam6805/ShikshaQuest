import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'

export function LandingPage() {
  const { t } = useTranslation()

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
        <div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white md:text-5xl"
          >
            {t('appName')}: {t('tagline')}
          </motion.h1>
          <p className="mt-4 text-slate-600 dark:text-slate-300">
            Learn STEM through quests, quizzes, and mini-games — optimized for low-cost Android phones and weak connectivity.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className="btn-primary" to="/register">
              {t('register')}
            </Link>
            <Link className="btn-ghost" to="/login">
              {t('login')}
            </Link>
            <Link className="btn-ghost" to="/dashboard">
              {t('nav_dashboard')}
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="card p-3">
              <div className="font-bold">Offline-first</div>
              <div className="mt-1">Cache lessons, attempt quizzes offline, sync later.</div>
            </div>
            <div className="card p-3">
              <div className="font-bold">Gamified</div>
              <div className="mt-1">XP, coins, streaks, badges, and leaderboards.</div>
            </div>
            <div className="card p-3">
              <div className="font-bold">Multilingual</div>
              <div className="mt-1">English, हिन्दी, मराठी.</div>
            </div>
            <div className="card p-3">
              <div className="font-bold">Teacher insights</div>
              <div className="mt-1">Progress, weak topics, charts, downloadable reports.</div>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card overflow-hidden p-6"
        >
          <div className="rounded-xl bg-gradient-to-br from-quest-500 to-purple-500 p-6 text-white">
            <div className="text-sm font-semibold opacity-90">Today’s Quest</div>
            <div className="mt-1 text-2xl font-extrabold">Unlock the “Math Maze”</div>
            <div className="mt-2 text-sm opacity-90">
              Solve 5 quick puzzles. Earn 40 XP + 15 coins. Keep your streak alive!
            </div>
            <div className="mt-4 flex gap-2">
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">+40 XP</span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">+15 Coins</span>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold">Streak +1</span>
            </div>
          </div>
          <div className="mt-4 text-xs text-slate-500 dark:text-slate-400">
            Install as an app (PWA) for best offline experience.
          </div>
        </motion.div>
      </div>
    </div>
  )
}

