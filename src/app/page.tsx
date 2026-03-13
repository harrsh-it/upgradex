"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { differenceInDays, differenceInHours, differenceInMinutes, differenceInSeconds } from "date-fns";
import { ArrowRight, Rocket, Target, Zap } from "lucide-react";

export default function Home() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    // Target date set to October 1st, 2026. This can be adapted.
    const targetDate = new Date("2026-10-01T00:00:00Z");

    const interval = setInterval(() => {
      const now = new Date();
      setTimeLeft({
        days: differenceInDays(targetDate, now),
        hours: differenceInHours(targetDate, now) % 24,
        minutes: differenceInMinutes(targetDate, now) % 60,
        seconds: differenceInSeconds(targetDate, now) % 60
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center p-4 overflow-hidden relative">
      {/* Background gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center z-10 max-w-5xl w-full"
      >
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full glass mb-10"
          style={{ borderColor: '#E3DBBB' }}
        >
          <Rocket className="w-5 h-5" style={{ color: '#AEB784' }} />
          <span className="text-base font-bold tracking-wide" style={{ color: '#41431B' }}>Mission: October 1st, 2026</span>
        </motion.div>

        <h1 className="text-6xl md:text-8xl font-extrabold tracking-tight mb-8">
          <span className="block" style={{ color: '#41431B' }}>
            Career Upgrade in
          </span>
          <span className="block mt-4" style={{ color: '#AEB784' }}>
            6 Months
          </span>
        </h1>

        <p className="text-xl md:text-2xl font-semibold mb-14 max-w-3xl mx-auto leading-relaxed" style={{ color: '#41431B', opacity: 0.8 }}>
          Systematically plan, track, and conquer your learning goals. Transform your career trajectory with data-driven consistency.
        </p>

        <div className="flex flex-wrap justify-center gap-6 mb-20">
          {[
            { label: "Days", value: timeLeft.days },
            { label: "Hours", value: timeLeft.hours },
            { label: "Minutes", value: timeLeft.minutes },
            { label: "Seconds", value: timeLeft.seconds }
          ].map((time, idx) => (
            <div key={idx} className="flex flex-col items-center glass p-8 rounded-2xl min-w-[140px] lg:min-w-[160px] shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:scale-105 transition-transform cursor-default" style={{ borderColor: '#E3DBBB', backgroundColor: '#ffffff' }}>
              <span className="text-5xl md:text-6xl font-mono font-bold mb-3" style={{ color: '#41431B' }}>{time.value.toString().padStart(2, '0')}</span>
              <span className="text-sm uppercase tracking-widest font-bold" style={{ color: '#AEB784' }}>{time.label}</span>
            </div>
          ))}
        </div>

        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Link
            href="/dashboard"
            className="group relative inline-flex items-center justify-center px-10 py-5 text-xl font-bold overflow-hidden rounded-xl shadow-xl neon-btn transition-all duration-300"
          >
            <span className="relative flex items-center gap-3">
              Launch Dashboard
              <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
        </motion.div>
      </motion.div>

      {/* Feature grid */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full px-4 z-10"
      >
        <div className="glass p-8 rounded-2xl transition-colors bg-white shadow-sm" style={{ borderColor: '#E3DBBB' }}>
          <Target className="w-10 h-10 mb-5" style={{ color: '#AEB784' }} />
          <h3 className="text-2xl font-bold mb-3" style={{ color: '#41431B' }}>Focused Tracks</h3>
          <p className="text-lg font-semibold leading-relaxed" style={{ color: '#41431B', opacity: 0.8 }}>Create specific learning paths for DevOps, AI, or Full-Stack and stick to the plan.</p>
        </div>
        <div className="glass p-8 rounded-2xl transition-colors bg-white shadow-sm" style={{ borderColor: '#E3DBBB' }}>
          <Zap className="w-10 h-10 mb-5" style={{ color: '#AEB784' }} />
          <h3 className="text-2xl font-bold mb-3" style={{ color: '#41431B' }}>Smart Distribution</h3>
          <p className="text-lg font-semibold leading-relaxed" style={{ color: '#41431B', opacity: 0.8 }}>Paste a playlist link and automatically generate perfectly-sized daily tasks.</p>
        </div>
        <div className="glass p-8 rounded-2xl transition-colors bg-white shadow-sm" style={{ borderColor: '#E3DBBB' }}>
          <Rocket className="w-10 h-10 mb-5" style={{ color: '#AEB784' }} />
          <h3 className="text-2xl font-bold mb-3" style={{ color: '#41431B' }}>Deep Analytics</h3>
          <p className="text-lg font-semibold leading-relaxed" style={{ color: '#41431B', opacity: 0.8 }}>Track milestones, maintain streaks, and analyze your consistency over time.</p>
        </div>
      </motion.div>
    </div>
  );
}
