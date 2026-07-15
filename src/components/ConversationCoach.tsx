/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Play,
  RotateCcw,
  Sparkles,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  HelpCircle,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  Globe,
  Award,
  Check
} from 'lucide-react';
import { ChatMessage, AccentPreference, SpeakingLevel, UserProfile, RoleplayScenario } from '../types';

interface ConversationCoachProps {
  profile: UserProfile;
  activeScenario?: RoleplayScenario;
  activeChallengeId?: string;
  onSelectTab: (tab: any) => void;
  onAddXP: (xp: number, coins: number) => void;
}

declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

export default function ConversationCoach({
  profile,
  activeScenario,
  activeChallengeId,
  onSelectTab,
  onAddXP,
}: ConversationCoachProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [voicePlaybackEnabled, setVoicePlaybackEnabled] = useState(true);
  const [activeAnalysisMsgId, setActiveAnalysisMsgId] = useState<string | null>(null);
  
  // Local settings mirroring profile
  const [accent, setAccent] = useState<AccentPreference>(profile.accent);
  const [level, setLevel] = useState<SpeakingLevel>(profile.level);

  const recognitionRef = useRef<any>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setIsListening(true);
    };

    rec.onresult = (event: any) => {
      const resultText = event.results[0][0].transcript;
      setInputText(resultText);
      setIsListening(false);
      handleSendMessage(resultText);
    };

    rec.onerror = (e: any) => {
      console.error('Speech recognition error:', e);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;
  }, [accent]);

  // Set initial scenario message if applicable
  useEffect(() => {
    if (activeScenario) {
      setMessages([
        {
          id: 'init-scen',
          sender: 'ai',
          text: activeScenario.initialMessage,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setAccent(activeScenario.accent);
    } else {
      setMessages([
        {
          id: 'init-gen',
          sender: 'ai',
          text: `Hello! I'm your AI English Coach. We are in general chat mode. Would you like to practice British English (RP) or American General English? Speak or type to start!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }
  }, [activeScenario]);

  // Auto-scroll on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle Speech Toggle
  const toggleListening = () => {
    if (!speechSupported) {
      alert('Speech-to-text recognition is not supported in this browser. Please type your message instead!');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setInputText('');
      recognitionRef.current?.start();
    }
  };

  // Speaks AI message using local standard synthesis or API
  const speakMessage = async (text: string) => {
    if (!voicePlaybackEnabled) return;

    try {
      const response = await fetch('/api/coach/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: accent === 'british' ? 'Kore' : 'Zephyr'
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.audio) {
          if (audioRef.current) {
            audioRef.current.pause();
          }
          const audio = new Audio(`data:audio/wav;base64,${data.audio}`);
          audioRef.current = audio;
          audio.play();
          return;
        }
      }
    } catch (e) {
      console.warn('Backend TTS failed, falling back to local speech synthesis:', e);
    }

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = accent === 'british' ? 'en-GB' : 'en-US';
      
      const voices = window.speechSynthesis.getVoices();
      const matchedVoice = voices.find(v => 
        accent === 'british' 
          ? v.lang.startsWith('en-GB') || v.name.includes('Great Britain')
          : v.lang.startsWith('en-US') || v.name.includes('United States')
      );
      if (matchedVoice) utterance.voice = matchedVoice;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Send message to the backend
  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim()) return;

    setInputText('');
    setIsLoading(true);

    const userMsgId = `user-${Date.now()}`;
    const newMessages: ChatMessage[] = [
      ...messages,
      {
        id: userMsgId,
        sender: 'user',
        text: textToSend,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }
    ];

    setMessages(newMessages);

    try {
      const response = await fetch('/api/coach/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userText: textToSend,
          history: messages.slice(-6),
          scenarioId: activeScenario?.id || null,
          accent,
          level,
          challengeId: activeChallengeId || null
        }),
      });

      if (!response.ok) {
        throw new Error('Coach server error');
      }

      const data = await response.json();

      const aiMsgId = `ai-${Date.now()}`;
      setMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          sender: 'ai',
          text: data.coachReply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          analysis: data.analysis
        }
      ]);

      speakMessage(data.coachReply);
      onAddXP(15, 2);
      setActiveAnalysisMsgId(aiMsgId);

    } catch (error) {
      console.error('Error getting response:', error);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          sender: 'ai',
          text: "I experienced a minor signal glitch! Please let's try that again. Speak slowly and clearly.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (confirm('Clear current coaching thread?')) {
      setMessages([
        {
          id: 'init-clear',
          sender: 'ai',
          text: `Thread reset. Let's practice ${accent === 'british' ? 'British RP' : 'American General'} accent. Tell me what is on your mind!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
      setActiveAnalysisMsgId(null);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-5xl mx-auto bg-slate-900/10 border border-slate-900 rounded-3xl overflow-hidden shadow-premium-glow relative">
      
      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-900 bg-slate-950/80 backdrop-blur-md px-5 py-4 gap-3 z-10">
        <div className="flex items-center space-x-3">
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-sm font-extrabold text-white font-display tracking-tight uppercase">
            {activeScenario ? activeScenario.title : 'AI English Coach'}
          </span>
          {activeChallengeId && (
            <span className="bg-amber-400/10 border border-amber-400/20 text-amber-400 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider font-display">
              Challenge Actived 🎯
            </span>
          )}
        </div>

        <div className="flex items-center space-x-3 text-xs">
          {/* Accent Selector */}
          <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800/80 px-3 py-1.5 rounded-xl">
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            <select
              value={accent}
              onChange={(e) => setAccent(e.target.value as AccentPreference)}
              className="bg-transparent text-white font-bold border-none outline-none focus:ring-0 text-xs cursor-pointer focus:outline-none"
            >
              <option value="british" className="bg-slate-950 text-white">🇬🇧 UK RP Accent</option>
              <option value="american" className="bg-slate-950 text-white">🇺🇸 US Accent</option>
            </select>
          </div>

          {/* Level Selector */}
          <div className="flex items-center space-x-2 bg-slate-900 border border-slate-800/80 px-3 py-1.5 rounded-xl">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as SpeakingLevel)}
              className="bg-transparent text-white font-bold border-none outline-none focus:ring-0 text-xs cursor-pointer focus:outline-none"
            >
              <option value="beginner" className="bg-slate-950">Level: Beginner</option>
              <option value="elementary" className="bg-slate-950">Level: Elementary</option>
              <option value="intermediate" className="bg-slate-950">Level: Intermediate</option>
              <option value="upper_intermediate" className="bg-slate-950">Level: Upper-Int</option>
              <option value="advanced" className="bg-slate-950">Level: Advanced</option>
              <option value="native_like" className="bg-slate-950">Level: Native-like</option>
            </select>
          </div>

          {/* Sound Toggle */}
          <button
            onClick={() => setVoicePlaybackEnabled(!voicePlaybackEnabled)}
            className={`p-2 rounded-xl border transition-all duration-300 active:scale-95 ${
              voicePlaybackEnabled
                ? 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                : 'bg-slate-900 border-slate-800/60 text-slate-500'
            }`}
            title="Toggle Coach Speaking Voice"
          >
            {voicePlaybackEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          {/* Clear Thread */}
          <button
            onClick={clearChat}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800/60 text-slate-400 hover:text-white transition-all active:scale-95"
            title="Reset Conversation"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Messages Panel */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-950/20 relative z-0">
        <AnimatePresence initial={false}>
          {messages.map((m, index) => {
            const isAI = m.sender === 'ai';

            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className="space-y-3"
              >
                <div className={`flex ${isAI ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-5 py-3.5 text-sm flex flex-col space-y-2 shadow-sm relative ${
                      isAI
                        ? 'bg-slate-900/90 border border-slate-800/80 text-slate-100 rounded-tl-none'
                        : 'bg-gradient-to-tr from-cyan-600 to-indigo-600 border border-cyan-500/20 text-white rounded-tr-none'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-6">
                      <p className="leading-relaxed font-sans font-medium whitespace-pre-wrap">{m.text}</p>
                      {isAI && (
                        <button
                          onClick={() => speakMessage(m.text)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700/80 text-slate-300 hover:text-white transition-all self-start shrink-0 active:scale-90 shadow-sm"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <span className="text-[9px] opacity-60 self-end font-mono tracking-wider">
                      {m.timestamp}
                    </span>
                  </div>
                </div>

                {/* Highly structured feedback / evaluation card */}
                {isAI && m.analysis && (
                  <div className="border border-slate-900 bg-slate-950/40 rounded-2xl overflow-hidden mt-1.5 max-w-[95%] shadow-sm">
                    <button
                      onClick={() =>
                        setActiveAnalysisMsgId(activeAnalysisMsgId === m.id ? null : m.id)
                      }
                      className="w-full flex items-center justify-between px-5 py-3 bg-slate-900/30 text-xs font-bold text-slate-400 hover:text-white transition-all"
                    >
                      <div className="flex items-center space-x-2 text-cyan-400 font-display">
                        <Sparkles className="h-4 w-4 text-cyan-400 animate-pulse" />
                        <span className="tracking-wide">AI Speech Evaluation & Grammar Corrections</span>
                      </div>
                      {activeAnalysisMsgId === m.id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>

                    {activeAnalysisMsgId === m.id && (
                      <div className="p-5 space-y-5 border-t border-slate-900/60 text-xs font-sans">
                        
                        {/* Pronunciation Score */}
                        {m.analysis.pronunciation && (
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="font-extrabold text-slate-400 uppercase tracking-wider block text-[10px] font-display">Pronunciation Accuracy</span>
                              <span className={`font-mono font-extrabold text-sm px-2 py-0.5 rounded-lg ${
                                m.analysis.pronunciation.score >= 80 ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20' :
                                m.analysis.pronunciation.score >= 60 ? 'text-amber-400 bg-amber-500/10 border border-amber-500/20' : 'text-red-400 bg-red-500/10 border border-red-500/20'
                              }`}>
                                {m.analysis.pronunciation.score}/100
                              </span>
                            </div>
                            
                            {/* Metre */}
                            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                              <div
                                className={`h-full rounded-full transition-all duration-700 ${
                                  m.analysis.pronunciation.score >= 80 ? 'bg-gradient-to-r from-emerald-500 to-teal-400' :
                                  m.analysis.pronunciation.score >= 60 ? 'bg-gradient-to-r from-amber-500 to-orange-400' : 'bg-gradient-to-r from-red-500 to-pink-500'
                                }`}
                                style={{ width: `${m.analysis.pronunciation.score}%` }}
                              ></div>
                            </div>

                            {/* Accent Improvements */}
                            {m.analysis.pronunciation.wrongWords && m.analysis.pronunciation.wrongWords.length > 0 && (
                              <div className="space-y-3 bg-slate-900/20 border border-slate-900 p-4 rounded-xl">
                                <span className="font-extrabold text-slate-300 uppercase block tracking-wider text-[10px] font-display">Accent & Muscle Corrections</span>
                                <div className="grid grid-cols-1 gap-3">
                                  {m.analysis.pronunciation.wrongWords.map((ww, i) => (
                                    <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-900/60 pb-3 last:border-0 last:pb-0 gap-2">
                                      <div className="space-y-1">
                                        <div className="flex items-center space-x-2">
                                          <span className="line-through text-red-400 font-bold font-mono">{ww.word}</span>
                                          <span className="text-slate-500 font-bold text-xs">→</span>
                                          <span className="text-emerald-400 font-extrabold font-mono text-sm">{ww.correction}</span>
                                        </div>
                                      </div>
                                      <p className="text-[11px] text-slate-400 italic max-w-lg bg-slate-950/60 px-3 py-1.5 rounded-lg border border-slate-900">
                                        {ww.tip}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Mouth Tips */}
                            {m.analysis.pronunciation.mouthTips && (
                              <div className="text-slate-300 leading-relaxed bg-slate-900/20 border-l-4 border-cyan-500/60 p-3.5 rounded-r-xl">
                                <strong className="text-cyan-400 not-italic font-extrabold block text-[10px] uppercase tracking-wider mb-1 font-display">👄 MOUTH & MUSCLE TRAINING TIP:</strong>
                                {m.analysis.pronunciation.mouthTips}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Grammar correction box */}
                        {m.analysis.grammar ? (
                          <div className="space-y-3 bg-red-500/5 border border-red-500/10 p-4 rounded-xl">
                            <div className="flex items-center space-x-2 text-red-400 font-extrabold uppercase tracking-wider text-[10px] font-display">
                              <AlertCircle className="h-4 w-4 stroke-[2.2px]" />
                              <span>Grammar Check & Corrections</span>
                            </div>
                            <div className="space-y-2 text-xs">
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                                <span className="text-slate-500 font-bold block uppercase text-[9px] tracking-wide mb-1">What you said:</span>
                                <p className="text-red-400 font-medium line-through">"{m.analysis.grammar.original}"</p>
                              </div>
                              <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
                                <span className="text-slate-500 font-bold block uppercase text-[9px] tracking-wide mb-1">Correct formulation:</span>
                                <p className="text-emerald-400 font-extrabold flex items-center space-x-1.5">
                                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                                  <span>"{m.analysis.grammar.corrected}"</span>
                                </p>
                              </div>
                              <div className="bg-slate-950/80 p-3.5 rounded-lg border border-slate-900 space-y-1 mt-2">
                                <span className="text-cyan-400 font-extrabold block uppercase tracking-wider text-[9px] font-display">বাংলা ব্যাকরণ ব্যাখ্যা / Grammar Note:</span>
                                <p className="text-slate-300 leading-relaxed font-normal">
                                  {m.analysis.grammar.explanation}
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2 bg-emerald-500/5 border border-emerald-500/10 p-3.5 rounded-xl text-emerald-400">
                            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 stroke-[2.2px]" />
                            <span className="font-extrabold uppercase tracking-wide text-[10px] font-display">Grammar is perfectly correct! Splendid job!</span>
                          </div>
                        )}

                        {/* Level-up Phrasings */}
                        {m.analysis.improvement && (
                          <div className="space-y-3 bg-slate-900/20 border border-slate-900 p-4 rounded-xl">
                            <span className="font-extrabold text-slate-300 uppercase block tracking-wider text-[10px] font-display">Level-up Your Native Expressions</span>
                            <div className="space-y-3 font-sans">
                              <div className="flex items-start bg-slate-950 p-3 rounded-lg border border-slate-900">
                                <span className="bg-slate-900 text-slate-400 border border-slate-800 px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-wide mr-2.5 mt-0.5 font-bold shrink-0">Better</span>
                                <p className="text-slate-200">"{m.analysis.improvement.better}"</p>
                              </div>
                              <div className="flex items-start bg-slate-950 p-3 rounded-lg border border-cyan-500/20">
                                <span className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-wide mr-2.5 mt-0.5 font-bold shrink-0">Native</span>
                                <p className="text-cyan-300 font-extrabold">"{m.analysis.improvement.native}"</p>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-900">
                                <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-900">
                                  <span className="text-slate-500 block text-[9px] uppercase tracking-wider font-extrabold font-display">🇬🇧 British Option</span>
                                  <p className="text-slate-300 italic mt-1 text-xs">"{m.analysis.improvement.britishVersion || m.analysis.improvement.better}"</p>
                                </div>
                                <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-900">
                                  <span className="text-slate-500 block text-[9px] uppercase tracking-wider font-extrabold font-display">🇺🇸 American Option</span>
                                  <p className="text-slate-300 italic mt-1 text-xs">"{m.analysis.improvement.americanVersion || m.analysis.improvement.better}"</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl px-4 py-3 rounded-tl-none text-slate-400 text-xs flex items-center space-x-3.5">
              <div className="flex space-x-1">
                <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce"></div>
                <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                <div className="h-1.5 w-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
              </div>
              <span className="font-sans">AI Coach is analyzing pronunciation metrics & generating native tips...</span>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Hero Circular Mic Wave Overlay */}
      {isListening && (
        <div className="absolute inset-x-0 bottom-20 mx-auto max-w-sm bg-slate-950 border border-cyan-500/30 p-4 rounded-2xl flex flex-col items-center justify-center space-y-3 shadow-lg z-20 animate-fade-in">
          <div className="flex items-center space-x-1.5">
            <div className="w-1.5 bg-cyan-400 rounded-full animate-wave-bar-1"></div>
            <div className="w-1.5 bg-cyan-400 rounded-full animate-wave-bar-2"></div>
            <div className="w-1.5 bg-cyan-400 rounded-full animate-wave-bar-3"></div>
            <div className="w-1.5 bg-cyan-400 rounded-full animate-wave-bar-4"></div>
            <div className="w-1.5 bg-cyan-400 rounded-full animate-wave-bar-5"></div>
          </div>
          <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-wider font-display text-center">
            Mouth Training Active: Speak your mind in English!
          </span>
        </div>
      )}

      {/* Input controls Panel */}
      <div className="bg-slate-950 border-t border-slate-900 p-4 relative z-10">
        <div className="flex items-center space-x-3 max-w-4xl mx-auto">
          
          {/* Circular Microphone Trigger */}
          <button
            onClick={toggleListening}
            className={`h-12 w-12 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-md shrink-0 active:scale-90 ${
              isListening
                ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white animate-pulse shadow-red-500/25'
                : 'bg-gradient-to-tr from-cyan-500 to-indigo-500 text-slate-950 hover:opacity-90 shadow-cyan-500/10'
            }`}
            title={isListening ? "Stop listening" : "Speak into microphone"}
          >
            {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>

          {/* Input text */}
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={
              isListening
                ? 'Microphone active... start speaking now!'
                : 'Click mic to speak, or type your response in English...'
            }
            className="flex-1 bg-slate-900/60 border border-slate-800 focus:border-cyan-500/40 focus:bg-slate-900 rounded-2xl px-4.5 py-3 text-xs text-white placeholder-slate-500 outline-none transition-all duration-300 focus:outline-none focus:ring-0"
            disabled={isListening}
          />

          <button
            onClick={() => handleSendMessage()}
            className="h-12 w-12 rounded-2xl bg-slate-900 hover:bg-slate-850 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-all duration-300 shrink-0 active:scale-95"
            disabled={isListening || !inputText.trim()}
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </div>
        
        <div className="flex items-center justify-between mt-3 px-1 text-[10px] text-slate-500 max-w-4xl mx-auto">
          <span>Phoneme speech analysis runs automatically in compatible browsers.</span>
          <button
            onClick={() => onSelectTab('situations')}
            className="text-cyan-400 hover:text-cyan-300 flex items-center space-x-1 font-bold font-display uppercase tracking-wider"
          >
            <span>Real-Life Scenarios</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
