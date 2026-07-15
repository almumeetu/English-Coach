/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BookOpen, Sparkles, HelpCircle, Check, Flame, ArrowRight, Star } from 'lucide-react';
import { VocabularyWord } from '../types';

interface VocabularyBuilderProps {
  initialWords: VocabularyWord[];
  onAddLearnedWord: () => void;
}

export default function VocabularyBuilder({ initialWords, onAddLearnedWord }: VocabularyBuilderProps) {
  const [filter, setFilter] = useState<'all' | 'vocabulary' | 'idiom' | 'phrasal_verb'>('all');
  const [accentFilter, setAccentFilter] = useState<'all' | 'british' | 'american'>('all');
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [learnedWordIds, setLearnedWordIds] = useState<string[]>([]);

  const handleCardFlip = (id: string) => {
    setFlippedCardId(flippedCardId === id ? null : id);
  };

  const markWordAsLearned = (id: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid flipping card
    if (!learnedWordIds.includes(id)) {
      setLearnedWordIds((prev) => [...prev, id]);
      onAddLearnedWord();
    }
  };

  const filteredWords = initialWords.filter((w) => {
    const typeMatch = filter === 'all' || w.type === filter;
    const accentMatch =
      accentFilter === 'all' || !w.accent || w.accent === accentFilter;
    return typeMatch && accentMatch;
  });

  return (
    <div className="space-y-6 animate-fade-in text-slate-100 font-sans">
      {/* Top Banner */}
      <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 h-32 w-32 bg-cyan-500/5 blur-3xl rounded-full"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-2 text-cyan-400 mb-1">
            <BookOpen className="h-4.5 w-4.5" />
            <span className="text-xs font-bold uppercase tracking-wider font-display">Idioms & Vocabulary Corpus</span>
          </div>
          <h2 className="text-xl font-extrabold text-white font-display">Daily Vocabulary Expansion Deck</h2>
          <p className="text-xs text-slate-400 max-w-2xl mt-0.5 leading-relaxed">
            Flip cards to review phonetic sounds, Bangla meanings, and memory tricks. Mark cards as learned to increase your fluency level and earn extra coins!
          </p>
        </div>

        <div className="bg-slate-950/60 border border-slate-900 p-4 rounded-xl flex items-center space-x-4 shrink-0 self-start md:self-auto relative z-10">
          <div className="text-center">
            <span className="text-slate-500 text-[9px] uppercase font-bold block tracking-wider font-display">Words Studied</span>
            <span className="text-xl font-extrabold text-white font-mono">{learnedWordIds.length} / {initialWords.length}</span>
          </div>
          <div className="h-6 w-[1px] bg-slate-800"></div>
          <div className="text-center">
            <span className="text-slate-500 text-[9px] uppercase font-bold block tracking-wider font-display">Mastery Rating</span>
            <span className="text-xl font-extrabold text-emerald-400 font-mono">
              {initialWords.length ? Math.round((learnedWordIds.length / initialWords.length) * 100) : 0}%
            </span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950/40 border border-slate-900 p-3 rounded-xl">
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'vocabulary', 'idiom', 'phrasal_verb'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilter(t)}
              className={`px-3.5 py-1.5 rounded-lg text-[10px] font-bold transition-all uppercase tracking-wider font-display ${
                filter === t
                  ? 'bg-slate-800 text-white shadow-inner'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900/40'
              }`}
            >
              {t.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center space-x-1.5 bg-slate-900/40 border border-slate-900 px-2.5 py-1 rounded-lg text-xs">
          <span className="text-[10px] text-slate-500 font-extrabold uppercase mr-1.5 font-display tracking-wider">Accent:</span>
          {(['all', 'british', 'american'] as const).map((acc) => (
            <button
              key={acc}
              onClick={() => setAccentFilter(acc)}
              className={`px-2.5 py-0.5 rounded text-[11px] font-bold transition-all ${
                accentFilter === acc
                  ? 'bg-cyan-500/10 text-cyan-400 font-extrabold'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              {acc === 'all' ? 'All' : acc === 'british' ? '🇬🇧 UK' : '🇺🇸 US'}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Flashcards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredWords.map((w) => {
          const isFlipped = flippedCardId === w.id;
          const isLearned = learnedWordIds.includes(w.id);

          return (
            <div
              key={w.id}
              onClick={() => handleCardFlip(w.id)}
              className="h-60 w-full relative cursor-pointer group"
              style={{ perspective: '1000px' }}
            >
              {/* Outer card wrapper */}
              <div
                className="w-full h-full duration-500 transition-transform relative"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
              >
                {/* 1. FRONT SIDE */}
                <div
                  className={`absolute inset-0 bg-slate-900/40 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between hover:border-slate-800 transition-all shadow-sm ${
                    isLearned ? 'border-emerald-500/30 bg-emerald-950/5' : ''
                  }`}
                  style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-block bg-slate-850 border border-slate-800 text-slate-400 text-[8px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-widest font-mono">
                        {w.type.replace('_', ' ')}
                      </span>
                      {w.accent && (
                        <span className="text-xs" title={`${w.accent} context`}>
                          {w.accent === 'british' ? '🇬🇧' : '🇺🇸'}
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-extrabold text-white leading-snug mt-1 group-hover:text-cyan-400 transition-colors font-display">
                      {w.word}
                    </h3>
                    <p className="text-xs text-slate-500 font-mono italic leading-none">
                      {w.pronunciation}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-900/60 flex items-center justify-between">
                    <button
                      onClick={(e) => markWordAsLearned(w.id, e)}
                      disabled={isLearned}
                      className={`flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                        isLearned
                          ? 'bg-emerald-500/10 text-emerald-400 cursor-default border border-emerald-500/20'
                          : 'bg-slate-850 hover:bg-gradient-to-r hover:from-cyan-500 hover:to-indigo-500 hover:text-slate-950 text-slate-400 border border-slate-800'
                      }`}
                    >
                      {isLearned ? (
                        <>
                          <Check className="h-3 w-3 stroke-[3px]" />
                          <span>Learned</span>
                        </>
                      ) : (
                        <span>Mark Studied</span>
                      )}
                    </button>
                    <span className="text-[10px] text-slate-500 group-hover:text-slate-300 flex items-center space-x-0.5 font-bold uppercase tracking-wider font-display">
                      <span>Flip</span>
                      <ArrowRight className="h-3 w-3 stroke-[2.2px]" />
                    </span>
                  </div>
                </div>

                {/* 2. BACK SIDE */}
                <div
                  className="absolute inset-0 bg-slate-900 border border-slate-900 p-5 rounded-2xl flex flex-col justify-between shadow-xl"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <div className="space-y-3 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
                    {/* Meaning Bangla */}
                    <div className="bg-slate-950/80 border border-slate-950 p-2.5 rounded-xl">
                      <span className="text-[8px] text-slate-500 uppercase block font-extrabold tracking-wider font-display mb-0.5">Bangla Meaning:</span>
                      <p className="text-xs font-extrabold text-cyan-300 leading-tight">
                        {w.meaningBangla}
                      </p>
                    </div>

                    {/* Example sentence */}
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase block font-extrabold tracking-wider font-display">Real-World Sentence:</span>
                      <p className="text-[11px] text-slate-300 leading-relaxed italic mt-0.5">
                        "{w.example}"
                      </p>
                    </div>

                    {/* Memory trick */}
                    <div className="border-l border-emerald-500/30 pl-2">
                      <span className="text-[8px] text-emerald-400 uppercase block font-extrabold tracking-wider font-display">Memory Mnemonic Trick:</span>
                      <p className="text-[10px] text-slate-400 leading-relaxed">
                        {w.memoryTrick}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-900 text-center text-[9px] text-slate-500 font-extrabold uppercase tracking-wider font-display">
                    Flip back to study pronunciation
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredWords.length === 0 && (
        <div className="text-center py-12 bg-slate-900/10 border border-slate-900 rounded-2xl">
          <HelpCircle className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-white font-display">No words found match filters</h3>
          <p className="text-xs text-slate-500 mt-1">Try resetting the vocabulary or changing filters above.</p>
        </div>
      )}
    </div>
  );
}
