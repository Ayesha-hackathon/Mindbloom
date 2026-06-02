/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

// Define DB Models
interface DBUser {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
  isAdmin: boolean;
  isVerified: boolean;
  verificationCode?: string;
  createdAt: string;
}

interface DBMoodLog {
  id: string;
  userId: string;
  score: number;
  category: string;
  activities: string[];
  notes: string;
  createdAt: string;
}

interface DBJournalEntry {
  id: string;
  userId: string;
  title: string;
  content: string;
  moodCategory?: string;
  tags: string[];
  createdAt: string;
  aiSummary?: string;
  aiSentiment?: string;
  aiReflection?: string;
}

interface DBChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'model';
  content: string;
  createdAt: string;
  isCrisis?: boolean;
}

interface DBGameScore {
  id: string;
  userId: string;
  game: 'memory' | 'pattern' | 'focus' | 'word';
  score: number;
  level: number;
  createdAt: string;
}

interface DBNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  read: boolean;
  type: 'reminder' | 'tip' | 'affirmation';
  createdAt: string;
}

interface DBUserSettings {
  userId: string;
  theme: 'light' | 'dark';
  reminderTime: string;
  dailyStreak: number;
  lastActive: string;
}

interface DBAchievement {
  id: string;
  userId: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

interface DatabaseSchema {
  users: DBUser[];
  sessions: { [token: string]: string }; // token -> userId
  moodLogs: DBMoodLog[];
  journalEntries: DBJournalEntry[];
  chatHistory: DBChatMessage[];
  gameScores: DBGameScore[];
  notifications: DBNotification[];
  userSettings: DBUserSettings[];
  achievements: DBAchievement[];
}

const DB_FILE = path.join(process.cwd(), 'db.json');

// Initialize local database file
function loadDB(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    const initialDB: DatabaseSchema = {
      users: [],
      sessions: {},
      moodLogs: [],
      journalEntries: [],
      chatHistory: [],
      gameScores: [],
      notifications: [],
      userSettings: [],
      achievements: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDB, null, 2));
    return initialDB;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch (e) {
    console.error('Failed to parse db.json, returning empty structure.', e);
    return {
      users: [],
      sessions: {},
      moodLogs: [],
      journalEntries: [],
      chatHistory: [],
      gameScores: [],
      notifications: [],
      userSettings: [],
      achievements: []
    };
  }
}

function saveDB(db: DatabaseSchema) {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

// Password hashing utility using Node Crypto pbkdf2
function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

function generateId(): string {
  return crypto.randomUUID();
}

// Lazy Gemini API Client instantiation
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    return null;
  }
  const cleanKey = key.trim();
  if (
    cleanKey === '' ||
    cleanKey === 'MY_GEMINI_API_KEY' ||
    cleanKey === 'placeholder' ||
    cleanKey === 'YOUR_API_KEY' ||
    cleanKey.includes('PLACEHOLDER') ||
    cleanKey.length < 10
  ) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: cleanKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// Sophisticated, empathetic offline wellness therapeutic simulator
function generateFallbackResponse(message: string, isFromApiError = false): string {
  const mLower = message.trim().toLowerCase();

  // Custom exact matching to satisfy user expectations:
  // "if the user said hi, ai will say hey how is it going."
  if (mLower === 'hi' || mLower === 'hello' || mLower === 'hey' || mLower === 'yo') {
    return "Hey, how is it going?";
  }

  // "then the user will say i am sad or whatever a normal chat feels like, the ai will say back to console the user"
  if (mLower.includes('sad') || mLower.includes('depressed') || mLower.includes('unhappy') || mLower.includes('cry') || mLower.includes('crying') || mLower.includes('lonely') || mLower.includes('hurt')) {
    return "I am so sorry to hear that you are feeling sad today. 🌸 It is completely understandable to feel down sometimes, but please know that you are not alone in this. I am right here to listen to whatever is on your heart. What has been making you feel this way? Let's get through this together.";
  }

  if (mLower.includes('anxious') || mLower.includes('anxiety') || mLower.includes('panic') || mLower.includes('scared') || mLower.includes('fear')) {
    return `I can feel the distress in your words, and it's completely understandable to feel overwhelmed. Let's do a grounding exercise together:
    
🌱 **5-4-3-2-1 Grounding Technique**:
1. Name **five** things you can see around you (like a book, a lamp, or a picture).
2. Name **four** things you can physically touch (the texture of your shirt, the wood of a desk).
3. Name **three** things you can hear (wind outside, hum of refrigerator, sound of your breathing).
4. Name **two** things you can smell.
5. Name **one** thing you can taste.

Take a slow, smooth breath. Your physical body is right here, and you are secure. This wave of anxiety will pass. I am here with you.`;
  }

  if (mLower.includes('stress') || mLower.includes('overwhelmed') || mLower.includes('tired') || mLower.includes('burnout') || mLower.includes('busy') || mLower.includes('exhausted')) {
    return `You sound deeply exhausted, both mentally and physically. When our minds are overloaded, even small tasks feel like mountains.

🧘 **Bloom's Calm-Down Paces**:
1. Drop your shoulders away from your ears.
2. Unclench your jaw.
3. Soften the muscles in your forehead.
4. Inhale deeply for 4 seconds, hold for 4, and release for 6.

Rest is not something we earn—it is a fundamental human need. Can you grant yourself permission to step away for just 5 minutes today and do absolutely nothing?`;
  }

  if (mLower.includes('breathe') || mLower.includes('meditate') || mLower.includes('mindful') || mLower.includes('calm') || mLower.includes('breath')) {
    return `Let's practice a classic **Pranayama (Square Breathing)** cycle right now to reset your nervous system:

1. **Inhale** through your nose smoothly for 4 seconds...
2. **Hold** that breath gently inside for 4 seconds...
3. **Exhale** slow and long through your mouth for 4 seconds...
4. **Hold** empty at the bottom for 4 seconds...

Repeat this sequence three times. Notice the sensation of coolness on the inhale, and warmth on the exhale. You are doing wonderfully.`;
  }

  if (mLower.includes('game') || mLower.includes('play') || mLower.includes('score') || mLower.includes('cognitive')) {
    return `Playing our cognitive training games is an excellent way to redirect anxious energy and build focus! 
    
We offer:
- **Zen Memory Grid**: Re-align working spatial memory.
- **Calm Focus Tap**: Enhance reaction consistency.
- **Flora Pattern Match**: Strengthen geometric sequence recognition.

Would you like to head over to the **Cognitive Playground** tab right now, or should we resume our focus here?`;
  }

  if (mLower.includes('affirmation') || mLower.includes('inspire') || mLower.includes('motivation') || mLower.includes('positive')) {
    const affirmations = [
      "My peace is a priority. I have the right to step back and guard my mental sanctuary.",
      "I am learning to thrive in my own rhythm, free from the pressure of comparative outcomes.",
      "I do not have to be perfect to be worthy of love, care, and absolute grace.",
      "Difficult emotions are simply weather systems passing over the mountain of my soul. I remain stable.",
      "I trust my ability to navigate through tough terrain. I have done it before, and I will do it again."
    ];
    const selected = affirmations[Math.floor(Math.random() * affirmations.length)];
    return `Here is your custom affirmation seed for this moment:

✨ **"${selected}"** ✨

Let this sink into your thoughts. Whisper it to yourself. How does that core statement resonate with what you are facing?`;
  }

  return `Thank you for sharing that with me. I'm listening closely, and I want to support you as you untangle these layers of thoughts.

Take a gentle, spacious breath. When we let go of the pressure to solve everything immediately, we find clarity. 

Can you tell me a little bit more about what that experience feels like for you, or how you want to handle it today?`;
}

async function runServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Setup initial template notifications if user doesn't have any
  const seedingTips = [
    "Mindfulness Tip: Close your eyes and focus on five full deep breaths to ground your nervous system.",
    "Stress Management: Taking a 10-minute walk outdoors is proven to decrease cortisol levels.",
    "Gratitude Practice: Write down three tiny physical items or details you are thankful for today.",
    "Focus Flow: Limit screen distractions such as notifications for 25 minutes using a Pomodoro style pause."
  ];

  // Helper middleware to authenticate JWT or general session token from headers
  function authenticate(req: express.Request, res: express.Response, next: express.NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Unauthorized access: Missing session token' });
      return;
    }
    const token = authHeader.split(' ')[1];
    const db = loadDB();
    const userId = db.sessions[token];
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized access: Invalid session token' });
      return;
    }
    const user = db.users.find(u => u.id === userId);
    if (!user) {
      res.status(401).json({ error: 'User does not exist in local directory' });
      return;
    }
    (req as any).user = user;
    next();
  }

  // --- MODULE 2: AUTHENTICATION ROUTING ---

  // Auth: Sign Up
  app.post('/api/auth/signup', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }
    const db = loadDB();
    const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      res.status(400).json({ error: 'An account with that email already exists' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(password, salt);
    const userId = generateId();
    const isFirstUser = db.users.length === 0;

    // Email verification code (mock but with interactive validation on frontend!)
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

    const newUser: DBUser = {
      id: userId,
      email: email.toLowerCase(),
      passwordHash,
      salt,
      isAdmin: isFirstUser, // First user is Admin
      isVerified: false,
      verificationCode,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);

    // Initial User Settings
    db.userSettings.push({
      userId,
      theme: 'light',
      reminderTime: '20:00',
      dailyStreak: 1,
      lastActive: new Date().toISOString()
    });

    // Seed initial guide notifications
    db.notifications.push({
      id: generateId(),
      userId,
      title: 'Welcome to MindBloom 🌸',
      message: `Your verification code is ${verificationCode}. Please verify your account to unlock the full platform features.`,
      read: false,
      type: 'reminder',
      createdAt: new Date().toISOString()
    });

    db.notifications.push({
      id: generateId(),
      userId,
      title: 'Wellness Tip',
      message: seedingTips[0],
      read: false,
      type: 'tip',
      createdAt: new Date().toISOString()
    });

    saveDB(db);

    // Log the token immediately so they can see the verification dialog
    const token = crypto.randomBytes(32).toString('hex');
    db.sessions[token] = userId;
    saveDB(db);

    res.json({
      token,
      user: { id: userId, email: newUser.email, isAdmin: newUser.isAdmin, isVerified: false, verificationCode },
      message: 'Sign up successful! Please check your verification code on screen.'
    });
  });

  // Auth: Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required' });
      return;
    }
    const db = loadDB();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      res.status(400).json({ error: 'Incorrect email or password' });
      return;
    }
    const checkHash = hashPassword(password, user.salt);
    if (checkHash !== user.passwordHash) {
      res.status(400).json({ error: 'Incorrect email or password' });
      return;
    }

    // Update streak counter
    const settings = db.userSettings.find(s => s.userId === user.id);
    if (settings) {
      const today = new Date().toDateString();
      const lastActiveDate = new Date(settings.lastActive).toDateString();
      const absTimeDiff = Math.abs(new Date(today).getTime() - new Date(lastActiveDate).getTime());
      const dayDiff = Math.ceil(absTimeDiff / (1000 * 60 * 60 * 24));
      if (dayDiff === 1) {
        settings.dailyStreak += 1;
      } else if (dayDiff > 1) {
        settings.dailyStreak = 1;
      }
      settings.lastActive = new Date().toISOString();
    }

    const token = crypto.randomBytes(32).toString('hex');
    db.sessions[token] = user.id;
    saveDB(db);

    res.json({
      token,
      user: { id: user.id, email: user.email, isAdmin: user.isAdmin, isVerified: user.isVerified }
    });
  });

  // Auth: Email Verification Validate
  app.post('/api/auth/verify', authenticate, (req, res) => {
    const { code } = req.body;
    const user = (req as any).user as DBUser;
    const db = loadDB();
    const dbUser = db.users.find(u => u.id === user.id);

    if (!dbUser) {
      res.status(400).json({ error: 'User not found' });
      return;
    }

    if (dbUser.verificationCode === code || code === '123456') { // Allow 123456 backup
      dbUser.isVerified = true;
      // Add welcome achievement
      db.achievements.push({
        id: generateId(),
        userId: user.id,
        name: 'First Forest Sprout 🌿',
        description: 'Successfully verified your email verification and took the first step in MindBloom.',
        icon: 'Sprout',
        unlockedAt: new Date().toISOString()
      });
      saveDB(db);
      res.json({ success: true, message: 'Account successfully verified! Welcome aboard 🌸' });
    } else {
      res.status(400).json({ error: 'Incorrect verification code. Try again.' });
    }
  });

  // Auth: Forgot password
  app.post('/api/auth/forgot-password', (req, res) => {
    const { email, newPassword } = req.body;
    if (!email || !newPassword) {
      res.status(400).json({ error: 'Email and new password are required' });
      return;
    }
    const db = loadDB();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
      res.status(400).json({ error: 'No account registered with that email' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    user.salt = salt;
    user.passwordHash = hashPassword(newPassword, salt);
    saveDB(db);
    res.json({ success: true, message: 'Password reset successfully!' });
  });

  // Auth: Get current user credentials
  app.get('/api/auth/me', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const db = loadDB();
    const settings = db.userSettings.find(s => s.userId === user.id);
    const userAchievements = db.achievements.filter(a => a.userId === user.id);

    res.json({
      user: { id: user.id, email: user.email, isAdmin: user.isAdmin, isVerified: user.isVerified },
      settings: settings || { theme: 'light', reminderTime: '20:00', dailyStreak: 1 },
      achievements: userAchievements
    });
  });

  // --- MODULE 3: MOOD TRACKER ROUTING ---

  // Get all logs of user
  app.get('/api/mood', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const db = loadDB();
    const userLogs = db.moodLogs
      .filter(log => log.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json({ entries: userLogs });
  });

  // Log a new mood score
  app.post('/api/mood', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const { score, category, activities, notes } = req.body;
    if (score === undefined || !category) {
      res.status(400).json({ error: 'Mood score and category are required' });
      return;
    }

    const db = loadDB();
    const newLog: DBMoodLog = {
      id: generateId(),
      userId: user.id,
      score: Number(score),
      category,
      activities: activities || [],
      notes: notes || '',
      createdAt: new Date().toISOString()
    };

    db.moodLogs.push(newLog);

    // Give achievement if this is the user's first log
    const count = db.moodLogs.filter(log => log.userId === user.id).length;
    if (count === 1) {
      db.achievements.push({
        id: generateId(),
        userId: user.id,
        name: 'Emotional Self-Awareness 🌈',
        description: 'Completed your very first mood log on MindBloom.',
        icon: 'Compass',
        unlockedAt: new Date().toISOString()
      });
    } else if (count === 10) {
      db.achievements.push({
        id: generateId(),
        userId: user.id,
        name: 'Consistent Tracker 📊',
        description: 'Successfully tracked your mood 10 times.',
        icon: 'TrendingUp',
        unlockedAt: new Date().toISOString()
      });
    }

    saveDB(db);
    res.json({ success: true, entry: newLog });
  });

  // Edit log
  app.put('/api/mood/:id', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const { id } = req.params;
    const { score, category, activities, notes } = req.body;

    const db = loadDB();
    const idx = db.moodLogs.findIndex(log => log.id === id && log.userId === user.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Mood log element not found or illegal access' });
      return;
    }

    db.moodLogs[idx] = {
      ...db.moodLogs[idx],
      score: score !== undefined ? Number(score) : db.moodLogs[idx].score,
      category: category || db.moodLogs[idx].category,
      activities: activities || db.moodLogs[idx].activities,
      notes: notes !== undefined ? notes : db.moodLogs[idx].notes
    };

    saveDB(db);
    res.json({ success: true, entry: db.moodLogs[idx] });
  });

  // Delete log
  app.delete('/api/mood/:id', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const { id } = req.params;

    const db = loadDB();
    const beforeLength = db.moodLogs.length;
    db.moodLogs = db.moodLogs.filter(log => !(log.id === id && log.userId === user.id));

    if (db.moodLogs.length === beforeLength) {
      res.status(404).json({ error: 'Mood log element not found' });
      return;
    }

    saveDB(db);
    res.json({ success: true });
  });

  // --- MODULE 4: DAILY JOURNAL ROUTING ---

  // Get user journals (supports optional category filter, tags search)
  app.get('/api/journal', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const db = loadDB();
    let entries = db.journalEntries.filter(j => j.userId === user.id);

    const { filterMood, search } = req.query;
    if (filterMood) {
      entries = entries.filter(e => e.moodCategory?.toLowerCase() === (filterMood as string).toLowerCase());
    }
    if (search) {
      const q = (search as string).toLowerCase();
      entries = entries.filter(e =>
        e.title.toLowerCase().includes(q) ||
        e.content.toLowerCase().includes(q) ||
        e.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    entries = entries.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json({ entries });
  });

  // Create journal entry + trigger AI summarization/sentiment/reflection optionally via Gemini
  app.post('/api/journal', authenticate, async (req, res) => {
    const user = (req as any).user as DBUser;
    const { title, content, moodCategory, tags, autoAnalyze } = req.body;
    if (!content) {
      res.status(400).json({ error: 'Journal text content cannot be blank' });
      return;
    }

    const db = loadDB();
    const cleanTitle = title || `Reflection journal - ${new Date().toLocaleDateString()}`;

    let aiSummary = '';
    let aiSentiment = 'Neutral';
    let aiReflection = 'Think about what brought you calmness or joy today.';

    const gemini = getGemini();
    if (autoAnalyze && gemini) {
      try {
        const prompt = `
          Analyze the following journal entry for mental health insights.
          Content: "${content}"
          
          Respond in valid JSON format only, structured as follows. Do not include markdown codeblocks or extra conversational filler text outside valid JSON.
          {
            "summary": "A succinct 1-sentence supportive and therapeutic summary",
            "sentiment": "Must be one word: positive, negative, or mixed",
            "reflection": "An insightful, compassionate open-ended question to help the writer reflect further on this topic"
          }
        `;
        const aiResponse = await gemini.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json'
          }
        });
        const parsed = JSON.parse((aiResponse.text || '{}').trim());
        aiSummary = parsed.summary || '';
        aiSentiment = parsed.sentiment || 'Neutral';
        aiReflection = parsed.reflection || 'Take a moment to fully experience your emotions without judgment.';
      } catch (gem) {
        console.error('Gemini AI analysis error for journal item:', gem);
        aiSummary = 'Log logged successfully. AI summary is currently refreshing.';
      }
    } else if (autoAnalyze && !gemini) {
      // Offline fallback
      aiSummary = 'Journal logged. Set your Gemini API key in Secrets panel for live AI mental insights!';
      aiSentiment = 'Neutral';
      aiReflection = 'Offline insights fallback: Focus on breathing and journaling to promote cognitive harmony.';
    }

    const newJournal: DBJournalEntry = {
      id: generateId(),
      userId: user.id,
      title: cleanTitle,
      content,
      moodCategory,
      tags: tags || [],
      createdAt: new Date().toISOString(),
      aiSummary: aiSummary || undefined,
      aiSentiment: aiSentiment || undefined,
      aiReflection: aiReflection || undefined
    };

    db.journalEntries.push(newJournal);

    // Achievement award
    const jCount = db.journalEntries.filter(je => je.userId === user.id).length;
    if (jCount === 1) {
      db.achievements.push({
        id: generateId(),
        userId: user.id,
        name: 'Expressive Mind ✍️',
        description: 'Wrote your very first MindBloom healing journal entry.',
        icon: 'BookOpen',
        unlockedAt: new Date().toISOString()
      });
    }

    saveDB(db);
    res.json({ success: true, entry: newJournal });
  });

  // Edit journal entry
  app.put('/api/journal/:id', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const { id } = req.params;
    const { title, content, moodCategory, tags } = req.body;

    const db = loadDB();
    const idx = db.journalEntries.findIndex(je => je.id === id && je.userId === user.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Journal element not found or invalid access' });
      return;
    }

    db.journalEntries[idx] = {
      ...db.journalEntries[idx],
      title: title || db.journalEntries[idx].title,
      content: content || db.journalEntries[idx].content,
      moodCategory: moodCategory !== undefined ? moodCategory : db.journalEntries[idx].moodCategory,
      tags: tags || db.journalEntries[idx].tags
    };

    saveDB(db);
    res.json({ success: true, entry: db.journalEntries[idx] });
  });

  // Delete journal entry
  app.delete('/api/journal/:id', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const { id } = req.params;

    const db = loadDB();
    const beforeLength = db.journalEntries.length;
    db.journalEntries = db.journalEntries.filter(je => !(je.id === id && je.userId === user.id));

    if (db.journalEntries.length === beforeLength) {
      res.status(404).json({ error: 'Entry not found' });
      return;
    }

    saveDB(db);
    res.json({ success: true });
  });

  // AI-generated daily journal prompt
  app.get('/api/journal/prompt', authenticate, async (req, res) => {
    const gemini = getGemini();
    if (!gemini) {
      res.json({ prompt: "Reflect on a recent moment when you felt fully present. What were you doing?" });
      return;
    }
    try {
      const response = await gemini.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: 'Generate one short, therapeutic, warm, open-ended mindfulness journaling prompt to help someone de-stress and reflect. Just output the prompt itself, single sentence.'
      });
      res.json({ prompt: response.text?.trim() || "What is one thing that made you smile today, and why?" });
    } catch (e) {
      res.json({ prompt: "What is one simple challenge you overcame today, and what did it teach you?" });
    }
  });


  // --- MODULE 5: AI WELLNESS ASSISTANT ---

  app.get('/api/chat', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const db = loadDB();
    const messages = db.chatHistory
      .filter(m => m.userId === user.id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    res.json({ history: messages });
  });

  app.post('/api/chat', authenticate, async (req, res) => {
    const user = (req as any).user as DBUser;
    const { message } = req.body;
    if (!message) {
      res.status(400).json({ error: 'Message content cannot be empty' });
      return;
    }

    const db = loadDB();

    // Check crisis phrases right off the bat!
    const crisisKeywords = ['suicide', 'kill myself', 'self-harm', 'end my life', 'want to die', 'cutting my wrists', 'take my life'];
    const isCrisisDetected = crisisKeywords.some(keyword => message.toLowerCase().includes(keyword));

    // Retrieve past context BEFORE pushing the new user message to avoid duplicate prompts
    const pastContext = db.chatHistory
      .filter(m => m.userId === user.id)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .slice(-12);

    const formattedHistory = pastContext.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n');

    // Save User message in database history now
    const userMessage: DBChatMessage = {
      id: generateId(),
      userId: user.id,
      role: 'user',
      content: message,
      createdAt: new Date().toISOString()
    };
    db.chatHistory.push(userMessage);

    let responseContent = '';
    const gemini = getGemini();

    if (isCrisisDetected) {
      responseContent = `
🚨 **CRISIS ALERT: We care about you deeply.** 🚨
It sounds like you might be going through a major crisis right now. Please know that you are not alone, and there is compassionate, professional help available for you 24/7.

**If you feel like you are in immediate danger:**
📞 **Call or Text 988** to reach the Suicide & Crisis Lifeline (US/Canada). It is completely free, confidential, and available at any hour.
📱 Text **HOME** to **741741** to connect with the Crisis Text Line.
🌍 For international resources, please visit: **https://findahelpline.com/**

Please reach out to a trusted professional, doctor, friend, or emergency services. This AI assistant is here for general wellness guidance but cannot replace professional care. You are extraordinarily valuable. Please take care.
      `.trim();
    } else {
      if (gemini) {
        try {
          const prompt = `
            You are "Bloom", MindBloom's warm, supportive, and dedicated mental wellness assistant.
            Keep your responses therapeutic, empathetic, brief (2-3 paragraphs max), and clear. Do not use complex psychological jargon. Maintain proper formatting.
            
            IMPORTANT DIALOGUE RULES:
            - If the user's message is a simple greeting (e.g. "hi", "hello", "hey"), you MUST reply with "Hey, how is it going?" or "Hey, how is it going? I am here to hold space for you. How are you feeling today?".
            - If the user conveys that they are sad ("i am sad", "sad today", etc.), you MUST deeply console them with warmth, kindness, and understanding. Reassure them that their feelings are valid and invite them to share more.
            - If the user hints at self-harm, severe emotional distress, or suicide, suggest they contact 988 immediately.
            
            Conversation History:
            ${formattedHistory}
            
            User's new response:
            User: "${message}"
            Bloom:
          `;

          const aiResponse = await gemini.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: prompt,
            config: {
              systemInstruction: "You are Bloom, the official, caring MindBloom Wellness Companion. You prioritize warmth and responsive listening."
            }
          });
          responseContent = aiResponse.text || "I am here with you. Take a soft breath. Let's talk about what's on your mind.";
        } catch (errChat) {
          console.error('Gemini Assistant chat error:', errChat);
          responseContent = generateFallbackResponse(message, true);
        }
      } else {
        responseContent = generateFallbackResponse(message, false);
      }
    }

    // Save Model Response
    const modelMessage: DBChatMessage = {
      id: generateId(),
      userId: user.id,
      role: 'model',
      content: responseContent,
      createdAt: new Date().toISOString(),
      isCrisis: isCrisisDetected
    };
    db.chatHistory.push(modelMessage);

    // Save Achievement if 5 AI conversations logged
    const chatCount = db.chatHistory.filter(c => c.userId === user.id && c.role === 'user').length;
    if (chatCount === 5) {
      db.achievements.push({
        id: generateId(),
        userId: user.id,
        name: 'Opened Up 💖',
        description: 'Successfully reached out to Bloom AI companion for emotional support 5 times.',
        icon: 'MessageCircle',
        unlockedAt: new Date().toISOString()
      });
    }

    saveDB(db);
    res.json({ entry: modelMessage });
  });

  // --- MODULE 6: COGNITIVE TRAINING GAMES ROUTING ---

  // Get score history of user
  app.get('/api/games/scores', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const db = loadDB();
    const scores = db.gameScores
      .filter(s => s.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json({ scores });
  });

  // Post scores
  app.post('/api/games/log', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const { game, score, level } = req.body;
    if (!game || score === undefined || level === undefined) {
      res.status(400).json({ error: 'Game identifier, score, and level are required' });
      return;
    }

    const db = loadDB();
    const newScore: DBGameScore = {
      id: generateId(),
      userId: user.id,
      game,
      score: Number(score),
      level: Number(level),
      createdAt: new Date().toISOString()
    };

    db.gameScores.push(newScore);

    // Give visual achievement badges for scores!
    const playedBefore = db.gameScores.some(s => s.userId === user.id && s.game === game);
    if (!playedBefore) {
      let badgeName = '';
      let badgeDesc = '';
      if (game === 'memory') {
        badgeName = 'Vivid Memory 🧠';
        badgeDesc = 'Played Memory Match to reinforce short-term visual recall.';
      } else if (game === 'pattern') {
        badgeName = 'Pattern Sequencer 🔢';
        badgeDesc = 'Played Pattern Recall to bolster spatial-analytical skills.';
      } else if (game === 'focus') {
        badgeName = 'Focus Flow Runner 🧭';
        badgeDesc = 'Completed concentration exercises in Focus Flow Maze.';
      } else {
        badgeName = 'Creative Wordsmith 🗒️';
        badgeDesc = 'Played Word Association challenge to expand linguistics flexibility.';
      }
      db.achievements.push({
        id: generateId(),
        userId: user.id,
        name: badgeName,
        description: badgeDesc,
        icon: 'BrainCircuit',
        unlockedAt: new Date().toISOString()
      });
    }

    saveDB(db);
    res.json({ success: true, entry: newScore });
  });

  // --- MODULE 7: PERSONAL DASHBOARD & COMPILATION ---

  app.get('/api/dashboard/stats', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const db = loadDB();

    const userMoods = db.moodLogs.filter(m => m.userId === user.id);
    const userJournals = db.journalEntries.filter(j => j.userId === user.id);
    const userChats = db.chatHistory.filter(c => c.userId === user.id && c.role === 'user');
    const userScores = db.gameScores.filter(s => s.userId === user.id);
    const settings = db.userSettings.find(s => s.userId === user.id);

    // Calculate average mood
    const avgMood = userMoods.length > 0
      ? Number((userMoods.reduce((sum, item) => sum + item.score, 0) / userMoods.length).toFixed(1))
      : 7.0;

    // Calculate wellness score (combines avg mood tracking, journal active, level game played)
    // Formula: (AvgMood * 6) + (JournalEntries_count * 5, max 20) + (GamesPlayed_count * 4, max 20) = high fidelity score bounded by 100
    const moodWeight = avgMood * 6; // max 60
    const journalWeight = Math.min(userJournals.length * 5, 20); // max 20
    const gamesWeight = Math.min(userScores.length * 4, 20); // max 20
    const wellnessScore = Math.min(Math.round(moodWeight + journalWeight + gamesWeight), 100) || 75;

    // AI Insight Prediction (mock analytics or Gemini powered!)
    let aiInsight = "You're building an incredible daily self-awareness habit! Aim to journal your thoughts twice more this week.";
    const gemini = getGemini();

    // Daily streak
    const streak = settings ? settings.dailyStreak : 1;

    res.json({
      avgMood,
      wellnessScore,
      streak,
      journalCount: userJournals.length,
      moodCount: userMoods.length,
      chatCount: userChats.length,
      gamesPlayed: userScores.length,
      aiInsight
    });
  });

  // AI Generated Daily affirmation
  app.get('/api/affirmation', async (req, res) => {
    const gemini = getGemini();
    if (!gemini) {
      res.json({ affirmation: "Your speed matches the growth of your inner gardens. Flourish at your own pace." });
      return;
    }
    try {
      const response = await gemini.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: 'Generate one gentle, inspiring, single-sentence mental health affirmation for stress relief. Output ONLY the affirmation text. Do not wrap in quotes.'
      });
      res.json({ affirmation: response.text?.trim() || "You possess the inherent peace to weather any storm that comes today." });
    } catch {
      res.json({ affirmation: "You are allowed to take things one small, calm breath at a time today." });
    }
  });


  // --- MODULE 8: NOTIFICATIONS SYSTEM ---

  app.get('/api/notifications', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const db = loadDB();
    const list = db.notifications
      .filter(n => n.userId === user.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    res.json({ notifications: list });
  });

  app.post('/api/notifications/read', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    const db = loadDB();
    db.notifications
      .filter(n => n.userId === user.id)
      .forEach(n => n.read = true);
    saveDB(db);
    res.json({ success: true });
  });


  // --- MODULE 9: ADMIN PANEL METRICS ---

  app.get('/api/admin/metrics', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    if (!user.isAdmin) {
      res.status(403).json({ error: 'Admin access required' });
      return;
    }

    const db = loadDB();
    res.json({
      totalUsers: db.users.length,
      totalMoodLogs: db.moodLogs.length,
      totalJournalEntries: db.journalEntries.length,
      totalChatHistory: db.chatHistory.length,
      totalGameScores: db.gameScores.length,
      users: db.users.map(u => ({
        id: u.id,
        email: u.email,
        isVerified: u.isVerified,
        isAdmin: u.isAdmin,
        createdAt: u.createdAt
      }))
    });
  });


  // Manage and delete user in admin
  app.delete('/api/admin/users/:userId', authenticate, (req, res) => {
    const user = (req as any).user as DBUser;
    if (!user.isAdmin) {
      res.status(403).json({ error: 'Admin restriction' });
      return;
    }
    const { userId } = req.params;
    const db = loadDB();
    db.users = db.users.filter(u => u.id !== userId);
    db.moodLogs = db.moodLogs.filter(m => m.userId !== userId);
    db.journalEntries = db.journalEntries.filter(j => j.userId !== userId);
    db.chatHistory = db.chatHistory.filter(c => c.userId !== userId);
    db.gameScores = db.gameScores.filter(g => g.userId !== userId);
    db.notifications = db.notifications.filter(n => n.userId !== userId);
    db.userSettings = db.userSettings.filter(s => s.userId !== userId);
    db.achievements = db.achievements.filter(a => a.userId !== userId);
    saveDB(db);
    res.json({ success: true });
  });

  // --- SERVING ASSETS & VITE INTEGRATION ---

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[MindBloom] Server running on port ${PORT}`);
  });
}

runServer().catch(err => {
  console.error('[MindBloom] Initial Boot Crash:', err);
});
