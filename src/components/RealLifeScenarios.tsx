/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Globe, Plane, Briefcase, Coffee, HelpCircle, ChevronRight, UserCheck, Code, Phone } from 'lucide-react';
import { RoleplayScenario } from '../types';

interface RealLifeScenariosProps {
  scenarios: RoleplayScenario[];
  onSelectScenario: (scenario: RoleplayScenario) => void;
}

export default function RealLifeScenarios({ scenarios, onSelectScenario }: RealLifeScenariosProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'travel' | 'business' | 'interview' | 'daily'>('all');

  const filteredScenarios = scenarios.filter((s) => {
    if (activeTab === 'all') return true;
    return s.category === activeTab;
  });

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Plane':
        return Plane;
      case 'Code':
        return Code;
      case 'Briefcase':
        return Briefcase;
      case 'Coffee':
        return Coffee;
      case 'UserCheck':
        return UserCheck;
      case 'Phone':
        return Phone;
      default:
        return Globe;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-slate-100">
      {/* Top Banner */}
      <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 h-32 w-32 bg-cyan-500/5 blur-3xl rounded-full"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-2 text-cyan-400 mb-1">
            <Globe className="h-4.5 w-4.5" />
            <span className="text-xs font-bold uppercase tracking-wider font-display">Immersive Improv Roleplays</span>
          </div>
          <h2 className="text-xl font-extrabold text-white font-display">Real-Life Speaking Situations</h2>
          <p className="text-xs text-slate-400 max-w-2xl mt-0.5 leading-relaxed font-sans">
            The best way to stop thinking in Bangla and think directly in English is situated learning. Put yourself in real-world professional & daily setups and practice speech with the coach.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-slate-950/40 border border-slate-900 p-2 rounded-xl self-start">
        {(['all', 'travel', 'business', 'interview', 'daily'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveTab(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all uppercase tracking-wider font-display ${
              activeTab === cat
                ? 'bg-slate-800 text-white shadow-inner'
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900/40'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Scenarios Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredScenarios.map((s) => {
          const IconComponent = getIcon(s.icon);
          return (
            <motion.div
              key={s.id}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className="bg-slate-900/40 border border-slate-900 rounded-2xl p-5 hover:border-slate-800 hover:bg-slate-900/60 transition-all flex flex-col justify-between group h-64 shadow-sm relative overflow-hidden"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center shadow-inner">
                    <IconComponent className="h-5 w-5" />
                  </div>
                  <div className="flex items-center space-x-1.5 bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-900">
                    <span className="text-xs leading-none">
                      {s.accent === 'british' ? '🇬🇧' : '🇺🇸'}
                    </span>
                    <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider font-display">
                      {s.accent === 'british' ? 'RP Accent' : 'American'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-extrabold text-white group-hover:text-cyan-400 transition-colors leading-tight font-display">
                    {s.title}
                  </h3>
                  <span className="inline-block bg-slate-850 text-slate-400 text-[8px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-widest border border-slate-800/80 font-mono">
                    {s.category}
                  </span>
                </div>

                <p className="text-slate-300 text-[11px] leading-relaxed line-clamp-2 font-sans">
                  {s.description}
                </p>

                <p className="text-slate-500 text-[10px] leading-snug italic line-clamp-1 border-t border-slate-900/60 pt-2.5 font-sans">
                  বাংলা: {s.descriptionBangla}
                </p>
              </div>

              <button
                onClick={() => onSelectScenario(s)}
                className="mt-4 w-full bg-slate-850 hover:bg-gradient-to-r hover:from-cyan-500 hover:to-indigo-500 hover:text-slate-950 hover:font-extrabold text-slate-300 text-xs py-2.5 rounded-xl transition-all flex items-center justify-center space-x-1 border border-slate-800/80 hover:border-transparent active:scale-[0.98] font-display uppercase tracking-wider"
              >
                <span>Enter Roleplay</span>
                <ChevronRight className="h-3.5 w-3.5 stroke-[2.2px]" />
              </button>
            </motion.div>
          );
        })}
      </div>

      {filteredScenarios.length === 0 && (
        <div className="text-center py-16 bg-slate-900/10 border border-slate-800/50 rounded-2xl">
          <HelpCircle className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-white font-display">No scenarios found</h3>
          <p className="text-xs text-slate-500 mt-1 font-sans">Try resetting category filters.</p>
        </div>
      )}
    </div>
  );
}
