import { createContext, useContext, useReducer, useCallback } from "react";

const ChatContext = createContext(null);

const initialState = {
  kitId: null,
  kitInfo: null,
  sessionId: null,
  stage: "beginner",
  // PDF Section 4 — Learning Flow: track build stage (1-based, 1=Introduction)
  buildStage: 1,
  completedStages: [],
  errorsEncountered: [],
  confidenceLevel: "normal", // low | normal | high
  messages: [],
  isLoading: false,
  isTyping: false,
  error: null,
  notification: null,
  stageSuggestion: null,
  messageCount: 0,
};

function chatReducer(state, action) {
  switch (action.type) {
    case "SET_KIT":
      return { ...state, kitId: action.kitId, kitInfo: action.kitInfo };
    case "SET_SESSION":
      return { ...state, sessionId: action.sessionId, stage: action.stage || state.stage };
    case "ADD_MESSAGE":
      return { ...state, messages: [...state.messages, action.message], messageCount: state.messageCount + 1 };
    case "SET_TYPING":
      return { ...state, isTyping: action.value };
    case "SET_LOADING":
      return { ...state, isLoading: action.value };
    case "SET_STAGE":
      return { ...state, stage: action.value };
    case "SET_BUILD_STAGE":
      return { ...state, buildStage: action.value };
    case "COMPLETE_STAGE":
      return {
        ...state,
        completedStages: state.completedStages.includes(action.stage)
          ? state.completedStages
          : [...state.completedStages, action.stage],
        buildStage: Math.min(action.stage + 1, 12),
      };
    case "LOG_ERROR":
      return {
        ...state,
        errorsEncountered: [...state.errorsEncountered, action.error],
        confidenceLevel: state.errorsEncountered.length > 3 ? "low" : state.confidenceLevel,
      };
    case "UPDATE_CONFIDENCE":
      return { ...state, confidenceLevel: action.level };
    case "SET_NOTIFICATION":
      return { ...state, notification: action.notification };
    case "CLEAR_NOTIFICATION":
      return { ...state, notification: null };
    case "SET_STAGE_SUGGESTION":
      return { ...state, stageSuggestion: action.suggestion };
    case "CLEAR_STAGE_SUGGESTION":
      return { ...state, stageSuggestion: null };
    case "CLEAR_CHAT":
      return { ...state, messages: [], sessionId: null, messageCount: 0 };
    case "RESET":
      return { ...initialState };
    default:
      return state;
  }
}

export function ChatProvider({ children }) {
  const [state, dispatch] = useReducer(chatReducer, initialState);

  const setKit = useCallback((kitId, kitInfo) => {
    dispatch({ type: "SET_KIT", kitId, kitInfo });
  }, []);

  const setStage = useCallback((value) => {
    dispatch({ type: "SET_STAGE", value });
    dispatch({ type: "CLEAR_STAGE_SUGGESTION" });
  }, []);

  const setBuildStage = useCallback((stage) => {
    dispatch({ type: "SET_BUILD_STAGE", value: stage });
  }, []);

  const completeStage = useCallback((stage) => {
    dispatch({ type: "COMPLETE_STAGE", stage });
  }, []);

  const logError = useCallback((error) => {
    dispatch({ type: "LOG_ERROR", error });
  }, []);

  const updateConfidence = useCallback((level) => {
    dispatch({ type: "UPDATE_CONFIDENCE", level });
  }, []);

  const clearChat = useCallback(() => {
    dispatch({ type: "CLEAR_CHAT" });
  }, []);

  const addMessage = useCallback((message) => {
    dispatch({ type: "ADD_MESSAGE", message });
  }, []);

  const setTyping = useCallback((value) => {
    dispatch({ type: "SET_TYPING", value });
  }, []);

  const showNotification = useCallback((notification) => {
    dispatch({ type: "SET_NOTIFICATION", notification });
    setTimeout(() => dispatch({ type: "CLEAR_NOTIFICATION" }), 4000);
  }, []);

  const clearNotification = useCallback(() => {
    dispatch({ type: "CLEAR_NOTIFICATION" });
  }, []);

  const setStageSuggestion = useCallback((suggestion) => {
    dispatch({ type: "SET_STAGE_SUGGESTION", suggestion });
  }, []);

  const dismissStageSuggestion = useCallback(() => {
    dispatch({ type: "CLEAR_STAGE_SUGGESTION" });
  }, []);

  const sendMessage = useCallback(async (text, imageBase64, imageMimeType, imagePreview) => {
    if (!text?.trim() && !imageBase64) return;
    if (!state.kitId) return;

    const userMsg = {
      id: Date.now() + "-user",
      role: "user",
      text: text?.trim() || "",
      imagePreview: imagePreview || null,
      timestamp: new Date(),
    };

    dispatch({ type: "ADD_MESSAGE", message: userMsg });
    dispatch({ type: "SET_TYPING", value: true });

    // Detect error keywords to log (PDF: track errors encountered)
    const lowerText = (text || "").toLowerCase();
    const errorKeywords = ["not working", "not moving", "broken", "stuck", "help", "doesn't work", "won't spin", "no light", "won't move"];
    if (errorKeywords.some(k => lowerText.includes(k))) {
      dispatch({ type: "LOG_ERROR", error: text.trim().slice(0, 60) });
    }

    // Detect confidence signals
    if (lowerText.includes("i did it") || lowerText.includes("it works") || lowerText.includes("working")) {
      dispatch({ type: "UPDATE_CONFIDENCE", level: "high" });
    }

    try {
      let endpoint = "/api/chat";
      let body;

      const history = [...state.messages, userMsg].map((m) => ({
        role: m.role,
        content: m.text || "",
      }));

      // Build progress context for PDF-compliant system prompt
      const progressContext = {
        completedStages: state.completedStages,
        errors: state.errorsEncountered.slice(-5),
        confidenceLevel: state.confidenceLevel,
      };

      if (imageBase64) {
        endpoint = "/api/chat/vision";
        body = JSON.stringify({
          kitId: state.kitId,
          messages: history.slice(0, -1),
          userText: text?.trim() || "What do you see in my build?",
          imageBase64,
          imageMimeType,
          buildStage: state.buildStage,
          progress: progressContext,
        });
      } else {
        body = JSON.stringify({
          message: text.trim(),
          kitId: state.kitId,
          sessionId: state.sessionId,
          stage: state.stage,
          messages: history,
          buildStage: state.buildStage,
          progress: progressContext,
        });
      }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Server error");

      const reply = data.reply || data.response || "Got it!";
      const botMsg = {
        id: Date.now() + "-bot",
        role: "assistant",
        text: reply,
        source: data.source,
        intent: data.intent,
        timestamp: new Date(),
      };

      dispatch({ type: "ADD_MESSAGE", message: botMsg });

      if (data.sessionId) {
        dispatch({ type: "SET_SESSION", sessionId: data.sessionId, stage: state.stage });
      }

      if (data.stageSuggestion?.suggest) {
        dispatch({ type: "SET_STAGE_SUGGESTION", suggestion: data.stageSuggestion });
      }

      // Auto-advance build stage based on message count (PDF: track progress)
      const totalBotMessages = state.messages.filter(m => m.role === "assistant").length + 1;
      if (totalBotMessages > 0 && state.buildStage < 12) {
        const expectedStage = Math.min(Math.floor(totalBotMessages / 3) + 1, 12);
        if (expectedStage > state.buildStage) {
          dispatch({ type: "SET_BUILD_STAGE", value: expectedStage });
        }
      }

      return reply;
    } catch (err) {
      const errMsg = {
        id: Date.now() + "-err",
        role: "assistant",
        text: "Uh oh! ⚡ Something glitched. Make sure your backend is running with GEMINI_API_KEY or GROQ_API_KEY set!",
        timestamp: new Date(),
      };
      dispatch({ type: "ADD_MESSAGE", message: errMsg });
    } finally {
      dispatch({ type: "SET_TYPING", value: false });
    }
  }, [state.kitId, state.sessionId, state.stage, state.messages, state.buildStage, state.completedStages, state.errorsEncountered, state.confidenceLevel]);

  const value = {
    ...state,
    setKit,
    setStage,
    setBuildStage,
    completeStage,
    logError,
    updateConfidence,
    clearChat,
    addMessage,
    setTyping,
    sendMessage,
    showNotification,
    clearNotification,
    setStageSuggestion,
    dismissStageSuggestion,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be inside ChatProvider");
  return ctx;
}
