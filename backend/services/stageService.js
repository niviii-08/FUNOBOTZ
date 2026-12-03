const datasetService = require('./datasetService');

/**
 * Stage Tracking Engine
 * Manages learning levels and adapts AI tone accordingly
 */
class StageService {
  constructor() {
    this.stages = ['beginner', 'intermediate', 'advanced'];
  }

  /**
   * Validate a stage value
   */
  isValidStage(stage) {
    return this.stages.includes(stage);
  }

  /**
   * Get stage info for a kit
   */
  getStageInfo(kitId, stage) {
    const learningStages = datasetService.getSection(kitId, 'learningStages');
    if (!learningStages) return null;
    return learningStages[stage] || null;
  }

  /**
   * Get all stages for a kit
   */
  getAllStages(kitId) {
    return datasetService.getSection(kitId, 'learningStages') || {};
  }

  /**
   * Get tone instructions for AI based on stage
   */
  getToneInstructions(stage) {
    const tones = {
      beginner: `
        - Use very simple words that a 6-10 year old can understand
        - Be extra encouraging and enthusiastic
        - Use lots of emojis to make it fun
        - Break everything into tiny, easy steps
        - Celebrate small wins with phrases like "Great job!" or "You're doing amazing!"
        - Avoid any technical jargon — explain everything simply
        - Use analogies from everyday life (like comparing a motor to a toy car engine)
        - Keep responses short and easy to read
      `,
      intermediate: `
        - Use clear language suitable for 8-12 year olds
        - Introduce some technical terms but always explain them
        - Be encouraging but also educational
        - Provide step-by-step explanations with some detail
        - Use examples and analogies to explain concepts
        - Ask follow-up questions to check understanding
        - Moderate use of emojis
      `,
      advanced: `
        - Use proper technical language appropriate for 12+ year olds
        - Explain concepts in depth with technical accuracy
        - Reference programming concepts, algorithms, and engineering principles
        - Encourage independent problem-solving
        - Provide detailed explanations with technical context
        - Minimal emojis — more professional tone
        - Challenge the learner with deeper questions
      `,
    };

    return tones[stage] || tones.beginner;
  }

  /**
   * Suggest next stage based on message count and engagement
   */
  suggestStageProgression(currentStage, messageCount) {
    if (currentStage === 'beginner' && messageCount >= 20) {
      return {
        suggest: true,
        nextStage: 'intermediate',
        message: "You're doing great! Ready to level up to Intermediate? 🚀",
      };
    }
    if (currentStage === 'intermediate' && messageCount >= 40) {
      return {
        suggest: true,
        nextStage: 'advanced',
        message: "Wow, you've learned so much! Want to try Advanced level? 🌟",
      };
    }
    return { suggest: false };
  }
}

module.exports = new StageService();
