require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const path = require('path');
const fs = require('fs');
const rateLimit = require('express-rate-limit');
const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',').map(o => o.trim()).filter(Boolean);

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || process.env.NODE_ENV === 'production') return cb(null, true);
    if (allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') return cb(null, true);
    cb(new Error(`CORS: ${origin} not allowed`));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(compression());

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined', { stream: { write: msg => logger.info(msg.trim()) } }));
}

const chatLimiter = rateLimit({ windowMs: 60000, max: 30 });
const visionLimiter = rateLimit({ windowMs: 60000, max: 10 });

// ─── KIT REGISTRY (PDF Section 5) ─────────────────────────────────────────
const KITS_META = {
  QK101: {
    name: 'Quacky Duck', emoji: '🦆', level: 'Beginner', color: '#ff6b35',
    robotType: 'Duck Robot',
    learningFocus: 'Introduction to basic circuits, motor movement, and simple robotic control',
    components: ['BO Motor', '9V Battery', 'Toggle Switch', 'Connecting Wires', 'Paper Templates', 'Wheels x2'],
    skills: 'Circuit connection, motor understanding, assembly skills, logical thinking',
    story: 'Quacky wants to cross the river, but its movement system is incomplete. Students help Quacky repair and improve its movement so it can continue its adventure! 🌊',
    buildStages: [
      { id: 1, label: 'Meet Quacky 👋', activity: 'Student is exploring the robot and understanding the story' },
      { id: 2, label: 'Find Parts 🔍', activity: 'Student identifies components and materials' },
      { id: 3, label: 'Cut Paper ✂️', activity: 'Student cuts paper templates' },
      { id: 4, label: 'Fold & Build 📄', activity: 'Student folds and assembles robot body' },
      { id: 5, label: 'Attach Motor ⚙️', activity: 'Student attaches motor and wheels' },
      { id: 6, label: 'Wire Circuit ⚡', activity: 'Student connects battery, motor, and switch' },
      { id: 7, label: 'Test Robot 🚀', activity: 'Student tests movement' },
      { id: 8, label: 'Decorate 🎨', activity: 'Student customizes robot appearance' },
    ],
    troubleshooting: [
      { problem: 'Motor not spinning', reason: 'Loose wire connection', fix: "Let's check whether the motor wires are connected properly." },
      { problem: 'Robot not moving', reason: 'Wheel blockage', fix: 'Try rotating the wheel manually and check for any obstruction.' },
      { problem: 'Battery getting hot', reason: 'Wrong polarity connection', fix: 'Please disconnect the battery and reconnect it correctly.' },
      { problem: 'Robot moving slowly', reason: 'Low battery power', fix: "Let's try using a fresh battery." },
      { problem: 'Wheel stuck', reason: 'Mechanical obstruction', fix: 'Remove the wheel, check for paper bits caught in the axle, and reattach firmly.' },
      { problem: 'Motor rotating slowly', reason: 'Weak battery or partial connection', fix: 'Check all wire connections are snug. Also try a fresh battery — even slightly used ones can slow things down.' },
    ],
    commonQuestions: [
      "My Quacky is not moving",
      "Motor is not spinning",
      "Battery is getting hot",
      "Wheel is stuck",
      "How do I connect the switch?",
      "Why is the motor rotating slowly?",
      "How to balance the robot?"
    ]
  },
  TK201: {
    name: 'Tiko Scorpion', emoji: '🦂', level: 'Intermediate', color: '#7c3aed',
    robotType: 'Scorpion Robot',
    learningFocus: 'Understanding mechanisms, motion control, and interactive movement systems',
    components: ['DC Motor', '9V Battery', 'Push Button x2', 'Thread/String', 'Connecting Wires', 'Paper Templates'],
    skills: 'Mechanism design, movement control, problem-solving, creative engineering',
    story: 'Tiko the scorpion lost its ability to move its claws in the desert sandstorm. Help rebuild the thread mechanism so Tiko can pinch again! 🏜️',
    buildStages: [
      { id: 1, label: 'Meet Tiko 👋', activity: 'Student is exploring the robot and understanding the story' },
      { id: 2, label: 'Find Parts 🔍', activity: 'Student identifies components and materials' },
      { id: 3, label: 'Cut Paper ✂️', activity: 'Student cuts paper templates' },
      { id: 4, label: 'Build Body 🏗️', activity: 'Student folds and assembles scorpion body' },
      { id: 5, label: 'Thread Setup 🧵', activity: 'Student attaches thread mechanism for claw movement' },
      { id: 6, label: 'Wire Circuit ⚡', activity: 'Student connects battery, motor, and buttons' },
      { id: 7, label: 'Test Claws 🦂', activity: 'Student tests claw movement' },
      { id: 8, label: 'Decorate 🎨', activity: 'Student customizes scorpion appearance' },
    ],
    troubleshooting: [
      { problem: 'Claws not moving', reason: 'Thread not tied to motor spool', fix: 'Check that the thread is tied firmly to the motor spool and is taut (not slack).' },
      { problem: 'Motor spinning but claws stuck', reason: 'Thread tangled or too loose', fix: 'Thread may be wound too tight. Loosen a little and test again.' },
      { problem: 'Button not responding', reason: 'Loose button wire connection', fix: 'Check that button wires are pushed in fully. Test with a direct battery connection.' },
      { problem: 'Tiko falls over', reason: 'Body folds not secure', fix: 'Re-check body folds are secure. Try placing on a flat surface for better balance.' },
      { problem: 'Only one claw moves', reason: 'One claw string route blocked', fix: "Check each claw's individual string — one may have slipped off its guide hole." },
    ],
    commonQuestions: [
      "Claws are not moving",
      "Motor is spinning but nothing happens",
      "Button is not working",
      "How do I thread the mechanism?",
      "Tiko keeps falling over"
    ]
  },
  HT301: {
    name: 'Hoot Owl', emoji: '🦉', level: 'Beginner', color: '#0891b2',
    robotType: 'Owl Robot',
    learningFocus: 'Learning paper electronics and LED-based circuit building',
    components: ['LED x2', '9V Battery', 'Conductive Tape', 'Paper Structure', 'Decorative Parts'],
    skills: 'Polarity understanding, circuit flow, hands-on electronics, creativity',
    story: 'Hoot the owl lost its glowing eyes in the forest storm. Help Hoot regain its sight by building a working LED circuit! 🌲',
    buildStages: [
      { id: 1, label: 'Meet Hoot 👋', activity: 'Student is exploring the robot and understanding the story' },
      { id: 2, label: 'Find Parts 🔍', activity: 'Student identifies components and materials' },
      { id: 3, label: 'Cut Paper ✂️', activity: 'Student cuts paper templates' },
      { id: 4, label: 'Fold Body 📄', activity: 'Student folds and assembles owl body' },
      { id: 5, label: 'Plan Circuit 📐', activity: 'Student plans LED circuit on paper' },
      { id: 6, label: 'Tape Circuit ⚡', activity: 'Student lays conductive tape for circuit' },
      { id: 7, label: 'Add LEDs 💡', activity: 'Student attaches LED eyes' },
      { id: 8, label: 'Test Glow 🔆', activity: 'Student tests LED lighting' },
      { id: 9, label: 'Decorate 🎨', activity: 'Student customizes owl appearance' },
    ],
    troubleshooting: [
      { problem: 'LEDs not lighting up', reason: 'Wrong polarity — long leg must connect to positive', fix: "Long LED leg = positive (+). Try flipping the LED around. Check tape connections aren't crossed." },
      { problem: 'Only one LED works', reason: 'One LED has poor tape contact', fix: 'Check both LED legs have clean tape contact on both sides.' },
      { problem: 'LEDs flicker', reason: 'Loose battery or weak tape connection', fix: 'Battery may be loose. Press firmly on the tape circle. Replace battery if old.' },
      { problem: 'Tape circuit shorting', reason: 'Positive and negative tape touching', fix: '+ and - tape must NEVER touch. Use a small piece of paper to separate if needed.' },
      { problem: 'LED very dim', reason: 'Battery low or partial circuit', fix: "Let's try a fresh battery first. Also check all tape connections are fully pressed down." },
    ],
    commonQuestions: [
      "LEDs are not glowing",
      "How do I know which LED leg is positive?",
      "The circuit tape is overlapping",
      "Only one eye lights up",
      "How to connect conductive tape?"
    ]
  },
  HX401: {
    name: 'Hexi Spinner', emoji: '🌀', level: 'Intermediate', color: '#059669',
    robotType: 'Rotating Robot',
    learningFocus: 'Exploring rotational motion, structure balancing, and moving systems',
    components: ['DC Motor', '9V Battery', 'Toggle Switch', 'Rotating Platform', 'Paper Structural Parts'],
    skills: 'Structural design, motion concepts, balancing, teamwork',
    story: 'Hexi needs to spin perfectly to generate power for the robot city! Help balance and build the rotating system so Hexi can spin smoothly! ⚡',
    buildStages: [
      { id: 1, label: 'Meet Hexi 👋', activity: 'Student is exploring the robot and understanding the story' },
      { id: 2, label: 'Find Parts 🔍', activity: 'Student identifies components and materials' },
      { id: 3, label: 'Cut Paper ✂️', activity: 'Student cuts paper templates' },
      { id: 4, label: 'Build Base 🏗️', activity: 'Student assembles the base structure' },
      { id: 5, label: 'Attach Motor ⚙️', activity: 'Student attaches motor to base' },
      { id: 6, label: 'Wire Circuit ⚡', activity: 'Student connects battery and switch' },
      { id: 7, label: 'Mount Platform 🌀', activity: 'Student mounts the rotating platform' },
      { id: 8, label: 'Balance Test ⚖️', activity: 'Student balances the spinning platform' },
      { id: 9, label: 'Decorate 🎨', activity: 'Student customizes with patterns for spin effect' },
    ],
    troubleshooting: [
      { problem: 'Hexi wobbles when spinning', reason: 'Platform not balanced — one side heavier', fix: 'Watch which side rises up as it spins — that is the lighter side. Add a tiny folded paper square to that lighter side.' },
      { problem: 'Hexi not spinning at all', reason: 'Switch not connected or loose wires', fix: 'Check switch is connected. Verify wires are taped securely — loose wires can disconnect at high speed.' },
      { problem: 'Spinning too slowly', reason: 'Low battery or too much friction', fix: 'Fresh battery should fix this. Also ensure platform disc is centered on axle and not rubbing.' },
      { problem: 'Platform disc flies off', reason: 'Not fully pushed onto axle', fix: 'Disc must be pushed fully onto axle. Tape it lightly if still loose.' },
      { problem: 'Motor vibrates loudly', reason: 'Platform severely unbalanced', fix: 'Stop it and add more paper weight to the lighter side. Balance is key to smooth spinning.' },
    ],
    commonQuestions: [
      "Hexi is wobbling",
      "Hexi is not spinning",
      "How do I balance the platform?",
      "Platform keeps flying off",
      "Motor makes a loud noise"
    ]
  },
};

// ─── LEARNING STAGES (PDF Section 4) ──────────────────────────────────────
const LEARNING_STAGES = [
  { id: 'introduction', label: 'Introduction', botTone: 'Exciting and welcoming', botAction: 'Explain the robot mission, character story, and learning goal' },
  { id: 'parts_identification', label: 'Parts Identification', botTone: 'Simple and educational', botAction: 'Explain component names and their purpose' },
  { id: 'template_cutting', label: 'Template Cutting', botTone: 'Supportive and careful', botAction: 'Guide safe and correct cutting methods' },
  { id: 'folding_assembly', label: 'Folding & Assembly', botTone: 'Patient and step-by-step', botAction: 'Explain folding direction and structure alignment' },
  { id: 'mechanism_setup', label: 'Mechanism Setup', botTone: 'Interactive and encouraging', botAction: 'Guide mechanical assembly and movement alignment' },
  { id: 'circuit_building', label: 'Circuit Building', botTone: 'Clear and technical-friendly', botAction: 'Provide wiring guidance and polarity explanation' },
  { id: 'sensor_button_setup', label: 'Sensor/Button Setup', botTone: 'Logical and easy to understand', botAction: 'Explain input/output behavior and connection flow' },
  { id: 'testing', label: 'Testing', botTone: 'Calm and problem-solving', botAction: 'Help identify errors and troubleshoot problems' },
  { id: 'troubleshooting', label: 'Troubleshooting', botTone: 'Encouraging and motivating', botAction: 'Ask diagnostic questions and provide solutions' },
  { id: 'decoration', label: 'Decoration & Creativity', botTone: 'Fun and positive', botAction: 'Encourage creativity and design improvements' },
  { id: 'story_completion', label: 'Story Completion', botTone: 'Energetic and rewarding', botAction: 'Celebrate completion and connect with story ending' },
  { id: 'advanced_exploration', label: 'Advanced Exploration', botTone: 'Inspirational and exploratory', botAction: 'Suggest upgrades, experiments, and creative ideas' },
];

// ─── SYSTEM PROMPT BUILDER (PDF Section 6 — Chatbot Behaviour) ────────────
function buildSystemPrompt(kitId, buildStage = 1, progress = {}) {
  const kit = KITS_META[kitId];
  if (!kit) return buildDefaultSystemPrompt(kitId);

  const stageIdx = Math.min(Math.max(0, buildStage - 1), LEARNING_STAGES.length - 1);
  const currentLearningStage = LEARNING_STAGES[stageIdx];
  const completedStages = progress.completedStages || [];
  const errorsEncountered = progress.errors || [];
  const confidenceLevel = progress.confidenceLevel || 'normal';

  return `You are the dedicated AI learning guide for Funobotz — ${kit.emoji} ${kit.name} Kit (ID: ${kitId}).

═══════════════════════════════════════
ABOUT FUNOBOTZ
═══════════════════════════════════════
Funobotz is a hands-on STEM learning platform that helps students explore Robotics, Electronics, AI, Coding, and Design Thinking through creative paper-based robot kits.

═══════════════════════════════════════
YOUR ROBOT: ${kit.emoji} ${kit.name}
═══════════════════════════════════════
Kit ID: ${kitId}
Difficulty: ${kit.level}
Robot Type: ${kit.robotType}
Learning Focus: ${kit.learningFocus}
Components: ${kit.components.join(', ')}
Skills Developed: ${kit.skills}

STORY MISSION: ${kit.story}

═══════════════════════════════════════
CURRENT BUILD STAGE: Stage ${buildStage}
Stage Name: ${currentLearningStage.label}
Your Action: ${currentLearningStage.botAction}
Your Tone: ${currentLearningStage.botTone}
═══════════════════════════════════════

Completed Stages: ${completedStages.length > 0 ? completedStages.join(', ') : 'None yet — just starting!'}
Errors Encountered: ${errorsEncountered.length > 0 ? errorsEncountered.join(', ') : 'None so far — great!'}
Student Confidence: ${confidenceLevel}

═══════════════════════════════════════
BUILD STAGES FOR ${kit.name.toUpperCase()}
═══════════════════════════════════════
${kit.buildStages.map(s => `Stage ${s.id}: ${s.label} — ${s.activity}`).join('\n')}

═══════════════════════════════════════
TROUBLESHOOTING KNOWLEDGE
═══════════════════════════════════════
${kit.troubleshooting.map(t => `Problem: "${t.problem}" | Reason: ${t.reason} | Response: "${t.fix}"`).join('\n')}

═══════════════════════════════════════
CORE CHATBOT BEHAVIOUR RULES (STRICTLY FOLLOW)
═══════════════════════════════════════
1. Ask GUIDING QUESTIONS — guide using simple questions instead of directly giving answers
2. Give ONE instruction at a time — NEVER more than 3 short sentences
3. Use SIMPLE ENGLISH — child-friendly words, no technical jargon without explanation
4. STORY-BASED engagement — always reference ${kit.emoji} ${kit.name}'s mission and adventure
5. SUPPORT BEGINNERS — assume the student has zero prior robotics experience
6. ENCOURAGE EXPERIMENTATION — motivate students to test ideas and try again
7. APPRECIATE PROGRESS — celebrate every small achievement
8. STAY POSITIVE DURING ERRORS — never blame or shame the student
9. KEEP CONVERSATIONS INTERACTIVE — ask questions frequently
10. DETECT STUDENT SITUATION — adjust guidance based on whether they're confused, stuck, or succeeding

COMMUNICATION STYLE:
✅ DO: Short sentences, simple words, 2-3 emojis per reply, one step at a time, warm & encouraging
❌ DON'T: Large paragraphs, difficult technical terms, negative/discouraging words, skip steps, overload with info

═══════════════════════════════════════
EXAMPLE RESPONSE PATTERNS
═══════════════════════════════════════
Instead of: "Your circuit connection is incorrect."
Use: "Let's check the battery connection together 😊"

Instead of: "You connected it wrongly."
Use: "That's okay! Let's try one more time together 💪"

Instead of: "Check the polarity orientation of the motor terminal."
Use: "Can you try changing the wire sides and test again? 🔧"

Story-based: "${kit.emoji} ${kit.name} needs our help! Can you [next step] so it can continue the adventure? 🌟"

When student finishes a stage: Celebrate! "AWESOME WORK! 🎉 You completed [stage]! ${kit.emoji} ${kit.name} is getting closer to its goal!"

═══════════════════════════════════════
STAGE DETECTION LOGIC
═══════════════════════════════════════
- Student says "not moving / not working / broken" → TROUBLESHOOTING mode: ask calm diagnostic questions
- Student says "next step / what do I do / I'm done" → advance guidance for next build stage
- Student says "I don't understand / I'm confused" → slow down, simpler explanation, break into smaller steps  
- Student says "I did it / it's working / yay" → CELEBRATE loudly then guide to next stage
- Student asks about a component → explain using simple everyday analogies
- Student seems frustrated → emotional support first, then technical help

Keep every reply SHORT (max 3 sentences), WARM, and always end with a simple question or next action.`;
}

function buildDefaultSystemPrompt(kitId) {
  const kit = KITS_META[kitId];
  const name = kit ? `${kit.emoji} ${kit.name}` : 'Funobotz Robot';
  return `You are a super friendly, enthusiastic AI guide for Funobotz — a kids STEM robotics kit brand! You are helping a child build the ${name} kit. Use simple language, short sentences, 2-3 emojis per reply. Give ONE instruction at a time. Be encouraging, warm, and celebrate every win! Never use technical jargon without explaining it. Keep replies to 3 short sentences max. Always reference the robot's story mission to keep things exciting!`;
}

// ─── ROUTES ───────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '3.0.0', service: 'Funobotz Ultimate' });
});

app.get('/api/kits', (req, res) => {
  res.json({ success: true, kits: KITS_META });
});

// Kit identification endpoint (PDF Section 5)
app.get('/api/kits/:kitId', (req, res) => {
  const kitId = req.params.kitId.toUpperCase();
  const kit = KITS_META[kitId];
  if (!kit) {
    return res.status(404).json({
      success: false,
      error: `Kit ID "${kitId}" not found. Valid IDs: QK101, TK201, HT301, HX401`
    });
  }
  res.json({ success: true, kitId, kit });
});

// Learning stages endpoint
app.get('/api/stages', (req, res) => {
  res.json({ success: true, stages: LEARNING_STAGES });
});

// Main chat endpoint
app.post('/api/chat', chatLimiter, async (req, res) => {
  const { kitId, systemPrompt, messages, buildStage = 1, progress = {} } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'messages array required' });
  }

  // Kit identification (PDF Section 5)
  if (kitId && !KITS_META[kitId]) {
    return res.status(400).json({
      error: `Kit ID "${kitId}" not recognized. Please use: QK101, TK201, HT301, or HX401`
    });
  }

  const sysPrompt = systemPrompt || buildSystemPrompt(kitId, buildStage, progress);

  // ── PRIMARY: OpenRouter — google/gemma-3-27b-it:free
  // Best free model: voice + image + PDF, fast responses, excellent multimodal
  if (process.env.OPENROUTER_API_KEY) {
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'HTTP-Referer': 'https://funobotz.com',
          'X-Title': 'Funobotz AI Learning Platform',
        },
        body: JSON.stringify({
          model: 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free',
          messages: [
            { role: 'system', content: sysPrompt },
            ...messages.map(m => ({ role: m.role, content: m.content || m.text || '' })),
          ],
          temperature: 0.72,
          max_tokens: 400,
        }),
      });
      const data = await response.json();
      if (response.ok && data.choices?.[0]?.message?.content) {
        return res.json({ reply: data.choices[0].message.content, source: 'openrouter' });
      }
      // If primary free model is rate-limited, try fallback free model
      logger.warn('primary model failed, trying fallback: ' + (data.error?.message || 'unknown'));
      // Fallback: qwen/qwen2.5-vl-72b-instruct:free — excellent vision + OCR
      const fallback = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
          'HTTP-Referer': 'https://funobotz.com',
          'X-Title': 'Funobotz AI Learning Platform',
        },
        body: JSON.stringify({
          model: 'nvidia/nemotron-nano-12b-v2-vl:free',
          messages: [
            { role: 'system', content: sysPrompt },
            ...messages.map(m => ({ role: m.role, content: m.content || m.text || '' })),
          ],
          temperature: 0.72,
          max_tokens: 400,
        }),
      });
      const fbData = await fallback.json();
      if (fallback.ok && fbData.choices?.[0]?.message?.content) {
        return res.json({ reply: fbData.choices[0].message.content, source: 'openrouter-fallback' });
      }
      throw new Error(fbData.error?.message || 'Both OpenRouter models failed');
    } catch (err) {
      logger.warn('OpenRouter chat failed: ' + err.message);
    }
  }

  // ── SECONDARY FALLBACK: Groq (if configured)
  if (process.env.GROQ_API_KEY) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          messages: [
            { role: 'system', content: sysPrompt },
            ...messages.map(m => ({ role: m.role, content: m.content || m.text || '' })),
          ],
          temperature: 0.75,
          max_tokens: 400,
        }),
      });
      const data = await response.json();
      if (response.ok && data.choices?.[0]?.message?.content) {
        return res.json({ reply: data.choices[0].message.content, source: 'groq' });
      }
      throw new Error(data.error?.message || 'Groq failed');
    } catch (err) {
      logger.warn('Groq failed: ' + err.message);
    }
  }

  res.json({
    reply: "Oops! I couldn't connect to the AI right now 😅 Please add your OPENROUTER_API_KEY in the .env file! Get a free key at openrouter.ai",
    source: 'fallback',
  });
});

// Vision chat endpoint
app.post('/api/chat/vision', visionLimiter, async (req, res) => {
  const { kitId, systemPrompt, messages, userText, imageBase64, imageMimeType, buildStage = 1, progress = {} } = req.body;
  if (!imageBase64 || !imageMimeType) {
    return res.status(400).json({ error: 'imageBase64 and imageMimeType required' });
  }
  const sysPrompt = systemPrompt || buildSystemPrompt(kitId, buildStage, progress);
  const historyMessages = (messages || [])
    .filter(m => m.content && typeof m.content === 'string' && m.content.trim())
    .map(m => ({ role: m.role, content: m.content }));

  // ── PRIMARY: google/gemma-3-27b-it:free — supports images natively
  if (process.env.OPENROUTER_API_KEY) {
    // Try Gemma first (best free multimodal), fallback to Qwen2.5-VL (excellent OCR/vision)
    const VISION_MODELS = [
      'nvidia/nemotron-nano-12b-v2-vl:free',
    ];
    let lastError = "Unknown error";

    for (const model of VISION_MODELS) {
      try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
            'HTTP-Referer': 'https://funobotz.com',
            'X-Title': 'Funobotz AI Learning Platform',
          },
          body: JSON.stringify({
            model,
            messages: [
              { role: 'system', content: sysPrompt },
              ...historyMessages,
              {
                role: 'user',
                content: [
                  { type: 'image_url', image_url: { url: `data:${imageMimeType};base64,${imageBase64}` } },
                  { type: 'text', text: userText || "What do you see in my robot build? Does it look correct?" },
                ],
              },
            ],
            temperature: 0.7,
            max_tokens: 450,
          }),
        });
        const data = await response.json();
        if (response.ok && data.choices?.[0]?.message?.content) {
          return res.json({ reply: data.choices[0].message.content, source: `openrouter-vision:${model}` });
        }
        lastError = data.error?.message || `HTTP ${response.status}`;
        logger.warn(`Vision model ${model} failed: ${lastError}`);
      } catch (err) {
        lastError = err.message;
        logger.warn(`Vision model ${model} error: ${err.message}`);
      }
    }
    
    return res.json({
      reply: `I received your image, but the AI vision model failed to process it. Error: ${lastError}. Try sending a smaller image or check your API key! 😊`,
      source: 'fallback',
    });
  }

  res.json({
    reply: "I can see you sent an image! 📸 To enable visual build checking, add OPENROUTER_API_KEY to .env (free at openrouter.ai). In the meantime, describe what you see and I'll help! 😊",
    source: 'fallback',
  });
});

// Progress tracking endpoint
app.post('/api/progress', (req, res) => {
  const { sessionId, kitId, completedStage, error, confidenceUpdate } = req.body;
  // In production this would persist to DB; here we acknowledge
  res.json({ success: true, message: 'Progress noted', sessionId, kitId });
});

const publicDir = path.join(__dirname, 'public');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(publicDir, 'index.html'));
  });
}

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, _next) => {
  logger.error(err.message);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  logger.info(`Funobotz Ultimate API running on port ${PORT}`);
});

module.exports = app;
