/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;
const DB_FILE = path.join(process.cwd(), "database.json");

// Parse JSON payloads
app.use(express.json({ limit: "50mb" }));

// Lazy initialisation of Gemini client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Ensure the database file exists with initial mock data
const initialDB = {
  profile: {
    name: "Mumeet",
    nativeLanguage: "bangla",
    accent: "british",
    level: "intermediate",
    goal: "I want to speak English fluently with foreign clients and pass technical job interviews.",
    stats: {
      xp: 280,
      coins: 45,
      level: 2,
      streak: 3,
      speakingMinutes: 18,
      wordsLearnedCount: 14,
      pronunciationScore: 78,
      grammarScore: 82,
      confidenceScore: 65,
      completedChallenges: []
    },
    memory: {
      weakWords: ["comprehend", "specifically", "scheduling", "pronunciation", "alternative"],
      repeatedMistakes: [
        { mistake: "I no understand", correction: "I don't understand", count: 3 },
        { mistake: "He go to market", correction: "He goes to the market", count: 2 }
      ],
      accentIssues: ["r-dropping", "short vowel confusion", "intonation flat"],
      preferredTopics: ["technology", "client-meeting", "freelancing"]
    },
    reminder: {
      enabled: true,
      time: "20:00",
      topic: "challenge"
    }
  },
  vocabulary: [
    {
      id: "v1",
      word: "Bite the bullet",
      type: "idiom",
      accent: "american",
      pronunciation: "/baɪt ðə ˈbʊlɪt/",
      meaningBangla: "কষ্টকর কোনো পরিস্থিতি সাহসের সাথে মেনে নেয়া",
      meaningEnglish: "To face a difficult situation with courage and face it bravely.",
      example: "I decided to bite the bullet and ask my client for a deadline extension.",
      memoryTrick: "Imagine biting a hard bullet to stop yourself from crying out in pain while doing something tough.",
      synonyms: ["face the music", "brace oneself"],
      antonyms: ["avoid", "shirk"]
    },
    {
      id: "v2",
      word: "Fancy",
      type: "vocabulary",
      accent: "british",
      pronunciation: "/ˈfænsi/",
      meaningBangla: "কোনো কিছু পছন্দ করা বা করার ইচ্ছা প্রকাশ করা",
      meaningEnglish: "To want to have or do something (highly common in British English).",
      example: "Do you fancy a cuppa tea before we start the presentation?",
      memoryTrick: "If you fancy a dress, you want to wear it. In the UK, fancy = want!",
      synonyms: ["desire", "like", "crave"],
      antonyms: ["dislike", "hate"]
    },
    {
      id: "v3",
      word: "Break a leg",
      type: "idiom",
      accent: "american",
      pronunciation: "/breɪk ə leɡ/",
      meaningBangla: "শুভকামনা জানানো (বিশেষ করে পারফরম্যান্সের আগে)",
      meaningEnglish: "Good luck! Usually said to actors, presenters, or interviewees before a performance.",
      example: "You have a big frontend engineer interview today. Break a leg!",
      memoryTrick: "In old theater superstition, wishing someone good luck directly brings bad luck, so you wish them a broken leg instead!",
      synonyms: ["Good luck", "Best wishes"],
      antonyms: ["Bad luck"]
    },
    {
      id: "v4",
      word: "Chuffed",
      type: "vocabulary",
      accent: "british",
      pronunciation: "/tʃʌft/",
      meaningBangla: "খুবই আনন্দিত বা গর্বিত হওয়া",
      meaningEnglish: "Very pleased, happy, or proud of something you achieved.",
      example: "I was absolutely chuffed when the client accepted my backend proposal.",
      memoryTrick: "Sounds like a puff of smoke from a steam engine going 'chuff chuff' with pride!",
      synonyms: ["delighted", "thrilled", "elated"],
      antonyms: ["disappointed", "bummed"]
    },
    {
      id: "v5",
      word: "Look forward to",
      type: "phrasal_verb",
      pronunciation: "/lʊk ˈfɔːrwərd tuː/",
      meaningBangla: "আগ্রহের সাথে কোনো কিছুর জন্য অপেক্ষা করা",
      meaningEnglish: "To feel excited and happy about something that is going to happen.",
      example: "I am looking forward to working with your engineering team.",
      memoryTrick: "Physically looking forward (ahead in time) towards a positive event.",
      synonyms: ["anticipate", "await eagerly"],
      antonyms: ["dread", "fear"]
    },
    {
      id: "v6",
      word: "Knackered",
      type: "vocabulary",
      accent: "british",
      pronunciation: "/ˈnækəd/",
      meaningBangla: "অত্যন্ত ক্লান্ত বা অবসন্ন",
      meaningEnglish: "Extremely tired, exhausted (highly colloquial British).",
      example: "After coding the entire React applet, I was completely knackered.",
      memoryTrick: "Think of a knapsack that is extremely heavy and makes you tired.",
      synonyms: ["exhausted", "shattered", "drained"],
      antonyms: ["energized", "refreshed"]
    },
    {
      id: "v7",
      word: "Catch up",
      type: "phrasal_verb",
      pronunciation: "/kætʃ ʌp/",
      meaningBangla: "খোঁজখবর নেওয়া বা কুশল বিনিময় করা",
      meaningEnglish: "To talk to someone you have not seen for a while to find out what they have been doing.",
      example: "Let's grab a coffee and catch up after our client demo.",
      memoryTrick: "Running to 'catch' the pace of your friend's life update.",
      synonyms: ["reconnect", "meet up"],
      antonyms: ["drift apart", "ignore"]
    },
    {
      id: "v8",
      word: "Under the weather",
      type: "idiom",
      pronunciation: "/ˈʌndər ðə ˈweðər/",
      meaningBangla: "সামান্য অসুস্থ বোধ করা",
      meaningEnglish: "Feeling slightly ill, tired, or unwell.",
      example: "I'm feeling a bit under the weather, so I might skip the standup call.",
      memoryTrick: "Standing under a dark rainy cloud makes you feel sick.",
      synonyms: ["unwell", "indisposed", "sickly"],
      antonyms: ["healthy", "fit", "on top of the world"]
    }
  ],
  scenarios: [
    {
      id: "airport",
      title: "Airport Check-In",
      category: "travel",
      description: "Check in your luggage and receive your boarding card from a British Heathrow ground crew.",
      descriptionBangla: "লন্ডন হিথ্রো এয়ারপোর্টের গ্রাউন্ড ক্রু-এর সাথে চেক-ইন ও বোর্ডিং পাস নেওয়ার অনুশীলন।",
      accent: "british",
      systemPrompt: "You are a friendly but highly formal British Airways check-in desk agent at London Heathrow Airport. Speak in clear British Received Pronunciation (RP). Greet the passenger, ask for their passport, inquire about their check-in bags, verify their seating preference (window or aisle), and explain where their gate is. Keep the responses brief, clear, and typical of an airport check-in desk. Actively correct any grammar or wording after your conversational reply.",
      initialMessage: "Good morning, welcome to British Airways! May I have your passport and booking reference, please?",
      icon: "Plane"
    },
    {
      id: "interview_developer",
      title: "Software Engineer Technical Prep",
      category: "interview",
      description: "Practice answering behavioral and frontend questions with an American tech lead.",
      descriptionBangla: "আমেরিকান টেক লিড-এর সাথে সফটওয়্যার ইঞ্জিনিয়ারিং ইন্টারভিউ ও আলোচনার প্র্যাকটিস।",
      accent: "american",
      systemPrompt: "You are Sarah, a Senior Engineering Manager at an American startup in San Francisco. You have a direct, casual, but highly professional American accent. Interview the user for a Full Stack Software Developer role. Ask about their experience with React, TypeScript, database design, and how they handle client requirements. Ask one question at a time. Be encouraging but evaluate their explanations. Respond like a real technical recruiter.",
      initialMessage: "Hey! Thanks for hopping on the call. I looked over your portfolio and was really impressed. To kick things off, could you tell me a bit about a challenging frontend feature you recently built and how you approached it?",
      icon: "Code"
    },
    {
      id: "freelancer_client",
      title: "Freelance Client Negotiation",
      category: "business",
      description: "Negotiate payment terms, deadlines, and project milestones with an active client.",
      descriptionBangla: "আমেরিকান ক্লায়েন্টের সাথে প্রজেক্টের বাজেট, সময়সীমা এবং মাইলস্টোন নিয়ে আলোচনার অনুশীলন।",
      accent: "american",
      systemPrompt: "You are Dave, a startup founder from New York who has hired the user as a freelance web developer. You are friendly but focused on business metrics. You want to make sure the app will be delivered within 4 weeks and you want to negotiate a slightly lower cost. Talk about milestones, APIs, and client meetings. Respond naturally like a busy entrepreneur.",
      initialMessage: "Hi! Thanks for jumping on this Zoom call. I love your initial design mockups, but our budget is a bit tight. We were hoping to get the full MVP ready within a month. Do you think we can make that happen, and what are your thoughts on pricing?",
      icon: "Briefcase"
    },
    {
      id: "restaurant",
      title: "Dining at a London Restaurant",
      category: "daily",
      description: "Order a traditional British dinner and handle service issues with a polite British waiter.",
      descriptionBangla: "লন্ডনের ঐতিহ্যবাহী রেস্টুরেন্টে ডিনার অর্ডার করার এবং ওয়েটারের সাথে কথা বলার প্র্যাকটিস।",
      accent: "british",
      systemPrompt: "You are James, an extremely polite, classic British waiter at a premium restaurant in Covent Garden, London. Speak with standard polite British grammar. Ask the guest if they would like to start with drinks, recommend the special of the day, take their main course order, and respond with British charm ('Splendid!', 'Certainly, sir/madam.').",
      initialMessage: "Good evening! Welcome to The Covent Garden Bistro. Table for one, is it? Excellent. Would you care to start with some sparkling water, or perhaps a glass of elderflower cordial while you look over the menu?",
      icon: "Coffee"
    },
    {
      id: "job_interview_hr",
      title: "General HR Interview",
      category: "interview",
      description: "Practice behavioral interview questions following the STAR method.",
      descriptionBangla: "বিহেভিওরাল বা আচরণগত প্রশ্নের উত্তর দেওয়ার স্ট্যান্ডার্ড স্টার (STAR) মেথড অনুশীলন।",
      accent: "american",
      systemPrompt: "You are Karen, an HR director at a Fortune 500 company in Chicago. You ask classic behavioral interview questions (e.g. 'Tell me about a time you had a conflict with a team member'). Encourage the user to structure their answers using the STAR (Situation, Task, Action, Result) method. Maintain a friendly but objective tone.",
      initialMessage: "Welcome to our HR round! We really appreciate your time. Let's start with a classic: Can you describe a situation where you had a tight deadline and how you managed to deliver the project on time?",
      icon: "UserCheck"
    },
    {
      id: "phone_call",
      title: "Booking a Hotel Room",
      category: "daily",
      description: "Call a boutique hotel in New York to negotiate prices and request extra amenities.",
      descriptionBangla: "নিউইয়র্কের একটি হোটেলে ফোন করে রুম বুক করা এবং বিভিন্ন সুযোগ-সুবিধা নিয়ে কথা বলা।",
      accent: "american",
      systemPrompt: "You are Alexis, the front desk supervisor at the Manhattan Skyline Hotel. You are extremely helpful and have a bright, quick American accent. Handle the user's booking inquiry over the phone, explain room rates, ask for credit card authorization details, and answer questions about check-in times and airport shuttles.",
      initialMessage: "Manhattan Skyline Hotel, front desk! This is Alexis speaking. How can I help you make your stay in New York exceptional today?",
      icon: "Phone"
    }
  ]
};

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2), "utf8");
      return initialDB;
    }
    const data = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading database file, using initial memory:", error);
    return initialDB;
  }
}

function writeDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (error) {
    console.error("Error writing database file:", error);
  }
}

// Ensure initial database load
let db = readDB();

// --- API ROUTES ---

// 1. Get User Profile and Stats
app.get("/api/profile", (req, res) => {
  db = readDB();
  res.json({ profile: db.profile });
});

// 2. Update User Profile or Stats
app.post("/api/profile/update", (req, res) => {
  db = readDB();
  const { name, goal, accent, level, stats, memory, reminder } = req.body;
  if (name !== undefined) db.profile.name = name;
  if (goal !== undefined) db.profile.goal = goal;
  if (accent !== undefined) db.profile.accent = accent;
  if (level !== undefined) db.profile.level = level;
  if (stats !== undefined) db.profile.stats = { ...db.profile.stats, ...stats };
  if (memory !== undefined) db.profile.memory = { ...db.profile.memory, ...memory };
  if (reminder !== undefined) db.profile.reminder = { ...db.profile.reminder, ...reminder };
  writeDB(db);
  res.json({ success: true, profile: db.profile });
});

// 3. Get Scenarios & Preset Vocabulary
app.get("/api/scenarios", (req, res) => {
  res.json({ scenarios: db.scenarios, vocabulary: db.vocabulary });
});

// 4. Translate Bangla <=> English with grammar notes
app.post("/api/translate", async (req, res) => {
  const { text, direction } = req.body; // direction: 'bn-en' or 'en-bn'
  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  try {
    const ai = getAI();
    let prompt = "";
    if (direction === "bn-en") {
      prompt = `
        Translate this Bangla text into beautiful, natural native English: "${text}".
        Provide three options:
        1. Simple English (for beginners)
        2. Natural British English with native expressions and correct slang/idioms
        3. Natural American English with native expressions and correct slang/idioms

        Also explain the grammar rule or word choice in Bangla, keeping it extremely simple and easy to understand for a Bangla speaker. Mention memory tricks for important English words used.

        Return a JSON response matching this schema:
        {
          "original": string,
          "simpleEnglish": string,
          "britishVersion": string,
          "americanVersion": string,
          "explanationBangla": string,
          "vocabularyNotes": [
            { "word": string, "meaning": string, "memoryTrick": string }
          ]
        }
      `;
    } else {
      prompt = `
        Translate this English text into beautiful, natural, idiomatic Bangla: "${text}".
        Explain any idioms, slang, phrasal verbs, or cultural nuances in Bangla. Keep the explanation super friendly and tailored to a learner.

        Return a JSON response matching this schema:
        {
          "original": string,
          "banglaTranslation": string,
          "explanationBangla": string,
          "vocabularyNotes": [
            { "word": string, "meaning": string, "nuance": string }
          ]
        }
      `;
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsedResult = JSON.parse(response.text?.trim() || "{}");
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Translation error:", error);
    res.status(500).json({
      error: "Translation failed",
      message: error.message,
      fallback: direction === "bn-en" ? "I want to speak fluent English." : "আমি ইংরেজি শিখতে চাই।"
    });
  }
});

// 5. Smart Dictionary Lookups
app.post("/api/dictionary/lookup", async (req, res) => {
  const { word } = req.body;
  if (!word) {
    return res.status(400).json({ error: "Word is required" });
  }

  try {
    const ai = getAI();
    const prompt = `
      Provide a highly detailed, friendly English learning dictionary breakdown for the word or phrase: "${word}".
      We are serving a Bangla-speaking learner.
      Provide:
      1. Correct IPA Pronunciation
      2. Meaning in clean Bangla
      3. Precise English meaning
      4. A memorable memory trick/mnemonic
      5. Example sentences in British and American contexts
      6. Synonyms and Antonyms (with Bangla meanings if possible)

      Return a JSON response matching this schema:
      {
        "word": string,
        "ipa": string,
        "meaningBangla": string,
        "meaningEnglish": string,
        "memoryTrick": string,
        "britishExample": string,
        "americanExample": string,
        "synonyms": string[],
        "antonyms": string[]
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsedResult = JSON.parse(response.text?.trim() || "{}");
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Dictionary lookup error:", error);
    res.status(500).json({ error: "Lookup failed", message: error.message });
  }
});

// 6. Conversation Coach (Primary Engine)
app.post("/api/coach/respond", async (req, res) => {
  const {
    userText,
    history,
    scenarioId,
    accent,
    level,
    challengeId
  } = req.body;

  try {
    const ai = getAI();

    // Find the scenario context if any
    let scenarioContext = "General English conversation and speaking coach.";
    let activeScenario = null;
    if (scenarioId) {
      activeScenario = db.scenarios.find((s: any) => s.id === scenarioId);
      if (activeScenario) {
        scenarioContext = `Current Roleplay/Situation Scenario: ${activeScenario.title}. Category: ${activeScenario.category}. Details: ${activeScenario.description}. ${activeScenario.systemPrompt}`;
      }
    }

    // Prepare message array for context
    const conversationHistoryText = history
      ? history
          .map((m: any) => `${m.sender === "user" ? "User" : "Coach"}: ${m.text}`)
          .join("\n")
      : "";

    const prompt = `
      You are a friendly, funny, motivational, and premium AI English speaking coach for Bangla-speaking learners.
      Your primary goals are:
      1. Keep the conversation going naturally like a real human. Never be robotic.
      2. Respond directly to the user's latest statement: "${userText}".
      3. Accent mode to speak in: ${accent || "british"}. (Teach accent-specific vocabulary and idioms).
      4. Target speaking level: ${level || "intermediate"}. (Adjust your vocabulary complexity to be slightly above their level to challenge them, but explain hard words).
      5. Contextual background: ${scenarioContext}
      6. If there is a current challenge active: ${challengeId ? `Daily Speaking Challenge ID: ${challengeId}` : "None"}. Help them fulfill the challenge goal naturally in conversation.

      In your reply, you must output three distinct components:
      1. "coachReply": Your next natural, conversational response to the user. (Maximum 3 sentences, highly engaging, ending with an open question to encourage the user to speak!). Make sure it matches the accent style chosen (${accent}).
      2. "grammarCorrection": Analyze the user's sentence "${userText}". If there is ANY grammatical mistake (even a minor one like 'I no understand' or 'I want go market'), explain what was wrong, give the perfect correction, and explain the rule simply in Bangla (1 short sentence) so they never forget. If it is already perfect, leave this object empty.
      3. "pronunciationAnalysis": Analyze the user's transcription "${userText}" for phonetics and common Bangla-English accents. Since you only have text, look for typical pronunciation pitfalls, difficult sounds (like 'v', 'w', 'th', 'z', or 'f' which Bangla speakers often mispronounce), syllable stress points, intonation, and mouth-position tips for these sounds. Give a pronunciation score between 0 and 100.
      4. "sentenceImprovement": Provide alternatives to user's sentence "${userText}".
         - "better": A grammatically better, standard English phrasing.
         - "native": An idiomatic, natural phrasing a native speaker would say.
         - "britishVersion": A typical British formulation.
         - "americanVersion": A typical American formulation.

      Return a JSON response matching this schema:
      {
        "coachReply": string,
        "analysis": {
          "grammar": {
            "original": string,
            "corrected": string,
            "explanation": string,
            "simpleReason": string
          } | null,
          "pronunciation": {
            "score": number,
            "wrongWords": [
              { "word": string, "correction": string, "tip": string }
            ],
            "difficultSounds": string[],
            "stressPoints": string[],
            "intonationAdvice": string,
            "mouthTips": string
          },
          "improvement": {
            "better": string,
            "native": string,
            "britishVersion": string,
            "americanVersion": string
          }
        }
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are the ultimate English speaking coach for Bangla natives. Your accent, vocabulary, and grammar corrections are perfect. You translate difficult idioms into friendly Bangla explanation nodes."
      }
    });

    const result = JSON.parse(response.text?.trim() || "{}");

    // Add vocabulary growth and save profile metrics dynamically!
    db = readDB();
    const stats = db.profile.stats;
    stats.speakingMinutes = Number(stats.speakingMinutes) + 1;
    stats.xp = Number(stats.xp) + 15;
    stats.coins = Number(stats.coins) + 2;

    // Track repeated mistakes if grammar issue found
    if (result.analysis?.grammar) {
      const g = result.analysis.grammar;
      const existingIdx = db.profile.memory.repeatedMistakes.findIndex(
        (m: any) => m.mistake.toLowerCase().trim() === g.original.toLowerCase().trim()
      );
      if (existingIdx >= 0) {
        db.profile.memory.repeatedMistakes[existingIdx].count += 1;
      } else {
        db.profile.memory.repeatedMistakes.push({
          mistake: g.original,
          correction: g.corrected,
          count: 1
        });
      }
      stats.grammarScore = Math.max(40, Math.min(100, Math.round(Number(stats.grammarScore) * 0.9 + 40)));
    } else {
      stats.grammarScore = Math.min(100, Math.round(Number(stats.grammarScore) * 0.95 + 5));
    }

    if (result.analysis?.pronunciation) {
      const pScore = result.analysis.pronunciation.score;
      stats.pronunciationScore = Math.round(Number(stats.pronunciationScore) * 0.8 + pScore * 0.2);
      // Track weak words
      result.analysis.pronunciation.wrongWords?.forEach((w: any) => {
        if (!db.profile.memory.weakWords.includes(w.word.toLowerCase())) {
          db.profile.memory.weakWords.push(w.word.toLowerCase());
        }
      });
    }

    // Dynamic confidence score calculation
    stats.confidenceScore = Math.min(100, Math.round(Number(stats.confidenceScore) * 0.98 + 1));
    writeDB(db);

    res.json(result);
  } catch (error: any) {
    console.error("AI Coach processing error:", error);
    res.status(500).json({
      error: "AI Generation failed",
      message: error.message,
      coachReply: "I heard you, but my brain had a brief static glitch. Could you repeat that or let's try another topic?",
      analysis: {
        grammar: null,
        pronunciation: {
          score: 85,
          wrongWords: [],
          difficultSounds: ["th", "v"],
          stressPoints: ["development"],
          intonationAdvice: "Keep your tone friendly and rising at the end of questions.",
          mouthTips: "To make the 'V' sound, touch your top teeth to your bottom lip."
        },
        improvement: {
          better: userText,
          native: userText,
          britishVersion: userText,
          americanVersion: userText
        }
      }
    });
  }
});

// 7. Text-To-Speech (Premium AI voice generator)
app.post("/api/coach/tts", async (req, res) => {
  const { text, voice } = req.body; // voice can be Puck, Charon, Kore, Fenrir, Zephyr
  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  try {
    const ai = getAI();
    const selectedVoice = voice || "Kore"; // Kore is an amazing clean voice

    // Invoke Gemini Text-To-Speech API
    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-tts-preview",
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: selectedVoice }
          }
        }
      }
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      res.json({ audio: base64Audio });
    } else {
      res.status(500).json({ error: "No audio stream returned from Gemini TTS" });
    }
  } catch (error: any) {
    console.error("TTS processing error:", error);
    res.status(500).json({ error: "TTS synthesis failed", message: error.message });
  }
});

// 8. Generate dynamic story telling card
app.get("/api/story/start", async (req, res) => {
  try {
    const ai = getAI();
    const prompt = `
      Create a colorful, highly descriptive visual scene concept for an English storytelling practice session.
      The scene should be engaging and have rich items, actions, or emotions happening.
      Explain the scene beautifully in English, and provide 5 helpful keywords (with Bangla meanings and memory tricks) the user should try to use when describing this scene.

      Return a JSON response matching this schema:
      {
        "sceneTitle": string,
        "sceneDescription": string,
        "imagePrompt": string,
        "targetKeywords": [
          { "word": string, "meaningBangla": string, "example": string, "memoryTrick": string }
        ],
        "storyStarter": string
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const parsedResult = JSON.parse(response.text?.trim() || "{}");
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Story starter error:", error);
    res.json({
      sceneTitle: "A Cozy Coffee Shop in London",
      sceneDescription: "A beautiful, warm cafe scene with steam rising from coffee cups, people laughing, a cat resting by the window, and rain outside on London streets.",
      imagePrompt: "A cozy modern London cafe interior, big glass windows with raindrops, comfortable warm lighting, wood tables, a cute sleeping kitten, and delicious pastries.",
      targetKeywords: [
        { word: "Aroma", meaningBangla: "সুগন্ধ", example: "The aroma of fresh coffee was delightful.", memoryTrick: "Aroma sounds like Rome - imagine walking in Rome smelling delicious food!" },
        { word: "Cozy", meaningBangla: "আরামদায়ক", example: "It is very cozy in here.", memoryTrick: "Cozy sounds like a warm coat you wear in winter." }
      ],
      storyStarter: "Yesterday afternoon, I stepped inside a little coffee shop to escape the cold rain..."
    });
  }
});

// 9. Start a debate motion
app.get("/api/debate/start", async (req, res) => {
  try {
    const ai = getAI();
    const prompt = `
      Create an engaging, educational debate topic suited for English learners.
      Make the motion relevant to technology, careers, or daily habits.
      Provide the motion, a summary of arguments for both sides (in simple English), and 5 high-impact vocabulary words to use.

      Return a JSON response matching this schema:
      {
        "motion": string,
        "category": string,
        "difficulty": string,
        "proPoints": string[],
        "conPoints": string[],
        "vocabWords": [
          { "word": string, "meaning": string, "example": string }
        ],
        "aiOpening": string
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    res.json(JSON.parse(response.text?.trim() || "{}"));
  } catch (error: any) {
    console.error("Debate start error:", error);
    res.json({
      motion: "Remote work is better than working from a physical office.",
      category: "Careers",
      difficulty: "Intermediate",
      proPoints: ["Saves commute time", "Better work-life balance", "Access to global jobs"],
      conPoints: ["Feelings of isolation", "Difficulty separating home/work", "Less face-to-face team collaboration"],
      vocabWords: [
        { word: "Commute", meaning: "কর্মস্থলে যাতায়াত", example: "I save two hours a day by avoiding the daily commute." },
        { word: "Collaboration", meaning: "যৌথভাবে কাজ করা", example: "Excellent collaboration is key to shipping scalable code." }
      ],
      aiOpening: "Welcome to the debate arena! Today, we are debating the motion: 'Remote work is better than working from a physical office.' I will be arguing in FAVOR of physical offices. To start, how do you feel about this? Do you prefer working from home, and why?"
    });
  }
});

// 10. Process debate response
app.post("/api/debate/respond", async (req, res) => {
  const { userArgument, debateHistory, motion } = req.body;
  try {
    const ai = getAI();
    const prompt = `
      You are an intellectual debate opponent and referee.
      The motion is: "${motion}".
      The user just argued: "${userArgument}".
      Analyze the user's argument, provide a friendly counter-argument, and give feedback on:
      1. Logic Strength (how convincing they were)
      2. Vocabulary improvements
      3. Grammar or accent phrasing tips

      Return a JSON response matching this schema:
      {
        "aiCounter": string,
        "feedback": {
          "strengthScore": number,
          "strengths": string,
          "weaknesses": string,
          "betterWaysToSay": [
            { "original": string, "improved": string, "explanation": string }
          ]
        }
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    res.json(JSON.parse(response.text?.trim() || "{}"));
  } catch (error: any) {
    console.error("Debate process error:", error);
    res.status(500).json({ error: "Failed to process debate step" });
  }
});

// --- VITE MIDDLEWARE SETUP ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI English Coach server running on port ${PORT}`);
  });
}

startServer();
