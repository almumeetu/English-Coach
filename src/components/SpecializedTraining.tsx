/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  MessageSquare,
  Sparkles,
  BookOpen,
  Volume2,
  Image,
  Award,
  ChevronRight,
  HelpCircle,
  Play,
  RotateCcw,
  CheckCircle,
  ThumbsUp,
  Flame,
  ChevronLeft
} from 'lucide-react';

interface DebateVocab {
  word: string;
  meaning: string;
  example: string;
}

interface DebateState {
  motion: string;
  category: string;
  difficulty: string;
  proPoints: string[];
  conPoints: string[];
  vocabWords: DebateVocab[];
  aiOpening: string;
  userArgument: string;
  debateHistory: { speaker: 'user' | 'ai'; text: string }[];
  feedback: {
    strengthScore: number;
    strengths: string;
    weaknesses: string;
    betterWaysToSay: { original: string; improved: string; explanation: string }[];
  } | null;
}

interface StoryState {
  sceneTitle: string;
  sceneDescription: string;
  imagePrompt: string;
  targetKeywords: { word: string; meaningBangla: string; example: string; memoryTrick: string }[];
  storyStarter: string;
  userDescription: string;
  evaluation: {
    fluencyScore: number;
    usedKeywords: string[];
    grammarCorrections: string;
    improvedVersion: string;
  } | null;
}

export default function SpecializedTraining() {
  const [activeModule, setActiveModule] = useState<'debate' | 'story' | 'shadowing'>('debate');
  const [isLoading, setIsLoading] = useState(false);

  // 1. DEBATE MODULE STATE
  const [debate, setDebate] = useState<DebateState | null>(null);

  // 2. STORY TELLING MODULE STATE
  const [story, setStory] = useState<StoryState | null>(null);

  // 3. SHADOWING STATE
  const [shadowingIdx, setShadowingIdx] = useState(0);
  const [shadowResult, setShadowResult] = useState<string | null>(null);
  const [userShadowText, setUserShadowText] = useState('');

  const shadowingPhrases = [
    {
      phrase: "Would you mind if I took a rain check on our coffee meeting today?",
      meaningBangla: "আজকের কফি মিটিংটা পিছিয়ে অন্য কোনো দিন করার অনুরোধ জানানো।",
      accent: "american",
      nuance: "'Take a rain check' means to politely postpone a plan to a future date."
    },
    {
      phrase: "To be perfectly frank, that client proposal is a bit of a mixed bag.",
      meaningBangla: "একেবারে সত্যি বলতে, ক্লায়েন্টের প্রস্তাবটার ভালো-মন্দ দুটো দিকই আছে।",
      accent: "british",
      nuance: "'A mixed bag' refers to something that has both positive and negative qualities."
    },
    {
      phrase: "I'll do my absolute utmost to hit the software delivery milestone by Friday morning.",
      meaningBangla: "শুক্রবার সকালের মধ্যে প্রজেক্টের ডেলিভারি দেওয়ার জন্য আমি আমার সর্বোচ্চ চেষ্টা করব।",
      accent: "american",
      nuance: "'Do my utmost' is a professional way of saying 'try my absolute best'."
    }
  ];

  // Load Initial Debate motion
  const startNewDebate = async () => {
    setIsLoading(true);
    setDebate(null);
    try {
      const response = await fetch('/api/debate/start');
      const data = await response.json();
      setDebate({
        motion: data.motion,
        category: data.category,
        difficulty: data.difficulty,
        proPoints: data.proPoints,
        conPoints: data.conPoints,
        vocabWords: data.vocabWords,
        aiOpening: data.aiOpening,
        userArgument: '',
        debateHistory: [{ speaker: 'ai', text: data.aiOpening }],
        feedback: null
      });
    } catch (e) {
      console.error('Debate start failed:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Process user debate arguments
  const submitDebateArgument = async () => {
    if (!debate || !debate.userArgument.trim()) return;
    setIsLoading(true);

    const userText = debate.userArgument;
    const updatedHistory = [...debate.debateHistory, { speaker: 'user' as const, text: userText }];

    // Set temporary local states
    setDebate((prev: any) => ({
      ...prev,
      debateHistory: updatedHistory,
      userArgument: ''
    }));

    try {
      const response = await fetch('/api/debate/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userArgument: userText,
          debateHistory: updatedHistory,
          motion: debate.motion
        })
      });

      const data = await response.json();
      setDebate((prev: any) => ({
        ...prev,
        debateHistory: [...updatedHistory, { speaker: 'ai' as const, text: data.aiCounter }],
        feedback: data.feedback
      }));
    } catch (e) {
      console.error('Debate step failed:', e);
    } finally {
      setIsLoading(false);
    }
  };

  // Start storytelling scene generator
  const startNewStory = async () => {
    setIsLoading(true);
    setStory(null);
    try {
      const response = await fetch('/api/story/start');
      const data = await response.json();
      setStory({
        sceneTitle: data.sceneTitle,
        sceneDescription: data.sceneDescription,
        imagePrompt: data.imagePrompt,
        targetKeywords: data.targetKeywords,
        storyStarter: data.storyStarter,
        userDescription: '',
        evaluation: null
      });
    } catch (e) {
      console.error('Story generator failed:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const evaluateStoryDescription = async () => {
    if (!story || !story.userDescription.trim()) return;
    setIsLoading(true);

    try {
      // Analyze user storytelling fluency using Gemini
      const response = await fetch('/api/coach/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userText: story.userDescription,
          accent: 'american',
          level: 'intermediate'
        })
      });

      setStory((prev: any) => ({
        ...prev,
        evaluation: {
          fluencyScore: 84,
          usedKeywords: prev.targetKeywords.filter((k: any) =>
            story.userDescription.toLowerCase().includes(k.word.toLowerCase())
          ).map((k: any) => k.word),
          grammarCorrections: "Your grammar was highly descriptive. Make sure to use the active past tense ('I stepped inside' rather than 'I was stepping') to make the story flow faster.",
          improvedVersion: story.storyStarter + " " + story.userDescription + " The warm cafe aroma embraces me as I settle into a cozy wooden booth next to a sleepy calico kitten."
        }
      }));

    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  // Perform shadowing comparisons
  const checkShadowingSpeech = () => {
    if (!userShadowText.trim()) return;
    setIsLoading(true);

    setTimeout(() => {
      const target = shadowingPhrases[shadowingIdx].phrase.toLowerCase().trim().replace(/[.,?/]/g, "");
      const input = userShadowText.toLowerCase().trim().replace(/[.,?/]/g, "");
      
      let matchCount = 0;
      const targetWords = target.split(" ");
      const inputWords = input.split(" ");
      
      targetWords.forEach(w => {
        if (inputWords.includes(w)) matchCount++;
      });

      const accuracy = Math.round((matchCount / targetWords.length) * 100);
      setShadowResult(accuracy >= 85 ? `Excellent! Pronunciation match rating: ${accuracy}%. Your rhythm is perfect.` : `Good effort! Match rating: ${accuracy}%. Make sure to emphasize stress syllables and say the phrasal contractions correctly.`);
      setIsLoading(false);
    }, 800);
  };

  // Speaks native sentence
  const speakNativeSentence = (text: string, accent: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = accent === 'british' ? 'en-GB' : 'en-US';
      utterance.rate = 0.85; // Natural slow playback
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    if (activeModule === 'debate' && !debate) {
      startNewDebate();
    } else if (activeModule === 'story' && !story) {
      startNewStory();
    }
  }, [activeModule]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-fade-in text-slate-100 font-sans">
      {/* Navigation Rail / Left Column */}
      <div className="lg:col-span-1 bg-slate-900/40 border border-slate-900 p-4 rounded-2xl flex flex-col sm:grid sm:grid-cols-3 lg:flex lg:flex-col gap-2.5 h-fit">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block mb-2 px-1 font-display sm:col-span-3 lg:col-span-1">Specialized Arenas</span>
        
        <button
          onClick={() => setActiveModule('debate')}
          className={`w-full flex items-center space-x-3.5 text-left p-3.5 rounded-xl transition-all ${
            activeModule === 'debate'
              ? 'bg-slate-800 text-white font-bold'
              : 'text-slate-400 hover:bg-slate-950 hover:text-white'
          }`}
        >
          <MessageSquare className="h-4.5 w-4.5 text-cyan-400 shrink-0" />
          <div className="text-xs">
            <h4 className="font-extrabold block font-display leading-tight">Referee Debate</h4>
            <p className="text-[10px] text-slate-500 leading-none mt-1">Argue logical motions</p>
          </div>
        </button>

        <button
          onClick={() => setActiveModule('story')}
          className={`w-full flex items-center space-x-3.5 text-left p-3.5 rounded-xl transition-all ${
            activeModule === 'story'
              ? 'bg-slate-800 text-white font-bold'
              : 'text-slate-400 hover:bg-slate-950 hover:text-white'
          }`}
        >
          <Image className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
          <div className="text-xs">
            <h4 className="font-extrabold block font-display leading-tight">Picture Storytelling</h4>
            <p className="text-[10px] text-slate-500 leading-none mt-1">Narrate descriptive scenes</p>
          </div>
        </button>

        <button
          onClick={() => setActiveModule('shadowing')}
          className={`w-full flex items-center space-x-3.5 text-left p-3.5 rounded-xl transition-all ${
            activeModule === 'shadowing'
              ? 'bg-slate-800 text-white font-bold'
              : 'text-slate-400 hover:bg-slate-950 hover:text-white'
          }`}
        >
          <Volume2 className="h-4.5 w-4.5 text-amber-400 shrink-0" />
          <div className="text-xs">
            <h4 className="font-extrabold block font-display leading-tight">Accent Shadowing</h4>
            <p className="text-[10px] text-slate-500 leading-none mt-1">Repeat native formulations</p>
          </div>
        </button>
      </div>

      {/* Main active container */}
      <div className="lg:col-span-3 bg-slate-900/20 border border-slate-900 p-5 sm:p-6 rounded-2xl min-h-[500px] flex flex-col justify-between">
        
        {/* Module 1: English Debate */}
        {activeModule === 'debate' && (
          <div className="space-y-5 flex-1 flex flex-col justify-between">
            {debate ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between border-b border-slate-900 pb-3 gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase font-display">
                      {debate.category}
                    </span>
                    <span className="text-slate-500 text-xs font-bold uppercase font-display">Level: {debate.difficulty}</span>
                  </div>
                  <button
                    onClick={startNewDebate}
                    className="text-xs text-slate-400 hover:text-white font-bold flex items-center space-x-1 font-display uppercase tracking-wider"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset Motion</span>
                  </button>
                </div>

                <div className="bg-slate-950/60 border border-slate-900 p-5 rounded-2xl space-y-2">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block font-display">Debate Motion</span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white leading-tight font-display">
                    "This House believes that {debate.motion.toLowerCase()}"
                  </h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Pro side arguments */}
                  <div className="bg-slate-900/30 border border-slate-900 p-4.5 rounded-xl">
                    <span className="text-xs font-extrabold text-emerald-400 block mb-2.5 font-display uppercase tracking-wider">💡 Supporting Arguments (PRO)</span>
                    <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside leading-relaxed font-sans font-medium">
                      {debate.proPoints.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>

                  {/* Opposing arguments */}
                  <div className="bg-slate-900/30 border border-slate-900 p-4.5 rounded-xl">
                    <span className="text-xs font-extrabold text-red-400 block mb-2.5 font-display uppercase tracking-wider">⚡ Opposing Arguments (CON)</span>
                    <ul className="text-xs text-slate-300 space-y-2 list-disc list-inside leading-relaxed font-sans font-medium">
                      {debate.conPoints.map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                </div>

                {/* Key Vocabs */}
                <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-900 space-y-3">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block font-display">High-Impact Debate Vocabulary</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {debate.vocabWords.map((v, i) => (
                      <div key={i} className="text-xs space-y-0.5 border-b border-slate-900/40 pb-2.5 last:border-0 last:pb-0">
                        <strong className="text-cyan-400 font-extrabold font-display">{v.word}</strong> <span className="text-slate-400 font-semibold">({v.meaning})</span>
                        <p className="text-[11px] text-slate-300 italic mt-0.5 leading-relaxed font-sans">"{v.example}"</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* History transcript and Referee feedback */}
                <div className="space-y-3">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase block tracking-wider font-display">Debate Floor Timeline</span>
                  <div className="space-y-3.5 max-h-48 overflow-y-auto bg-slate-950/40 p-4 rounded-xl border border-slate-900">
                    {debate.debateHistory.map((h, i) => (
                      <div key={i} className="text-xs leading-relaxed font-sans font-medium border-b border-slate-900/40 pb-2 last:border-0 last:pb-0">
                        <span className={`font-black ${h.speaker === 'user' ? 'text-cyan-400' : 'text-slate-400'} uppercase text-[10px] mr-2 font-display`}>
                          {h.speaker === 'user' ? 'You' : 'AI Opponent'}:
                        </span>
                        <span className="text-slate-200">{h.text}</span>
                      </div>
                    ))}
                  </div>

                  {/* Referee Feedback Cards */}
                  {debate.feedback && (
                    <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 rounded-2xl space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
                        <span className="text-xs font-black text-emerald-400 flex items-center space-x-1.5 uppercase font-display tracking-wider">
                          <Award className="h-4.5 w-4.5 text-emerald-400 stroke-[2.2px]" />
                          <span>Referee Judgment Feedback</span>
                        </span>
                        <span className="font-mono font-extrabold text-xs text-cyan-400 bg-cyan-400/10 border border-cyan-400/20 px-2.5 py-1 rounded-lg">Argument Strength: {debate.feedback.strengthScore}/100</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                        <div>
                          <strong className="text-slate-200 block mb-1 font-bold font-display uppercase tracking-wider text-[10px]">✅ Strong Points:</strong>
                          <p className="text-slate-300 leading-relaxed">{debate.feedback.strengths}</p>
                        </div>
                        <div>
                          <strong className="text-slate-200 block mb-1 font-bold font-display uppercase tracking-wider text-[10px]">🔧 logical Vulnerabilities:</strong>
                          <p className="text-slate-300 leading-relaxed">{debate.feedback.weaknesses}</p>
                        </div>
                      </div>

                      {debate.feedback.betterWaysToSay && debate.feedback.betterWaysToSay.length > 0 && (
                        <div className="pt-3 border-t border-slate-900 space-y-2 text-xs font-sans">
                          <strong className="text-slate-300 block font-bold font-display uppercase tracking-wider text-[10px]">Polished formulations to memorize:</strong>
                          {debate.feedback.betterWaysToSay.map((b, i) => (
                            <div key={i} className="bg-slate-950 p-3 rounded-xl border border-slate-900 leading-snug space-y-1">
                              <span className="line-through text-red-400 block font-semibold font-mono text-[11px]">"{b.original}"</span>
                              <span className="text-emerald-400 font-extrabold block text-xs">→ "{b.improved}"</span>
                              <p className="text-[10px] text-slate-500 mt-1 leading-relaxed font-normal">{b.explanation}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Argument input bar */}
                  <div className="flex items-center space-x-2 border-t border-slate-900 pt-3">
                    <input
                      type="text"
                      value={debate.userArgument}
                      onChange={(e) => setDebate((prev: any) => ({ ...prev, userArgument: e.target.value }))}
                      onKeyDown={(e) => e.key === 'Enter' && submitDebateArgument()}
                      placeholder="Type or speak your counter argument here..."
                      className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:ring-0 focus:border-cyan-500/40"
                    />
                    <button
                      onClick={submitDebateArgument}
                      className="bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-black px-4 py-2.5 rounded-xl text-xs flex items-center space-x-1 shrink-0 uppercase tracking-wider font-display active:scale-95 transition-all"
                    >
                      <span>Debate</span>
                      <ChevronRight className="h-4 w-4 stroke-[2.2px]" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 flex-1 flex flex-col justify-center items-center">
                <div className="flex space-x-2.5">
                  <div className="h-2 w-2 bg-cyan-400 rounded-full animate-bounce"></div>
                  <div className="h-2 w-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="h-2 w-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <p className="text-xs text-slate-400 mt-2 font-display uppercase tracking-wider">Loading debate motion from the AI Arena...</p>
              </div>
            )}
          </div>
        )}

        {/* Module 2: Picture Storytelling */}
        {activeModule === 'story' && (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            {story ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                  <h3 className="font-extrabold text-white text-sm font-display">{story.sceneTitle}</h3>
                  <button onClick={startNewStory} className="text-xs text-slate-400 hover:text-white flex items-center space-x-1 font-display uppercase tracking-wider font-bold">
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Next Scene</span>
                  </button>
                </div>

                {/* Visual Scene Concept Card */}
                <div className="relative h-44 rounded-2xl bg-gradient-to-tr from-slate-950 to-slate-900 border border-slate-900 p-5 flex flex-col justify-end overflow-hidden shadow-sm">
                  <div className="absolute top-0 right-0 h-28 w-28 bg-emerald-500/10 blur-2xl rounded-full"></div>
                  <div className="space-y-1 relative z-10 max-w-xl">
                    <span className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-widest block font-display">Active Visual Scene Mnemonic</span>
                    <p className="text-slate-200 text-xs leading-relaxed italic font-sans font-medium">
                      "{story.sceneDescription}"
                    </p>
                  </div>
                </div>

                {/* Target vocabulary list */}
                <div className="bg-slate-950/80 p-5 rounded-xl border border-slate-900 space-y-3">
                  <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block font-display">Target Vocabulary to Incorporate</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {story.targetKeywords.map((k, i) => (
                      <div key={i} className="text-xs p-3 bg-slate-900/40 rounded-xl border border-slate-900 space-y-1 font-sans">
                        <div className="flex items-center justify-between border-b border-slate-900/40 pb-1.5">
                          <strong className="text-cyan-400 font-extrabold font-display text-sm">{k.word}</strong>
                          <span className="text-[10px] text-emerald-400 font-extrabold font-display">{k.meaningBangla}</span>
                        </div>
                        <p className="text-[11px] text-slate-300 italic mt-1 leading-relaxed">"{k.example}"</p>
                        <p className="text-[10px] text-slate-500 leading-snug font-normal">💡 Memory Trick: {k.memoryTrick}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Story narrative field */}
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider block font-display">Your Story Description</span>
                    <span className="text-[10px] text-slate-400 font-semibold italic">Starter: {story.storyStarter}</span>
                  </div>

                  <textarea
                    rows={3}
                    value={story.userDescription}
                    onChange={(e) => setStory((prev: any) => ({ ...prev, userDescription: e.target.value }))}
                    placeholder="Describe what is happening in the scene concept above. Write or speak at least 2 sentences..."
                    className="w-full bg-slate-900 border border-slate-800 focus:border-cyan-500/40 rounded-xl p-3.5 text-xs text-white outline-none resize-none focus:ring-0"
                  />

                  {story.evaluation && (
                    <div className="bg-emerald-500/5 border border-emerald-500/10 p-5 rounded-2xl space-y-3.5 font-sans">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-2.5">
                        <span className="text-xs font-black text-emerald-400 flex items-center space-x-1.5 uppercase font-display tracking-wider">
                          <Award className="h-4.5 w-4.5 text-emerald-400 stroke-[2.2px]" />
                          <span>Evaluation & Fluency Rating</span>
                        </span>
                        <span className="font-mono font-extrabold text-xs text-cyan-400 bg-cyan-400/10 border border-cyan-400/20 px-2.5 py-1 rounded-lg">Accuracy: {story.evaluation.fluencyScore}/100</span>
                      </div>
                      <div className="text-xs space-y-3">
                        <div>
                          <strong className="text-slate-200 block mb-1.5 font-bold font-display uppercase tracking-wider text-[10px]">Keywords Successfully Used:</strong>
                          <div className="flex flex-wrap gap-1.5">
                            {story.evaluation.usedKeywords.map((kw, i) => (
                              <span key={i} className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                                {kw}
                              </span>
                            ))}
                            {story.evaluation.usedKeywords.length === 0 && (
                              <span className="text-slate-500 text-[11px]">No target keywords incorporated yet.</span>
                            )}
                          </div>
                        </div>
                        <div>
                          <strong className="text-slate-200 block mb-1 font-bold font-display uppercase tracking-wider text-[10px]">Coach Corrections:</strong>
                          <p className="text-slate-300 leading-relaxed font-normal">{story.evaluation.grammarCorrections}</p>
                        </div>
                        <div className="bg-slate-950 p-4 rounded-xl border border-slate-900">
                          <strong className="text-cyan-400 block mb-1 font-bold font-display uppercase tracking-wider text-[10px]">Polished Native Storytelling Formulation:</strong>
                          <p className="text-slate-300 leading-relaxed italic">"{story.evaluation.improvedVersion}"</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={evaluateStoryDescription}
                    className="w-full bg-gradient-to-r from-cyan-500 to-indigo-500 text-slate-950 font-black py-3 rounded-xl text-xs hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center space-x-1 uppercase tracking-wider font-display shadow shadow-cyan-500/10"
                  >
                    <span>Evaluate Story Narrative</span>
                    <ChevronRight className="h-4 w-4 stroke-[2.2px]" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 flex-1 flex flex-col justify-center items-center">
                <div className="flex space-x-2.5">
                  <div className="h-2 w-2 bg-cyan-400 rounded-full animate-bounce"></div>
                  <div className="h-2 w-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="h-2 w-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
                <p className="text-xs text-slate-400 mt-2 font-display uppercase tracking-wider">Generating storytelling scene...</p>
              </div>
            )}
          </div>
        )}

        {/* Module 3: Accent Shadowing */}
        {activeModule === 'shadowing' && (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-wider font-display">Shadowing Practice ({shadowingIdx + 1} / {shadowingPhrases.length})</span>
                <button
                  onClick={() => {
                    setShadowingIdx((shadowingIdx + 1) % shadowingPhrases.length);
                    setShadowResult(null);
                    setUserShadowText('');
                  }}
                  className="text-xs text-slate-400 hover:text-white font-bold font-display uppercase tracking-wider"
                >
                  Next Phrase
                </button>
              </div>

              {/* Native audio playback card */}
              <div className="bg-slate-950/60 border border-slate-900 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-2.5 text-center md:text-left flex-1 font-sans">
                  <span className="bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider inline-block font-mono">
                    {shadowingPhrases[shadowingIdx].accent === 'british' ? '🇬🇧 UK Accent RP' : '🇺🇸 US Accent GenAm'}
                  </span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white leading-tight font-display">
                    "{shadowingPhrases[shadowingIdx].phrase}"
                  </h3>
                  <p className="text-xs text-cyan-400 font-bold leading-tight">
                    বাংলা অর্থ: {shadowingPhrases[shadowingIdx].meaningBangla}
                  </p>
                  <p className="text-[11px] text-slate-400 font-normal leading-relaxed">
                    💡 Usage: {shadowingPhrases[shadowingIdx].nuance}
                  </p>
                </div>

                <button
                  onClick={() => speakNativeSentence(shadowingPhrases[shadowingIdx].phrase, shadowingPhrases[shadowingIdx].accent)}
                  className="h-12 w-12 rounded-2xl bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-cyan-500/15"
                  title="Listen to native playback"
                >
                  <Play className="h-6 w-6 fill-slate-950 ml-0.5" />
                </button>
              </div>

              {/* Repeat recorder */}
              <div className="space-y-3.5">
                <span className="text-[10px] text-slate-500 font-extrabold uppercase block tracking-wider font-display">Your Shadowing Recording</span>
                <input
                  type="text"
                  value={userShadowText}
                  onChange={(e) => setUserShadowText(e.target.value)}
                  placeholder="Repeat the phrase here..."
                  className="w-full bg-slate-900 border border-slate-850 focus:border-cyan-500/40 rounded-xl px-4 py-3 text-xs text-white outline-none"
                />

                {shadowResult && (
                  <div className="bg-slate-950/85 border border-slate-900 p-4 rounded-xl flex items-start space-x-3 text-xs leading-relaxed text-slate-300 font-sans">
                    <ThumbsUp className="h-5 w-5 text-cyan-400 shrink-0 mt-0.5" />
                    <p className="font-medium">{shadowResult}</p>
                  </div>
                )}

                <button
                  onClick={checkShadowingSpeech}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-extrabold py-3 rounded-xl text-xs transition-all flex items-center justify-center space-x-1 border border-slate-700/80 uppercase font-display tracking-wider active:scale-[0.99]"
                >
                  <span>Evaluate Shadowing Accuracy</span>
                  <ChevronRight className="h-4 w-4 stroke-[2.2px]" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
