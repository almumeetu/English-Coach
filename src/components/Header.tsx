/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Trophy, Flame, Disc, Globe, Settings, Volume2 } from 'lucide-react';
import { UserProfile, PracticeTab } from '../types';

interface HeaderProps {
  profile: UserProfile;
  currentTab: PracticeTab;
  onTabChange: (tab: PracticeTab) => void;
  onOpenProfileSettings: () => void;
}

export default function Header({
  profile,
  currentTab,
  onTabChange,
  onOpenProfileSettings,
}: HeaderProps) {
  const tabs: { id: PracticeTab; label: string; icon: any }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: Trophy },
    { id: 'conversation', label: 'AI Coach', icon: Sparkles },
    { id: 'situations', label: 'Situations', icon: Globe },
    { id: 'specialized', label: 'Debate & Story', icon: Disc },
    { id: 'vocabulary', label: 'Vocabulary', icon: Volume2 },
    { id: 'translator', label: 'Translator', icon: Globe },
    { id: 'dictionary', label: 'Dictionary', icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-900/60 bg-slate-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Logo */}
        <div 
          onClick={() => onTabChange('dashboard')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-500 text-slate-950 shadow-md shadow-cyan-500/10 transition-transform group-hover:scale-[1.05] duration-300">
            <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-cyan-400 to-indigo-400 opacity-0 group-hover:opacity-20 blur-sm transition-opacity"></div>
            <Sparkles className="h-5 w-5 text-slate-950 animate-pulse relative z-10" />
          </div>
          <div>
            <span className="text-sm font-extrabold tracking-tight text-white font-display sm:block hidden leading-none">
              AI ENGLISH SPEAKING COACH
            </span>
            <span className="text-[10px] text-cyan-400 font-mono tracking-wider block mt-0.5 sm:block hidden uppercase">
              For Bangla Speakers
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`relative flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-300 ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute inset-0 bg-slate-900 border border-slate-800 rounded-xl -z-10"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className={`h-4 w-4 transition-colors duration-300 ${isActive ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-400'}`} />
                <span className="font-sans">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right side status panels */}
        <div className="flex items-center space-x-4">
          {/* Gamified stats */}
          <div className="flex items-center space-x-3 bg-slate-900/40 border border-slate-900/80 px-3.5 py-1.5 rounded-xl text-xs font-semibold">
            <div className="flex items-center space-x-1.5 text-amber-400" title="Daily Streak">
              <Flame className="h-4 w-4 fill-amber-500/10 text-amber-400 stroke-[2.2px]" />
              <span className="font-mono">{profile.stats.streak}d</span>
            </div>
            <div className="h-3.5 w-[1px] bg-slate-800"></div>
            <div className="flex items-center space-x-1.5 text-cyan-400" title="XP Stars">
              <Sparkles className="h-3.5 w-3.5 text-cyan-400 stroke-[2.2px]" />
              <span className="font-mono">{profile.stats.xp} XP</span>
            </div>
            <div className="h-3.5 w-[1px] bg-slate-800"></div>
            <div className="flex items-center space-x-1.5 text-emerald-400" title="Coins earned">
              <span className="font-mono text-xs leading-none">🪙</span>
              <span className="font-mono">{profile.stats.coins}</span>
            </div>
          </div>

          {/* Profile settings shortcut */}
          <button
            onClick={onOpenProfileSettings}
            className="flex items-center space-x-2 bg-gradient-to-r from-slate-900/50 to-slate-800/50 border border-slate-800 hover:border-slate-700/80 p-1.5 sm:px-3 sm:py-2 rounded-xl text-slate-300 hover:text-white transition-all text-xs font-semibold active:scale-[0.97]"
          >
            <div className="h-5 w-5 rounded-lg bg-gradient-to-tr from-cyan-500 to-indigo-500 text-slate-950 font-bold flex items-center justify-center text-[10px]">
              {profile.name[0]?.toUpperCase() || 'M'}
            </div>
            <span className="font-sans hidden sm:inline">{profile.name}</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="lg:hidden flex border-t border-slate-900 bg-slate-950/95 px-3 py-2 justify-start md:justify-around overflow-x-auto scrollbar-none whitespace-nowrap gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center py-1.5 px-3.5 rounded-xl text-[10px] font-bold transition-all duration-300 shrink-0 ${
                isActive ? 'text-cyan-400 bg-slate-900/60 border border-slate-800/80 shadow-inner' : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Icon className="h-4.5 w-4.5 mb-0.5" />
              <span className="font-sans leading-none">{tab.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
