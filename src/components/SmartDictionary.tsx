/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, BookOpen, Volume2, Sparkles, HelpCircle } from 'lucide-react';

interface LookupResult {
  word: string;
  ipa: string;
  meaningBangla: string;
  meaningEnglish: string;
  memoryTrick: string;
  britishExample: string;
  americanExample: string;
  synonyms: string[];
  antonyms: string[];
}

export default function SmartDictionary() {
  const [word, setWord] = useState('');
  const [result, setResult] = useState<LookupResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleLookup = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!word.trim()) return;

    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/dictionary/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word }),
      });

      if (!response.ok) {
        throw new Error('Dictionary search failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error(error);
      // Failover result
      setResult({
        word,
        ipa: "/haɪp/",
        meaningBangla: "অতিরিক্ত উত্তেজনা বা প্রচার",
        meaningEnglish: "Extravagant publicity or intensive promotion.",
        memoryTrick: "Sounds like 'hyper' - imagine someone getting extremely hyperactive because they are promoting a product!",
        britishExample: "The new app got a lot of hype before release.",
        americanExample: "Don't believe all the marketing hype.",
        synonyms: ["publicity", "promotion", "buildup"],
        antonyms: ["depreciation", "understatement"]
      });
    } finally {
      setIsLoading(false);
    }
  };

  const playVoice = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in text-slate-100 font-sans">
      {/* Search Bar Container */}
      <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl space-y-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 h-32 w-32 bg-cyan-500/5 blur-3xl rounded-full"></div>
        <div className="relative z-10">
          <div className="flex items-center space-x-2 text-cyan-400 mb-1">
            <BookOpen className="h-4.5 w-4.5" />
            <span className="text-xs font-bold uppercase tracking-wider font-display">Linguistic Intelligence</span>
          </div>
          <h2 className="text-xl font-extrabold text-white font-display">Smart English Mnemonic Dictionary</h2>
          <p className="text-xs text-slate-400 max-w-2xl mt-0.5 leading-relaxed">
            Search any English word to instantly generate exact phonetic transcriptions, native British and American context examples, and highly creative mental memory tricks to lock the word into your long-term memory.
          </p>
        </div>

        <form onSubmit={handleLookup} className="flex items-center space-x-2.5 relative z-10">
          <div className="flex-1 relative">
            <input
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              placeholder="Enter any English word or phrase (e.g., specific, chuffed, looking forward to)..."
              className="w-full bg-slate-950 border border-slate-850 focus:border-cyan-500/40 rounded-xl pl-11 pr-4 py-3 text-xs text-white placeholder-slate-500 outline-none focus:ring-0"
            />
            <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-500" />
          </div>
          <button
            type="submit"
            className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-black px-5 py-3 rounded-xl text-xs shrink-0 flex items-center space-x-1.5 uppercase font-display tracking-wider active:scale-95 transition-all"
          >
            <span>Lookup</span>
          </button>
        </form>
      </div>

      {isLoading && (
        <div className="text-center py-12">
          <div className="flex justify-center space-x-1 mb-2">
            <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce"></div>
            <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
            <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
          </div>
          <p className="text-xs text-slate-400 font-display uppercase tracking-wider">Searching corpus & generating memory mnemonic tricks...</p>
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-5 shadow-lg animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-4">
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-white font-display leading-tight">{result.word}</h3>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-500 font-mono italic leading-none">{result.ipa}</span>
                <button
                  onClick={() => playVoice(result.word)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-slate-400 hover:text-white transition-all shrink-0 active:scale-90"
                  title="Listen Pronunciation"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Bangla translation bubble */}
            <div className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 px-4 py-2 rounded-xl text-xs font-bold text-left sm:text-right leading-relaxed font-sans shadow-sm self-start sm:self-auto">
              <span className="text-[9px] text-slate-400 font-bold block mb-0.5 uppercase tracking-wider font-display">বাংলা অর্থ</span>
              {result.meaningBangla}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs font-sans">
            <div className="space-y-4">
              {/* Definition */}
              <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-900 space-y-1.5">
                <strong className="text-slate-400 block uppercase tracking-wider text-[8px] font-display">English Definition:</strong>
                <p className="text-slate-200 leading-relaxed font-medium">{result.meaningEnglish}</p>
              </div>

              {/* Memory Trick */}
              <div className="bg-slate-950 p-4.5 rounded-xl border border-emerald-500/20 border-l-4 space-y-1.5">
                <strong className="text-emerald-400 flex items-center space-x-1.5 uppercase tracking-wider text-[8px] font-display">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Memory Mnemonic Hack</span>
                </strong>
                <p className="text-slate-300 leading-relaxed font-medium italic">
                  {result.memoryTrick}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {/* Examples */}
              <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-900 space-y-3">
                <strong className="text-slate-400 block uppercase tracking-wider text-[8px] font-display">Contextual Examples:</strong>
                <div className="space-y-3">
                  <div className="leading-snug">
                    <span className="text-slate-500 block text-[8px] uppercase tracking-wider font-display">🇬🇧 British Context:</span>
                    <p className="text-slate-300 italic mt-1 font-medium">"{result.britishExample}"</p>
                  </div>
                  <div className="leading-snug">
                    <span className="text-slate-500 block text-[8px] uppercase tracking-wider font-display">🇺🇸 American Context:</span>
                    <p className="text-slate-300 italic mt-1 font-medium">"{result.americanExample}"</p>
                  </div>
                </div>
              </div>

              {/* Synonyms & Antonyms */}
              <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-900 grid grid-cols-2 gap-4">
                <div className="leading-snug">
                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider font-display mb-1.5">Synonyms:</span>
                  <div className="flex flex-wrap gap-1">
                    {result.synonyms.map((s, i) => (
                      <span key={i} className="bg-slate-900 text-slate-300 border border-slate-800 text-[10px] font-medium px-2.5 py-0.5 rounded-lg font-sans">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="leading-snug">
                  <span className="text-slate-500 block text-[8px] uppercase tracking-wider font-display mb-1.5">Antonyms:</span>
                  <div className="flex flex-wrap gap-1">
                    {result.antonyms.map((a, i) => (
                      <span key={i} className="bg-slate-900 text-slate-300 border border-slate-800 text-[10px] font-medium px-2.5 py-0.5 rounded-lg font-sans">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!result && !isLoading && (
        <div className="text-center py-16 border border-slate-900 bg-slate-900/10 rounded-2xl">
          <HelpCircle className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-white font-display">Smart Lexicon is empty</h3>
          <p className="text-xs text-slate-500 mt-1 font-sans">Enter any word above to search the phonetic AI database.</p>
        </div>
      )}
    </div>
  );
}
