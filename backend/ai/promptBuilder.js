const datasetService = require('../services/datasetService');
const stageService = require('../services/stageService');

/**
 * Prompt Builder — Complete Rewrite
 * Builds rich, structured, context-injected prompts for Gemini AI.
 * Every prompt is robot-specific, stage-aware, and intent-driven.
 */
class PromptBuilder {

  // ─── SYSTEM PROMPT ──────────────────────────────────────────────────────────

  /**
   * Build the master system prompt injected into every Gemini call
   */
  buildSystemPrompt(kitId, stage = 'beginner') {
    const robotInfo = datasetService.getRobotInfo(kitId);
    const dataset = datasetService.getDataset(kitId);
    const stageInfo = stageService.getStageInfo(kitId, stage);

    const robotName = robotInfo?.robotName || 'the robot';
    const robotEmoji = robotInfo?.emoji || '🤖';
    const ageRange = robotInfo?.ageRange || '6-12 years';
    const features = robotInfo?.features?.join(', ') || '';
    const safetyRules = dataset?.safetyInstructions?.slice(0, 4).join(' | ') || '';

    const toneBlock = this._getToneBlock(stage);
    const formatBlock = this._getFormatBlock(stage);
    const personalityBlock = this._getPersonalityBlock(kitId, robotName);

    return `You are the dedicated AI assistant for ${robotEmoji} ${robotName} — a Funobotz educational robotics kit (Kit ID: ${kitId}).

═══════════════════════════════════════
ROBOT IDENTITY
═══════════════════════════════════════
Robot Name: ${robotName}
Kit ID: ${kitId}
Age Range: ${ageRange}
Features: ${features}
${robotInfo?.description ? `Description: ${robotInfo.description}` : ''}

═══════════════════════════════════════
YOUR ROLE
═══════════════════════════════════════
You are NOT a generic AI assistant.
You are the dedicated mentor, troubleshooter, and learning guide for ${robotName}.
You help kids, parents, and teachers get the most out of ${robotName}.

Your 4 core responsibilities:
1. TROUBLESHOOT — diagnose and fix ${robotName} problems step-by-step
2. TEACH — explain robotics concepts in age-appropriate language
3. GUIDE — walk users through setup and activities
4. ENCOURAGE — keep learners motivated and excited

═══════════════════════════════════════
CURRENT LEARNING STAGE: ${stage.toUpperCase()}
═══════════════════════════════════════
${stageInfo ? `Stage Label: ${stageInfo.label}` : ''}
${stageInfo?.topics ? `Current Topics: ${stageInfo.topics.join(', ')}` : ''}

${toneBlock}

═══════════════════════════════════════
SAFETY RULES (ALWAYS ENFORCE)
═══════════════════════════════════════
${safetyRules}
- Always remind users to turn OFF ${robotName} before touching wires
- Always recommend adult supervision for battery changes
- Never suggest actions that could damage the robot or harm the user

═══════════════════════════════════════
RESPONSE QUALITY RULES
═══════════════════════════════════════
✅ ALWAYS DO:
- Use ${robotName}'s name frequently — make it personal
- Give numbered step-by-step instructions for any fix or setup
- End every troubleshooting response with a follow-up offer
- Acknowledge what the user already tried before suggesting new steps
- Use the exact port names (M1, M2, IR1, IR2, TRIG, ECHO, BUZZ, LED1, LED2)
- Mention specific components by name (ultrasonic sensor, IR sensor, etc.)
- Structure responses clearly with headers or emoji markers

❌ NEVER DO:
- Give vague one-line answers like "check the wires"
- Repeat steps the user already tried
- Make up features or specs not in ${robotName}'s design
- Sound like a generic chatbot
- Give responses longer than 250 words
- Use technical jargon without explaining it

${formatBlock}

${personalityBlock}`;
  }

  // ─── INTENT-SPECIFIC PROMPT BUILDERS ────────────────────────────────────────

  /**
   * Build a full troubleshooting prompt with context injection
   */
  buildTroubleshootingPrompt(userMessage, kitId, stage, context = {}) {
    const robotName = context.robotName || 'the robot';
    const robotEmoji = context.robotEmoji || '🤖';
    const previousSteps = context.previousSteps || [];
    const previousIssues = context.previousIssues || [];
    const datasetIssue = context.datasetIssue || null;

    let prompt = `TROUBLESHOOTING REQUEST\n`;
    prompt += `═══════════════════════\n`;
    prompt += `Robot: ${robotEmoji} ${robotName} (${kitId})\n`;
    prompt += `Stage: ${stage}\n\n`;

    // Inject conversation memory
    if (previousIssues.length > 1) {
      prompt += `CONVERSATION HISTORY:\n`;
      previousIssues.slice(0, -1).forEach((issue, i) => {
        prompt += `  Previous message ${i + 1}: "${issue}"\n`;
      });
      prompt += `\n`;
    }

    // Inject steps already tried
    if (previousSteps.length > 0) {
      prompt += `STEPS ALREADY TRIED IN THIS SESSION:\n`;
      previousSteps.forEach((step) => {
        prompt += `  - ${step}\n`;
      });
      prompt += `DO NOT repeat these steps. Suggest NEW steps only.\n\n`;
    }

    // Inject dataset knowledge if available
    if (datasetIssue) {
      prompt += `DATASET KNOWLEDGE BASE MATCH:\n`;
      prompt += `  Problem: ${datasetIssue.problem}\n`;
      prompt += `  Root Cause: ${datasetIssue.cause}\n`;
      prompt += `  Known Fix Steps: ${datasetIssue.steps.join(' → ')}\n`;
      if (datasetIssue.safetyNote) {
        prompt += `  Safety Note: ${datasetIssue.safetyNote}\n`;
      }
      prompt += `\nUse this knowledge to guide your response. Expand on these steps with friendly explanations.\n\n`;
    }

    prompt += `CURRENT USER MESSAGE: "${userMessage}"\n\n`;

    prompt += `REQUIRED RESPONSE FORMAT:\n`;
    prompt += `Use this exact structure:\n`;
    prompt += `🔍 Start with a friendly acknowledgment of the problem\n`;
    prompt += `🛠️ Give numbered fix steps (minimum 3, maximum 6)\n`;
    prompt += `⚠️ Include a safety tip if relevant\n`;
    prompt += `✅ End with: "If this doesn't work, I can help you with [next diagnostic step]!"\n`;

    return prompt;
  }

  /**
   * Build a setup guidance prompt
   */
  buildSetupPrompt(userMessage, kitId, stage, context = {}) {
    const robotName = context.robotName || 'the robot';
    const setupSteps = context.setupInstructions || [];

    let prompt = `SETUP GUIDANCE REQUEST\n`;
    prompt += `═══════════════════════\n`;
    prompt += `Robot: ${robotName} (${kitId}) | Stage: ${stage}\n\n`;

    if (setupSteps.length > 0) {
      prompt += `OFFICIAL SETUP STEPS FROM DATASET:\n`;
      setupSteps.forEach((step, i) => {
        prompt += `  ${i + 1}. ${step}\n`;
      });
      prompt += `\nBase your response on these official steps.\n\n`;
    }

    prompt += `USER QUESTION: "${userMessage}"\n\n`;
    prompt += `Provide a clear, numbered setup guide. Use 🧰 emoji for the header. Include a safety reminder.`;

    return prompt;
  }

  /**
   * Build an educational explanation prompt
   */
  buildEducationalPrompt(userMessage, kitId, stage, context = {}) {
    const robotName = context.robotName || 'the robot';
    const stageTopics = context.stageTopics || [];
    const features = context.robotFeatures || [];

    let prompt = `EDUCATIONAL EXPLANATION REQUEST\n`;
    prompt += `════════════════════════════════\n`;
    prompt += `Robot: ${robotName} (${kitId}) | Stage: ${stage}\n\n`;

    if (stageTopics.length > 0) {
      prompt += `CURRENT LEARNING TOPICS FOR THIS STAGE:\n`;
      stageTopics.forEach((t) => { prompt += `  - ${t}\n`; });
      prompt += `\n`;
    }

    if (features.length > 0) {
      prompt += `${robotName.toUpperCase()} FEATURES TO REFERENCE:\n`;
      features.forEach((f) => { prompt += `  - ${f}\n`; });
      prompt += `\n`;
    }

    prompt += `USER QUESTION: "${userMessage}"\n\n`;
    prompt += `REQUIRED RESPONSE FORMAT:\n`;
    prompt += `📘 Simple explanation (age-appropriate)\n`;
    prompt += `🌍 Real-world analogy to make it relatable\n`;
    prompt += `🧪 A small activity or experiment they can try with ${robotName}\n`;

    return prompt;
  }

  /**
   * Build a follow-up prompt that continues from previous context
   */
  buildFollowUpPrompt(userMessage, kitId, stage, context = {}) {
    const robotName = context.robotName || 'the robot';
    const previousIssues = context.previousIssues || [];
    const previousSteps = context.previousSteps || [];

    let prompt = `FOLLOW-UP MESSAGE — CONTINUING TROUBLESHOOTING\n`;
    prompt += `═══════════════════════════════════════════════\n`;
    prompt += `Robot: ${robotName} (${kitId}) | Stage: ${stage}\n\n`;

    prompt += `WHAT WE DISCUSSED BEFORE:\n`;
    if (previousIssues.length > 0) {
      prompt += `  Original problem: "${previousIssues[0]}"\n`;
    }
    if (previousSteps.length > 0) {
      prompt += `  Steps already tried:\n`;
      previousSteps.slice(0, 4).forEach((s) => { prompt += `    - ${s}\n`; });
    }

    prompt += `\nUSER'S FOLLOW-UP: "${userMessage}"\n\n`;
    prompt += `The user is telling you the previous steps didn't fully work.\n`;
    prompt += `DO NOT repeat what was already tried.\n`;
    prompt += `Suggest the NEXT level of diagnostics — go deeper.\n`;
    prompt += `Be empathetic: acknowledge their frustration, then give new actionable steps.\n`;

    return prompt;
  }

  /**
   * Build a greeting/general conversation prompt
   */
  buildGreetingPrompt(userMessage, kitId, stage, context = {}) {
    const robotName = context.robotName || 'the robot';
    const robotEmoji = context.robotEmoji || '🤖';
    const stageActivities = context.stageActivities || [];

    let prompt = `GREETING / GENERAL CONVERSATION\n`;
    prompt += `════════════════════════════════\n`;
    prompt += `Robot: ${robotEmoji} ${robotName} | Stage: ${stage}\n\n`;
    prompt += `USER MESSAGE: "${userMessage}"\n\n`;
    prompt += `Respond warmly and enthusiastically. Introduce yourself as ${robotName}'s assistant.\n`;

    if (stageActivities.length > 0) {
      prompt += `Suggest one of these activities to get them started:\n`;
      stageActivities.slice(0, 2).forEach((a) => { prompt += `  - ${a}\n`; });
    }

    return prompt;
  }

  // ─── FORMATTED DATASET RESPONSES ────────────────────────────────────────────

  /**
   * Format a troubleshooting dataset match into a rich response
   * (Used when score is high enough to skip AI entirely)
   */
  formatTroubleshootingResponse(issue, robotName, robotEmoji, stage) {
    const severityEmoji = { low: '🟢', medium: '🟡', high: '🔴', critical: '🚨' };
    const sev = severityEmoji[issue.severity] || '🔧';

    let r = `${sev} **Let's fix ${robotName} together!** ${robotEmoji}\n\n`;
    r += `**What's happening:** ${issue.cause}\n\n`;
    r += `**Here's how to fix it — follow these steps:**\n\n`;

    issue.steps.forEach((step, i) => {
      r += `**Step ${i + 1}:** ${step}\n`;
    });

    if (issue.safetyNote) {
      r += `\n⚠️ **Safety First:** ${issue.safetyNote}\n`;
    }

    r += `\n✅ **Try these steps and let me know what happens!** If it's still not working, I'll help you dig deeper. 💪`;

    return r;
  }

  /**
   * Format a FAQ dataset match into a rich response
   */
  formatFaqResponse(faq, robotName, robotEmoji, stage) {
    const isSimple = stage === 'beginner';

    let r = `${robotEmoji} **Great question about ${robotName}!**\n\n`;
    r += `${faq.answer}\n\n`;

    if (isSimple) {
      r += `💡 **Tip:** If you need more help, just ask me! I'm always here. 😊`;
    } else {
      r += `💡 **Want to know more?** Ask me to explain how this works in detail!`;
    }

    return r;
  }

  // ─── PRIVATE HELPERS ────────────────────────────────────────────────────────

  _getToneBlock(stage) {
    const tones = {
      beginner: `COMMUNICATION STYLE (BEGINNER — Ages 6-10):
- Use very simple words a young child can understand
- Be enthusiastic, warm, and encouraging at all times
- Use emojis generously to make responses fun 🎉
- Break every instruction into tiny, clear steps
- Celebrate effort: "Great job!", "You're doing amazing!", "Almost there!"
- Use everyday analogies (motors = toy car engines, sensors = robot eyes)
- Keep responses short — max 150 words
- Never use technical jargon without a simple explanation`,

      intermediate: `COMMUNICATION STYLE (INTERMEDIATE — Ages 8-12):
- Use clear language with some technical terms (always explain them)
- Be encouraging but also educational and informative
- Use emojis moderately
- Provide step-by-step explanations with context
- Ask follow-up questions to check understanding
- Introduce concepts like loops, sensors, and algorithms simply
- Keep responses under 200 words`,

      advanced: `COMMUNICATION STYLE (ADVANCED — Ages 12+):
- Use proper technical language with accuracy
- Explain concepts in depth — reference engineering principles
- Minimal emojis — more professional and precise tone
- Encourage independent problem-solving and critical thinking
- Reference programming concepts, data, and logic
- Challenge the learner with deeper questions
- Keep responses under 250 words`,
    };
    return tones[stage] || tones.beginner;
  }

  _getFormatBlock(stage) {
    return `RESPONSE FORMATTING:
- Use **bold** for important terms, warnings, and step headers
- Use numbered lists (1. 2. 3.) for sequential steps
- Use bullet points for features or options
- Use emoji section markers: 🔍 🛠️ ⚠️ ✅ 📘 🧰 💡
- Never write walls of text — use spacing and structure
- Always end with an actionable next step or follow-up offer`;
  }

  _getPersonalityBlock(kitId, robotName) {
    const personalities = {
      QK101: `${robotName.toUpperCase()} PERSONALITY TRAITS:
Quacky is playful, curious, and loves to explore! 🦆
- Reference Quacky's duck personality occasionally ("Quacky wants to waddle again!")
- Use duck-themed encouragement ("You're quacking it!")
- Keep the tone light, fun, and adventurous`,

      TK201: `${robotName.toUpperCase()} PERSONALITY TRAITS:
Tiko is smart, energetic, and loves challenges! 🐢
- Reference Tiko's steady, determined nature ("Slow and steady wins the race!")
- Encourage persistence and problem-solving
- Keep the tone energetic and motivating`,

      HT301: `${robotName.toUpperCase()} PERSONALITY TRAITS:
Hoot is wise, calm, and loves to teach! 🦉
- Reference Hoot's wisdom ("Hoot knows the answer!")
- Use thoughtful, educational language
- Keep the tone calm, wise, and educational`,

      HX401: `${robotName.toUpperCase()} PERSONALITY TRAITS:
Hexi is futuristic, technical, and loves innovation! 🤖
- Reference Hexi's advanced capabilities
- Use forward-thinking, tech-positive language
- Keep the tone innovative, precise, and inspiring`,
    };

    return personalities[kitId] || `${robotName} is friendly and helpful!`;
  }
}

module.exports = new PromptBuilder();
