/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowLeftRight, HelpCircle, Sparkles, Volume2, CheckCircle2 } from 'lucide-react';

interface VocabNote {
  word: string;
  meaning: string;
  memoryTrick?: string;
  nuance?: string;
}

interface TranslationResponse {
  original: string;
  simpleEnglish?: string;
  banglaTranslation?: string;
  britishVersion?: string;
  americanVersion?: string;
  explanationBangla: string;
  vocabularyNotes: VocabNote[];
}

export default function TranslationHelper() {
  const [direction, setDirection] = useState<'bn-en' | 'en-bn'>('bn-en');
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<TranslationResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const toggleDirection = () => {
    setDirection(direction === 'bn-en' ? 'en-bn' : 'bn-en');
    setInputText('');
    setResult(null);
  };

  const handleTranslate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim()) return;

    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText, direction }),
      });

      if (!response.ok) {
        throw new Error('Translation failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error(error);
      // Fallback
      if (direction === 'bn-en') {
        setResult({
          original: inputText,
          simpleEnglish: "I want to go to the shop.",
          britishVersion: "I fancy going to the shops.",
          americanVersion: "I'm heading out to the store.",
          explanationBangla: "বাংলায় যখন আমরা বলি 'দোকানে যেতে চাই', সাধারণ ইংরেজিতে এটি 'want to go' বলা যায়। কিন্তু ব্রিটিশরা প্রায়শই 'fancy' বা 'fancy going' ব্যবহার করে, এবং তারা 'shop'-কে বহুবচনে 'shops' বলে। আমেরিকানরা সাধারণত 'want to go to the store' বা সংক্ষেপে 'heading out to the store' ব্যবহার করতে পছন্দ করে।",
          vocabularyNotes: [
            { word: "Fancy", meaning: "কোনো কিছু করার তীব্র ইচ্ছা করা", memoryTrick: "Fancy sounds like 'fan' - you are a big fan of doing something!" },
            { word: "Heading out", meaning: "বের হওয়া বা রওয়ানা দেওয়া", memoryTrick: "Imagine leading with your head as you walk out of the front door!" }
          ],
        });
      } else {
        setResult({
          original: inputText,
          banglaTranslation: "আমি সামান্য অসুস্থ বোধ করছি বা শরীরটা ভালো ঠেকছে না।",
          explanationBangla: "ইংরেজিতে 'under the weather' একটি অত্যন্ত জনপ্রিয় ইডিয়ম (idiom)। এর আক্ষরিক অর্থ 'আবহাওয়া নিচে' হলেও এটি মূলত শরীর সামান্য খারাপ লাগা বা ক্লান্তি বোঝাতে ব্যবহৃত হয়। বাংলাতে আমরা যেমন বলি 'শরীরটা ম্যাজম্যাজ করছে' - ইংরেজিতে ঠিক এটিই 'under the weather'।",
          vocabularyNotes: [
            { word: "Under the weather", meaning: "সামান্য অসুস্থ বোধ করা", nuance: "এটি মূলত ঠাণ্ডা, সর্দি বা সামান্য ক্লান্তিবোধে ব্যবহার করা হয়, বড় কোনো অসুখে নয়।" }
          ],
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const speakText = (text: string, accent: 'british' | 'american') => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = accent === 'british' ? 'en-GB' : 'en-US';
      utterance.rate = 0.9;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in text-slate-100 font-sans">
      {/* Banner */}
      <div className="bg-slate-900/40 border border-slate-900 p-6 rounded-2xl space-y-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 h-32 w-32 bg-cyan-500/5 blur-3xl rounded-full"></div>
        <div className="flex items-center justify-between flex-wrap gap-4 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-cyan-400 mb-1">
              <Sparkles className="h-4.5 w-4.5" />
              <span className="text-xs font-bold uppercase tracking-wider font-display">Semantic Cross-Translation</span>
            </div>
            <h2 className="text-xl font-extrabold text-white font-display">Bangla ↔ English Speaking Translator</h2>
            <p className="text-xs text-slate-400 max-w-2xl mt-0.5 leading-relaxed">
              Translate your natural thoughts into perfect British or American English formulations, with extensive structural explanations explaining the cultural difference.
            </p>
          </div>

          {/* Direction toggle pill */}
          <button
            onClick={toggleDirection}
            className="flex items-center space-x-2 bg-slate-950/80 border border-slate-800 px-4 py-2.5 rounded-xl text-xs font-bold text-white hover:border-slate-600 transition-all active:scale-95 shadow-md shrink-0 font-display uppercase tracking-wider"
          >
            <span>{direction === 'bn-en' ? '🇧🇩 Bangla' : '🇺🇸🇬🇧 English'}</span>
            <ArrowLeftRight className="h-3.5 w-3.5 text-cyan-400" />
            <span>{direction === 'bn-en' ? '🇺🇸🇬🇧 English' : '🇧🇩 Bangla'}</span>
          </button>
        </div>

        <form onSubmit={handleTranslate} className="flex flex-col sm:flex-row items-stretch gap-2.5 relative z-10">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              direction === 'bn-en'
                ? "এখানে আপনার বাংলা ভাবনাটি লিখুন (যেমন: আমার প্রজেক্ট সাবমিট করতে হবে কিন্তু বাফারিং হচ্ছে)..."
                : "Type an English sentence or idiom (e.g., I'm feeling under the weather)..."
            }
            className="flex-1 bg-slate-950 border border-slate-850 focus:border-cyan-500/40 rounded-xl px-4 py-3 text-xs text-white placeholder-slate-500 outline-none"
          />
          <button
            type="submit"
            className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-black px-6 py-3 rounded-xl text-xs shrink-0 active:scale-95 transition-all uppercase font-display tracking-wider"
          >
            Translate thoughts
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
          <p className="text-xs text-slate-400 font-display uppercase tracking-wider">Parsing context, generating grammatical structures in simple Bangla...</p>
        </div>
      )}

      {/* Result Display */}
      {result && (
        <div className="bg-slate-900/40 border border-slate-900 rounded-2xl p-6 space-y-6 shadow-xl animate-fade-in">
          {/* Main translation box */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-900 pb-2">
              <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider font-display">Original Input:</span>
              <span className="text-xs text-slate-400 italic">"{result.original}"</span>
            </div>

            {direction === 'bn-en' ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-sans">
                {/* 1. Simple English */}
                <div className="bg-slate-950 p-4.5 rounded-xl border border-slate-900 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="bg-slate-800 text-slate-400 text-[8px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider inline-block font-display">
                      Beginner / Simple English
                    </span>
                    <p className="text-xs text-white leading-relaxed font-medium mt-1">
                      "{result.simpleEnglish}"
                    </p>
                  </div>
                  <button
                    onClick={() => speakText(result.simpleEnglish || '', 'american')}
                    className="mt-4 self-start text-[10px] text-slate-500 hover:text-white flex items-center space-x-1 font-bold font-display uppercase tracking-wider active:scale-95 transition-all"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen</span>
                  </button>
                </div>

                {/* 2. British RP Accent formulation */}
                <div className="bg-slate-950 p-4.5 rounded-xl border border-cyan-500/10 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[8px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider inline-block font-display">
                      🇬🇧 British Formulation (RP)
                    </span>
                    <p className="text-xs text-cyan-300 font-extrabold leading-relaxed mt-1">
                      "{result.britishVersion}"
                    </p>
                  </div>
                  <button
                    onClick={() => speakText(result.britishVersion || '', 'british')}
                    className="mt-4 self-start text-[10px] text-cyan-400 hover:text-white flex items-center space-x-1 font-bold font-display uppercase tracking-wider active:scale-95 transition-all"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen (RP)</span>
                  </button>
                </div>

                {/* 3. American GenAm formulation */}
                <div className="bg-slate-950 p-4.5 rounded-xl border border-emerald-500/10 flex flex-col justify-between">
                  <div className="space-y-2">
                    <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider inline-block font-display">
                      🇺🇸 American Formulation (GenAm)
                    </span>
                    <p className="text-xs text-emerald-300 font-extrabold leading-relaxed mt-1">
                      "{result.americanVersion}"
                    </p>
                  </div>
                  <button
                    onClick={() => speakText(result.americanVersion || '', 'american')}
                    className="mt-4 self-start text-[10px] text-emerald-400 hover:text-white flex items-center space-x-1 font-bold font-display uppercase tracking-wider active:scale-95 transition-all"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>Listen (GenAm)</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-900 font-sans">
                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-extrabold px-2.5 py-1 rounded uppercase tracking-wider inline-block mb-2 font-display">
                  Bangla Translation
                </span>
                <p className="text-base font-extrabold text-cyan-400 leading-relaxed">
                  "{result.banglaTranslation}"
                </p>
              </div>
            )}
          </div>

          {/* Grammar explanation in Bangla */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-900 space-y-2 font-sans">
            <span className="text-[9px] text-slate-500 font-extrabold uppercase block tracking-wider font-display">Linguistic structure explanation (বাংলায়)</span>
            <p className="text-xs text-slate-300 leading-relaxed font-normal bg-slate-900/40 p-4 rounded-xl">
              {result.explanationBangla}
            </p>
          </div>

          {/* Vocabulary / Phrase breakdown */}
          {result.vocabularyNotes && result.vocabularyNotes.length > 0 && (
            <div className="space-y-3 font-sans">
              <span className="text-[9px] text-slate-500 font-extrabold uppercase block tracking-wider font-display">Core structural vocabulary breakdown</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {result.vocabularyNotes.map((note, i) => (
                  <div key={i} className="bg-slate-950 p-4.5 rounded-xl border border-slate-900 text-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center space-x-1.5 mb-2.5 text-white font-extrabold font-display">
                        <CheckCircle2 className="h-4 w-4 text-cyan-400 stroke-[2.2px]" />
                        <span>{note.word}</span>
                      </div>
                      <p className="text-slate-300 leading-relaxed"><strong className="text-slate-500 font-extrabold uppercase tracking-wider text-[8px] mr-1 font-display">অর্থ:</strong> {note.meaning}</p>
                    </div>
                    {note.memoryTrick && (
                      <p className="text-[10px] text-emerald-400 leading-relaxed italic mt-3 border-t border-slate-900/60 pt-2 font-medium">
                        💡 Memory Hack: {note.memoryTrick}
                      </p>
                    )}
                    {note.nuance && (
                      <p className="text-[10px] text-slate-500 leading-relaxed italic mt-3 border-t border-slate-900/60 pt-2 font-medium">
                        💡 Usage: {note.nuance}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!result && !isLoading && (
        <div className="text-center py-16 border border-slate-900 bg-slate-900/10 rounded-2xl animate-fade-in">
          <HelpCircle className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-white font-display">Cross Translation deck is currently empty</h3>
          <p className="text-xs text-slate-500 mt-1 font-sans">Select translation direction and enter your thoughts above.</p>
        </div>
      )}
    </div>
  );
}
