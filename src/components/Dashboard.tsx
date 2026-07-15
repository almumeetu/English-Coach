/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Trophy,
  Flame,
  Clock,
  Sparkles,
  BookOpen,
  Volume2,
  CheckCircle,
  TrendingUp,
  Award,
  ChevronRight,
  Code,
  Plane,
  Briefcase,
  Layers,
  GraduationCap,
  Bell,
  BellOff,
  Trash2,
  Check,
  Calendar,
  Sparkle
} from 'lucide-react';
import { UserProfile, SpeakingChallenge, PracticeTab, UserReminderSettings } from '../types';

interface DashboardProps {
  profile: UserProfile;
  onTabChange: (tab: PracticeTab) => void;
  onStartChallenge: (challenge: SpeakingChallenge) => void;
  onUpdateGoal: (goal: string) => void;
  onUpdateReminder: (reminder: UserReminderSettings) => void;
}

export default function Dashboard({
  profile,
  onTabChange,
  onStartChallenge,
  onUpdateGoal,
  onUpdateReminder,
}: DashboardProps) {
  // Reminders local state synchronized with profile
  const [reminderEnabled, setReminderEnabled] = useState(profile.reminder?.enabled ?? true);
  const [reminderTime, setReminderTime] = useState(profile.reminder?.time ?? '20:00');
  const [reminderTopic, setReminderTopic] = useState<'challenge' | 'vocabulary' | 'shadowing' | 'general'>(profile.reminder?.topic ?? 'challenge');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>('default');

  interface DashboardNotification {
    id: string;
    title: string;
    message: string;
    timestamp: string;
    topic: string;
    actionLabel: string;
    tab: PracticeTab;
  }

  // Triggered notifications (stored locally)
  const [triggeredNotifications, setTriggeredNotifications] = useState<DashboardNotification[]>(() => {
    try {
      const stored = localStorage.getItem('english_speaking_triggered_notifications');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  // Check permission on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  // Sync state if profile changes
  useEffect(() => {
    if (profile.reminder) {
      setReminderEnabled(profile.reminder.enabled);
      setReminderTime(profile.reminder.time);
      setReminderTopic(profile.reminder.topic);
    }
  }, [profile.reminder]);

  // Persist triggered notifications
  useEffect(() => {
    localStorage.setItem('english_speaking_triggered_notifications', JSON.stringify(triggeredNotifications));
  }, [triggeredNotifications]);

  const format12h = (timeStr: string) => {
    if (!timeStr) return '';
    const [hoursStr, minutesStr] = timeStr.split(':');
    const hours = parseInt(hoursStr, 10);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;
    return `${displayHours}:${minutesStr} ${ampm}`;
  };

  const getNotificationMessage = (topic: string, name: string) => {
    const time12h = format12h(reminderTime);
    switch (topic) {
      case 'vocabulary':
        return `Assalamu Alaikum ${name}! It's ${time12h}. Time for your dynamic word boost. Let's flip 5 new vocabulary flashcards!`;
      case 'shadowing':
        return `Hey ${name}! Ready to master your accent? It's ${time12h}. Let's try today's accent shadowing training.`;
      case 'general':
        return `Assalamu Alaikum ${name}! Time for our daily 5-minute chat with your AI English coach. Let's practice speaking naturally!`;
      case 'challenge':
      default:
        return `Assalamu Alaikum ${name}! It's ${time12h}, your scheduled English practice time. Let's tackle today's speaking challenge to grow your streak!`;
    }
  };

  const getNotificationDetails = (topic: string) => {
    switch (topic) {
      case 'vocabulary':
        return {
          title: '💡 Daily Vocabulary Boost',
          actionLabel: 'Flip Flashcards',
          tab: 'vocabulary' as PracticeTab
        };
      case 'shadowing':
        return {
          title: '🗣️ Accent Shadowing Workout',
          actionLabel: 'Shadow Now',
          tab: 'specialized' as PracticeTab
        };
      case 'general':
        return {
          title: '🎙️ Chat with AI Coach',
          actionLabel: 'Start Chat',
          tab: 'conversation' as PracticeTab
        };
      case 'challenge':
      default:
        return {
          title: '🎯 Daily Speaking Challenge',
          actionLabel: 'Accept Challenge',
          tab: 'dashboard' as PracticeTab
        };
    }
  };

  const triggerNotification = (title: string, message: string, isTest = false) => {
    const details = getNotificationDetails(reminderTopic);
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const newNotif: DashboardNotification = {
      id: 'notif_' + Date.now(),
      title: details.title,
      message: message,
      timestamp: timeNow,
      topic: reminderTopic,
      actionLabel: details.actionLabel,
      tab: details.tab
    };

    setTriggeredNotifications(prev => [newNotif, ...prev]);

    // Play elegant beep audio tone
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      
      oscillator.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
      oscillator.start();
      
      setTimeout(() => {
        oscillator.frequency.setValueAtTime(880.00, audioCtx.currentTime); // A5
      }, 120);
      
      gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.6);
      setTimeout(() => {
        oscillator.stop();
        audioCtx.close();
      }, 600);
    } catch (e) {
      console.warn('Audio feedback failed or not supported:', e);
    }

    // Trigger Web System Push Notification if permission granted
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        const notif = new Notification(title, {
          body: message,
          silent: false,
        });
        notif.onclick = () => {
          window.focus();
          onTabChange(details.tab);
        };
      } catch (err) {
        console.error('Failed to trigger system push notification:', err);
      }
    }
  };

  const requestNotificationPermission = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotifPermission(permission);
      return permission === 'granted';
    }
    return false;
  };

  const handleTestNotification = async () => {
    if (notifPermission === 'default') {
      await requestNotificationPermission();
    }
    
    const message = getNotificationMessage(reminderTopic, profile.name);
    triggerNotification(`Test Practice Reminder 🔔`, message, true);
  };

  const handleSaveReminderSettings = () => {
    onUpdateReminder({
      enabled: reminderEnabled,
      time: reminderTime,
      topic: reminderTopic,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleDeleteNotification = (id: string) => {
    setTriggeredNotifications(prev => prev.filter(n => n.id !== id));
  };

  const handleClearAllNotifications = () => {
    setTriggeredNotifications([]);
  };

  // Background timer to check if it's practice time
  useEffect(() => {
    if (!reminderEnabled) return;

    let lastCheckedMinute = '';

    const checkTime = () => {
      const now = new Date();
      const currentHH = String(now.getHours()).padStart(2, '0');
      const currentMM = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${currentHH}:${currentMM}`;

      if (currentHHMM === lastCheckedMinute) return;

      if (currentHHMM === reminderTime) {
        lastCheckedMinute = currentHHMM;
        
        triggerNotification(
          `Time to Practice! 🎯`,
          getNotificationMessage(reminderTopic, profile.name)
        );
      }
    };

    checkTime();
    const interval = setInterval(checkTime, 20000);
    return () => clearInterval(interval);
  }, [reminderEnabled, reminderTime, reminderTopic, profile.name]);

  // Set of typical preset challenges
  const challenges: SpeakingChallenge[] = [
    {
      id: 'challenge_5',
      title: 'Quick Speaking Burst',
      durationMinutes: 5,
      xpReward: 50,
      coinsReward: 10,
      prompt: 'Talk about your favourite software tool or website. What features do you love about it?',
      topic: 'Technology & Software tools',
      category: 'fluency',
    },
    {
      id: 'challenge_10',
      title: 'Scenario Immersion',
      durationMinutes: 10,
      xpReward: 120,
      coinsReward: 25,
      prompt: 'Assume you are booking a room at a high-end hotel. Speak about check-in times and negotiate pricing.',
      topic: 'Hotel negotiation & booking',
      category: 'pronunciation',
    },
    {
      id: 'challenge_30',
      title: 'Full Marathon Debate',
      durationMinutes: 30,
      xpReward: 350,
      coinsReward: 80,
      prompt: 'Argue remote work vs physical office with the AI coach. Support your points with logical details.',
      topic: 'Remote Work vs Offices',
      category: 'vocabulary',
    },
  ];

  const goals = [
    { id: 'software', label: 'Software Developer', icon: Code, desc: 'Prep for technical & coding interviews.' },
    { id: 'freelancer', label: 'Freelancer', icon: Briefcase, desc: 'Negotiate budgets with international clients.' },
    { id: 'ielts', label: 'IELTS / Academic', icon: GraduationCap, desc: 'Achieve Band 7.5+ in IELTS speaking.' },
    { id: 'travel', label: 'Travel / Daily', icon: Plane, desc: 'Speak naturally at airports, hotels & cafes.' },
  ];

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-cyan-950/40 to-slate-950 border border-slate-900 p-6 sm:p-8 shadow-xl">
        <div className="absolute top-0 right-0 h-40 w-40 bg-cyan-500/10 blur-3xl rounded-full"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center space-x-2 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-3 py-1 rounded-full text-xs font-semibold">
              <Sparkles className="h-3 w-3 animate-spin" />
              <span>Personal Fluency Dashboard</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-display">
              Assalamu Alaikum, {profile.name}! 👋
            </h1>
            <p className="text-slate-300 text-sm max-w-2xl leading-relaxed font-sans">
              Don't be afraid of making mistakes. Your AI coach remembers your weak sounds and helps you turn them into fluent British or American speech. Let's practice today!
            </p>
          </div>
          <button
            onClick={() => onTabChange('conversation')}
            className="inline-flex items-center justify-center space-x-2 bg-gradient-to-r from-cyan-500 to-indigo-500 text-slate-950 font-extrabold px-6 py-3 rounded-xl hover:opacity-90 active:scale-95 transition-all shadow-lg shadow-cyan-500/20 text-xs whitespace-nowrap self-start md:self-auto font-display uppercase tracking-wider"
          >
            <span>Start Speaking Now</span>
            <ChevronRight className="h-4 w-4 stroke-[2.2px]" />
          </button>
        </div>
      </div>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Streak */}
        <div className="bg-slate-900/40 border border-slate-900/80 p-5 rounded-2xl flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shadow-sm">
            <Flame className="h-6 w-6 fill-amber-500/10" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 block uppercase tracking-wider font-display">Daily Streak</span>
            <span className="text-2xl font-black text-white font-mono">{profile.stats.streak} Days</span>
            <span className="text-[10px] text-emerald-400 block mt-0.5 font-bold">🔥 Keep the flame alive!</span>
          </div>
        </div>

        {/* Speaking Hours */}
        <div className="bg-slate-900/40 border border-slate-900/80 p-5 rounded-2xl flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shadow-sm">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 block uppercase tracking-wider font-display">Speaking Time</span>
            <span className="text-2xl font-black text-white font-mono">{profile.stats.speakingMinutes} Mins</span>
            <span className="text-[10px] text-slate-400 block mt-0.5 font-bold">Target: 30 mins / day</span>
          </div>
        </div>

        {/* Pronunciation Score */}
        <div className="bg-slate-900/40 border border-slate-900/80 p-5 rounded-2xl flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-sm">
            <Volume2 className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 block uppercase tracking-wider font-display">Pronunciation Avg</span>
            <span className="text-2xl font-black text-white font-mono">{profile.stats.pronunciationScore}%</span>
            <span className="text-[10px] text-emerald-400 block mt-0.5 font-bold">
              {profile.stats.pronunciationScore > 80 ? '⭐ Good clarity!' : '💪 Needs muscle training'}
            </span>
          </div>
        </div>

        {/* Level Badge */}
        <div className="bg-slate-900/40 border border-slate-900/80 p-5 rounded-2xl flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shadow-sm">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <span className="text-[10px] font-extrabold text-slate-500 block uppercase tracking-wider font-display">Coaching Level</span>
            <span className="text-2xl font-black text-white font-mono">Level {profile.stats.level}</span>
            <span className="text-[10px] text-cyan-400 block mt-0.5 font-bold">🎯 Rank: Fluent Speaker</span>
          </div>
        </div>
      </div>

      {/* Main Layout Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns (Habits & Challenges) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Reminders / Triggered Notifications */}
          {triggeredNotifications.length > 0 && (
            <div className="bg-slate-900/40 border border-cyan-500/20 p-6 rounded-2xl space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 h-32 w-32 bg-cyan-500/5 blur-3xl rounded-full"></div>
              
              <div className="flex items-center justify-between border-b border-slate-900 pb-3 relative z-10">
                <div className="flex items-center space-x-2.5">
                  <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400 animate-pulse">
                    <Bell className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-white text-sm font-display tracking-tight uppercase">Active Reminders / নোটিফিকেশন</h3>
                    <p className="text-slate-400 text-xs">These are your custom daily reminders to speak English.</p>
                  </div>
                </div>
                <button
                  onClick={handleClearAllNotifications}
                  className="text-xs text-slate-400 hover:text-red-400 font-bold px-2 py-1 rounded-lg hover:bg-red-500/10 transition-all font-display uppercase tracking-wider"
                >
                  Clear All
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
                {triggeredNotifications.map((notif) => (
                  <div
                    key={notif.id}
                    className="relative bg-slate-950/80 border border-slate-900 hover:border-cyan-500/30 p-4 rounded-xl flex flex-col justify-between transition-all group shadow-sm"
                  >
                    <button
                      onClick={() => handleDeleteNotification(notif.id)}
                      className="absolute top-2 right-2 p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-slate-900 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                    <div className="space-y-1.5 pr-6">
                      <div className="flex items-center space-x-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-ping"></span>
                        <h4 className="text-xs font-bold text-white">{notif.title}</h4>
                        <span className="text-[10px] text-slate-500 font-mono">({notif.timestamp})</span>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-normal">{notif.message}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-900/60 flex items-center justify-between">
                      <span className="text-[9px] text-cyan-400 font-bold tracking-wider uppercase font-mono">
                        Target: {notif.tab}
                      </span>
                      <button
                        onClick={() => onTabChange(notif.tab)}
                        className="text-[11px] text-slate-950 bg-gradient-to-r from-cyan-400 to-cyan-500 hover:brightness-110 font-black px-3.5 py-1.5 rounded-xl flex items-center space-x-1.5 shadow shadow-cyan-500/20 transition-all active:scale-95 font-display uppercase tracking-wider"
                      >
                        <span>{notif.actionLabel}</span>
                        <ChevronRight className="h-3.5 w-3.5 stroke-[2.2px]" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Today's Mission / English Habit */}
          <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <CheckCircle className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-sm font-display tracking-tight uppercase font-display">Daily Fluency Missions</h3>
                  <p className="text-slate-400 text-xs">Complete these tasks to stack up XP and Coins!</p>
                </div>
              </div>
              <span className="text-[10px] text-cyan-400 bg-cyan-400/10 border border-cyan-400/20 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                Reset in 12h
              </span>
            </div>

            <div className="space-y-3">
              {/* Mission 1 */}
              <div className="flex items-start justify-between bg-slate-950/60 border border-slate-900 p-3.5 rounded-xl">
                <div className="flex items-start space-x-3.5">
                  <div className="mt-0.5">
                    {profile.stats.speakingMinutes > 5 ? (
                      <div className="h-4.5 w-4.5 rounded bg-emerald-500 text-slate-950 flex items-center justify-center"><Check className="h-3 w-3 stroke-[3px]" /></div>
                    ) : (
                      <div className="h-4.5 w-4.5 rounded border border-slate-800 bg-slate-950"></div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Daily speaking minimum achieved</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Speak for at least 5 minutes total to clear this.</p>
                  </div>
                </div>
                <span className="text-xs text-amber-500 font-extrabold font-mono shrink-0">+10 XP</span>
              </div>

              {/* Mission 2 */}
              <div className="flex items-start justify-between bg-slate-950/60 border border-slate-900 p-3.5 rounded-xl">
                <div className="flex items-start space-x-3.5">
                  <div className="mt-0.5">
                    {profile.stats.wordsLearnedCount > 5 ? (
                      <div className="h-4.5 w-4.5 rounded bg-emerald-500 text-slate-950 flex items-center justify-center"><Check className="h-3 w-3 stroke-[3px]" /></div>
                    ) : (
                      <div className="h-4.5 w-4.5 rounded border border-slate-800 bg-slate-950"></div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Expand your vocabulary corpus</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Explore and flip at least 5 words or idioms in the builder.</p>
                  </div>
                </div>
                <span className="text-xs text-amber-500 font-extrabold font-mono shrink-0">+20 XP</span>
              </div>

              {/* Mission 3 */}
              <div className="flex items-start justify-between bg-slate-950/60 border border-slate-900 p-3.5 rounded-xl">
                <div className="flex items-start space-x-3.5">
                  <div className="mt-0.5">
                    <div className="h-4.5 w-4.5 rounded border border-slate-800 bg-slate-950"></div>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">Situation Mastery</h4>
                    <p className="text-[11px] text-slate-400 leading-relaxed">Complete 1 roleplay conversation inside the Airport or Interview scenario.</p>
                  </div>
                </div>
                <span className="text-xs text-amber-500 font-extrabold font-mono shrink-0">+50 XP</span>
              </div>
            </div>
          </div>

          {/* Daily Speaking Challenges */}
          <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl space-y-4">
            <div className="flex items-center space-x-2.5">
              <div className="h-8 w-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                <Award className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="font-extrabold text-white text-sm font-display tracking-tight uppercase">Target Speaking Challenges</h3>
                <p className="text-slate-400 text-xs">Test your stamina and speech flow in a simulated workout.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {challenges.map((c) => (
                <div key={c.id} className="bg-slate-950/60 border border-slate-900/60 p-4.5 rounded-xl flex flex-col justify-between hover:border-slate-800 transition-all">
                  <div className="space-y-2">
                    <span className="inline-block bg-cyan-500/10 text-cyan-400 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono">
                      {c.durationMinutes} Mins
                    </span>
                    <h4 className="text-xs font-bold text-white leading-tight">{c.title}</h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2">{c.prompt}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between">
                    <div className="text-[9px] text-slate-500 font-mono font-bold uppercase">
                      ⭐ {c.xpReward} XP / 🪙 {c.coinsReward}
                    </div>
                    <button
                      onClick={() => onStartChallenge(c)}
                      className="text-xs text-cyan-400 hover:text-cyan-300 font-extrabold flex items-center space-x-0.5 font-display uppercase tracking-wider"
                    >
                      <span>Start</span>
                      <ChevronRight className="h-3 w-3 stroke-[2.2px]" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Reminders settings & Paths) */}
        <div className="space-y-6">
          
          {/* Daily Reminder Customizer Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            id="DailyReminderCard"
            className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl space-y-4"
          >
            <div className="flex items-center space-x-2.5 border-b border-slate-900 pb-3">
              <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <Bell className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="font-extrabold text-white text-sm font-display tracking-tight uppercase">Daily Practice Reminder</h3>
                <p className="text-slate-400 text-xs">Build English speaking muscle memory.</p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              {/* Toggle switch */}
              <div className="flex items-center justify-between">
                <span className="text-slate-300 font-semibold">Enable push alert:</span>
                <button
                  type="button"
                  onClick={() => setReminderEnabled(!reminderEnabled)}
                  className={`w-11 h-6 flex items-center rounded-full p-1 transition-all ${
                    reminderEnabled ? 'bg-cyan-500' : 'bg-slate-800'
                  }`}
                >
                  <div
                    className={`bg-slate-950 w-4 h-4 rounded-full shadow-md transform transition-all ${
                      reminderEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  ></div>
                </button>
              </div>

              {reminderEnabled && (
                <div className="space-y-3 animate-fade-in">
                  {/* Select Topic */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-display">Practice Focus:</span>
                    <select
                      value={reminderTopic}
                      onChange={(e) => setReminderTopic(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-900 focus:border-cyan-500/40 rounded-xl px-3 py-2 text-white outline-none cursor-pointer focus:outline-none"
                    >
                      <option value="challenge">🎯 Daily Speaking Challenge</option>
                      <option value="vocabulary">💡 Vocabulary Builder</option>
                      <option value="shadowing">🗣️ Accent Shadowing Workout</option>
                      <option value="general">🎙️ Conversational Free Speech</option>
                    </select>
                  </div>

                  {/* Pick Time */}
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider font-display">Pick time:</span>
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-900 focus:border-cyan-500/40 rounded-xl px-3 py-2 text-white outline-none focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-between gap-2.5 pt-3 border-t border-slate-900/60">
                <button
                  onClick={handleTestNotification}
                  className="text-[10px] text-cyan-400 hover:text-white font-extrabold px-3 py-2 rounded-xl bg-cyan-500/10 border border-cyan-500/20 active:scale-95 transition-all font-display uppercase tracking-wider"
                >
                  Test Alert
                </button>
                <button
                  onClick={handleSaveReminderSettings}
                  className="text-[10px] text-slate-950 bg-gradient-to-r from-cyan-400 to-indigo-400 hover:brightness-110 font-extrabold px-4 py-2 rounded-xl active:scale-95 transition-all font-display uppercase tracking-wider"
                >
                  Save Settings
                </button>
              </div>
            </div>

            {/* Notification status bar indicators */}
            {notifPermission === 'denied' && (
              <div className="text-[10px] text-red-400 bg-red-500/5 border border-red-500/10 p-2.5 rounded-xl">
                ⚠️ Notifications are blocked by your browser settings. Please clear browser permissions to receive speaking alarms.
              </div>
            )}
            {notifPermission === 'default' && (
              <button
                onClick={requestNotificationPermission}
                className="w-full text-center text-[10px] text-cyan-400 bg-cyan-500/5 border border-cyan-500/10 hover:bg-cyan-500/10 p-2 rounded-xl block font-bold"
              >
                🔔 Request System Push Alert Access
              </button>
            )}

            {/* Save Success Indicator */}
            {saveSuccess && (
              <div className="text-[10px] text-emerald-400 bg-emerald-500/5 border border-emerald-500/15 p-2.5 rounded-xl text-center font-bold">
                ✓ Speaking reminder schedule set for {format12h(reminderTime)}!
              </div>
            )}
          </motion.div>

          {/* Custom Learning Path Card */}
          <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl space-y-4">
            <h3 className="font-extrabold text-white text-sm font-display tracking-tight uppercase">My Active Career Path</h3>
            <div className="space-y-2">
              {goals.map((g) => {
                const Icon = g.icon;
                const isSelected = profile.goal.toLowerCase().includes(g.label.toLowerCase()) ||
                                   (g.id === 'software' && profile.goal.toLowerCase().includes('developer')) ||
                                   (g.id === 'freelancer' && profile.goal.toLowerCase().includes('freelanc'));
                return (
                  <button
                    key={g.id}
                    onClick={() => onUpdateGoal(`I want to learn as a ${g.label} to excel at meetings, communication, and native speaking.`)}
                    className={`w-full flex items-start text-left p-3 rounded-xl border transition-all ${
                      isSelected
                        ? 'bg-slate-900/60 border-cyan-500/60 text-white shadow-premium-glow'
                        : 'bg-slate-950/40 border-slate-900 text-slate-400 hover:border-slate-800 hover:bg-slate-950/80'
                    }`}
                  >
                    <div className={`p-2 rounded-lg mr-3 shrink-0 ${isSelected ? 'bg-cyan-500/10 text-cyan-400' : 'bg-slate-900 text-slate-500'}`}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">{g.label}</h4>
                      <p className="text-[10px] text-slate-400 leading-tight mt-0.5">{g.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Accent Pronunciation Differences Guide Card */}
          <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl space-y-4">
            <h3 className="font-extrabold text-white text-sm font-display tracking-tight uppercase">Accent Training Reference</h3>
            <p className="text-[11px] text-slate-400 font-sans leading-normal">Master the critical mechanics of the two target accents.</p>

            <div className="space-y-3 font-sans">
              <div className="bg-slate-950/40 border border-slate-900 p-3.5 rounded-xl space-y-1.5">
                <div className="flex items-center space-x-1.5">
                  <span className="text-sm">🇬🇧</span>
                  <h4 className="text-xs font-bold text-white font-display">British RP (Received Pronunciation)</h4>
                </div>
                <ul className="text-[10px] text-slate-400 space-y-1 list-disc list-inside leading-relaxed">
                  <li><strong className="text-slate-300">R-Dropping:</strong> 'Car' is 'cah', 'card' is 'cahd'.</li>
                  <li><strong className="text-slate-300">Long Flat A:</strong> 'Bath' is 'bahth', 'dance' is 'dahnce'.</li>
                  <li><strong className="text-slate-300">Glottal Stop:</strong> 'Better' is pronounced 'beh-uh'.</li>
                </ul>
              </div>

              <div className="bg-slate-950/40 border border-slate-900 p-3.5 rounded-xl space-y-1.5">
                <div className="flex items-center space-x-1.5">
                  <span className="text-sm">🇺🇸</span>
                  <h4 className="text-xs font-bold text-white font-display">American General Accent</h4>
                </div>
                <ul className="text-[10px] text-slate-400 space-y-1 list-disc list-inside leading-relaxed">
                  <li><strong className="text-slate-300">Rhotic R:</strong> Pronounce all R sounds clearly (car, word).</li>
                  <li><strong className="text-slate-300">Flap T:</strong> 'T' becomes soft 'D'. 'Water' sounds like 'wadder'.</li>
                  <li><strong className="text-slate-300">Short Vowels:</strong> 'Bath' is 'bæth', 'laugh' is 'læf'.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
