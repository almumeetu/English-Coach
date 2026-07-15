/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import ConversationCoach from './components/ConversationCoach';
import VocabularyBuilder from './components/VocabularyBuilder';
import RealLifeScenarios from './components/RealLifeScenarios';
import SpecializedTraining from './components/SpecializedTraining';
import SmartDictionary from './components/SmartDictionary';
import TranslationHelper from './components/TranslationHelper';
import { UserProfile, RoleplayScenario, VocabularyWord, PracticeTab, SpeakingChallenge, SpeakingLevel, AccentPreference } from './types';
import { Settings, Save, X, Sparkles, BookOpen } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<PracticeTab>('dashboard');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [scenarios, setScenarios] = useState<RoleplayScenario[]>([]);
  const [vocabulary, setVocabulary] = useState<VocabularyWord[]>([]);
  
  // Scenarios routing state
  const [selectedScenario, setSelectedScenario] = useState<RoleplayScenario | undefined>(undefined);
  const [activeChallengeId, setActiveChallengeId] = useState<string | undefined>(undefined);

  // Settings popup state
  const [showSettings, setShowSettings] = useState(false);
  const [tempName, setTempName] = useState('');
  const [tempGoal, setTempGoal] = useState('');
  const [tempAccent, setTempAccent] = useState<AccentPreference>('british');
  const [tempLevel, setTempLevel] = useState<SpeakingLevel>('intermediate');

  // Fetch initial profile & scenario data on mount
  useEffect(() => {
    async function loadData() {
      try {
        const profileRes = await fetch('/api/profile');
        if (profileRes.ok) {
          const profileData = await profileRes.json();
          setProfile(profileData.profile);
          setTempName(profileData.profile.name);
          setTempGoal(profileData.profile.goal);
          setTempAccent(profileData.profile.accent);
          setTempLevel(profileData.profile.level);
        }

        const scenariosRes = await fetch('/api/scenarios');
        if (scenariosRes.ok) {
          const scenariosData = await scenariosRes.json();
          setScenarios(scenariosData.scenarios);
          setVocabulary(scenariosData.vocabulary);
        }
      } catch (error) {
        console.error('Error fetching initial applet data:', error);
      }
    }
    loadData();
  }, []);

  // Update backend profile stats & state
  const updateProfileOnServer = async (updatedFields: Partial<UserProfile>) => {
    if (!profile) return;
    try {
      const response = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedFields),
      });

      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
      }
    } catch (e) {
      console.error('Failed to sync profile stats with server:', e);
    }
  };

  // Add gamified XP & Coins
  const handleAddXP = (xpToAdd: number, coinsToAdd: number) => {
    if (!profile) return;
    const stats = { ...profile.stats };
    stats.xp = Number(stats.xp) + xpToAdd;
    stats.coins = Number(stats.coins) + coinsToAdd;

    // Check level up (every 500 XP is a level)
    const currentLevel = Math.floor(stats.xp / 500) + 1;
    if (currentLevel > stats.level) {
      stats.level = currentLevel;
    }

    updateProfileOnServer({ stats });
  };

  // Select situational roleplay scenario
  const handleSelectScenario = (scenario: RoleplayScenario) => {
    setSelectedScenario(scenario);
    setActiveChallengeId(undefined);
    setCurrentTab('conversation');
  };

  // Start daily speaking challenge
  const handleStartChallenge = (challenge: SpeakingChallenge) => {
    // Generate simulated roleplay parameters for challenge
    const challengeScenario: RoleplayScenario = {
      id: challenge.id,
      title: challenge.title,
      category: 'daily',
      description: challenge.prompt,
      descriptionBangla: "৫-মিনিটের স্পিকিং চ্যালেঞ্জ।",
      accent: 'american',
      systemPrompt: `You are a helpful speaking judge. Help the user converse about the challenge topic: "${challenge.topic}". The specific prompt is: "${challenge.prompt}". Guide them naturally and analyze their answer.`,
      initialMessage: `Welcome to the daily speaking challenge! Here is today's topic: "${challenge.prompt}". When you are ready, speak or write your response!`,
      icon: 'Award',
    };

    setSelectedScenario(challengeScenario);
    setActiveChallengeId(challenge.id);
    setCurrentTab('conversation');
  };

  // Save Settings Changes
  const handleSaveSettings = async () => {
    if (!profile) return;
    await updateProfileOnServer({
      name: tempName,
      goal: tempGoal,
      accent: tempAccent,
      level: tempLevel,
    });
    setShowSettings(false);
  };

  // Vocabulary increments learned count
  const handleAddLearnedWord = () => {
    if (!profile) return;
    const stats = { ...profile.stats };
    stats.wordsLearnedCount = Number(stats.wordsLearnedCount) + 1;
    stats.xp = Number(stats.xp) + 25; // 25 XP reward
    stats.coins = Number(stats.coins) + 5; // 5 Coins reward
    updateProfileOnServer({ stats });
  };

  if (!profile) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-white font-sans">
        <div className="text-center space-y-4">
          <div className="flex justify-center space-x-2">
            <div className="h-3 w-3 bg-cyan-400 rounded-full animate-bounce"></div>
            <div className="h-3 w-3 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
            <div className="h-3 w-3 bg-cyan-400 rounded-full animate-bounce [animation-delay:0.4s]"></div>
          </div>
          <p className="text-sm font-semibold tracking-wider text-cyan-400 uppercase">
            Loading Fluency Engine...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased overflow-x-hidden selection:bg-cyan-500/20 selection:text-cyan-300">
      {/* Background radial overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120px,rgba(8,145,178,0.06),transparent_45%)] pointer-events-none z-0"></div>

      {/* Primary Header Component */}
      <Header
        profile={profile}
        currentTab={currentTab}
        onTabChange={(tab) => {
          if (tab !== 'conversation') {
            setSelectedScenario(undefined);
            setActiveChallengeId(undefined);
          }
          setCurrentTab(tab);
        }}
        onOpenProfileSettings={() => setShowSettings(true)}
      />

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 relative z-10">
        {currentTab === 'dashboard' && (
          <Dashboard
            profile={profile}
            onTabChange={setCurrentTab}
            onStartChallenge={handleStartChallenge}
            onUpdateGoal={(newGoal) => updateProfileOnServer({ goal: newGoal })}
            onUpdateReminder={(newReminder) => updateProfileOnServer({ reminder: newReminder })}
          />
        )}

        {currentTab === 'conversation' && (
          <ConversationCoach
            profile={profile}
            activeScenario={selectedScenario}
            activeChallengeId={activeChallengeId}
            onSelectTab={setCurrentTab}
            onAddXP={handleAddXP}
          />
        )}

        {currentTab === 'situations' && (
          <RealLifeScenarios
            scenarios={scenarios}
            onSelectScenario={handleSelectScenario}
          />
        )}

        {currentTab === 'vocabulary' && (
          <VocabularyBuilder
            initialWords={vocabulary}
            onAddLearnedWord={handleAddLearnedWord}
          />
        )}

        {currentTab === 'specialized' && <SpecializedTraining />}

        {currentTab === 'dictionary' && <SmartDictionary />}

        {currentTab === 'translator' && <TranslationHelper />}
      </main>

      {/* Settings Modal Dialog Box */}
      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-6 space-y-5 animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-cyan-400">
                <Settings className="h-5 w-5" />
                <h3 className="font-extrabold text-white text-base">Edit Profile & Speaking Goals</h3>
              </div>
              <button
                onClick={() => setShowSettings(false)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Fields */}
            <div className="space-y-4 text-xs font-sans">
              {/* Name */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">My Name:</label>
                <input
                  type="text"
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/40 rounded-xl px-4 py-2.5 text-white outline-none"
                />
              </div>

              {/* Accent Target */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">Target Speaking Accent:</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTempAccent('british')}
                    className={`p-3 rounded-xl border text-center font-bold ${
                      tempAccent === 'british'
                        ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    🇬🇧 British RP Accent
                  </button>
                  <button
                    type="button"
                    onClick={() => setTempAccent('american')}
                    className={`p-3 rounded-xl border text-center font-bold ${
                      tempAccent === 'american'
                        ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-400'
                        : 'bg-slate-950 border-slate-800 text-slate-400'
                    }`}
                  >
                    🇺🇸 US General Accent
                  </button>
                </div>
              </div>

              {/* Speaking Level */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">My Current English Level:</label>
                <select
                  value={tempLevel}
                  onChange={(e) => setTempLevel(e.target.value as SpeakingLevel)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/40 rounded-xl px-4 py-2.5 text-white outline-none"
                >
                  <option value="beginner">Beginner (A1 - A2)</option>
                  <option value="intermediate">Intermediate (B1 - B2)</option>
                  <option value="advanced">Advanced (C1 - C2)</option>
                  <option value="native_like">Native-like</option>
                </select>
              </div>

              {/* Specific speaking goals */}
              <div className="space-y-1">
                <label className="text-slate-400 font-bold block">My Target Fluency Goal:</label>
                <textarea
                  rows={2}
                  value={tempGoal}
                  onChange={(e) => setTempGoal(e.target.value)}
                  placeholder="Tell your coach why you are learning (e.g. software engineer technical interview, freelancing negotiation, IELTS speaking prep)..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500/40 rounded-xl px-4 py-2.5 text-white outline-none resize-none"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-end space-x-2 border-t border-slate-800 pt-3">
              <button
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSettings}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs flex items-center space-x-1 transition-all"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save Profile</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
