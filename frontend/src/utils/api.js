/**
 * Vakilix++ — API Client
 * Axios-based HTTP client for backend communication.
 */

import axios from 'axios';

const BASE_URL = '/api';

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 60000, // 60s for AI processing
});

export const api = {
  /**
   * Health check
   */
  health: async () => {
    const { data } = await client.get('/health');
    return data;
  },

  /**
   * Upload and analyze a document
   */
  analyzeDocument: async (file, language = 'en') => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', language);

    const { data } = await client.post('/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000, // 2 min for large documents
    });
    return data;
  },

  /**
   * Run multi-agent negotiation on a clause
   */
  negotiate: async (clauseId, sessionId, language = 'en') => {
    const { data } = await client.post('/negotiate', {
      clause_id: clauseId,
      session_id: sessionId,
      language,
    });
    return data;
  },

  /**
   * Voice Q&A
   */
  voiceQA: async (audioBlob, sessionId, language = 'en') => {
    const formData = new FormData();
    formData.append('audio', audioBlob, 'recording.webm');
    formData.append('session_id', sessionId);
    formData.append('language', language);

    const { data } = await client.post('/voice-qa', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  /**
   * Text chat Q&A
   */
  chatQA: async (question, sessionId, language = 'en') => {
    const formData = new FormData();
    formData.append('question', question);
    formData.append('session_id', sessionId);
    formData.append('language', language);

    const { data } = await client.post('/chat', formData);
    return data;
  },

  /**
   * Compare contract against template
   */
  compare: async (file, templateType = 'rent_agreement', language = 'en') => {
    const formData = new FormData();
    formData.append('user_file', file);
    formData.append('template_type', templateType);
    formData.append('language', language);

    const { data } = await client.post('/compare', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 120000,
    });
    return data;
  },

  /**
   * Translate analysis to another language
   */
  translate: async (sessionId, targetLanguage) => {
    const { data } = await client.post('/translate', {
      session_id: sessionId,
      target_language: targetLanguage,
    });
    return data;
  },

  /**
   * Get session data
   */
  getSession: async (sessionId) => {
    const { data } = await client.get(`/session/${sessionId}`);
    return data;
  },

  analyzeMigration: async (payload) => {
    const { data } = await client.post("/analyze-migration", payload);
    return data;
  },

  scanContract: async (imageData, fileName = "contract.jpg") => {
    const { data } = await client.post("/scan-contract", {
      image_data: imageData,
      file_name: fileName,
    });
    return data;
  },

  negotiateStrategy: async (contractText, userConcerns, detectedLanguage = "English") => {
    const { data } = await client.post("/negotiate-strategy", {
      contract_text: contractText,
      user_concerns: userConcerns,
      detected_language: detectedLanguage,
    });
    return data;
  },

  recommend: async (payload) => {
    const { data } = await client.post("/recommend", payload);
    return data;
  },

  voiceRespond: async (text, language = "en") => {
    const { data } = await client.post("/voice-respond", {
      text,
      language: language || "en",
    });
    return data;
  },

  translateText: async (text, targetLanguage) => {
    const { data } = await client.post("/translate-text", {
      text,
      target_language: targetLanguage,
    });
    return data;
  },

  tts: async (text, voiceName = "Kore") => {
    const { data } = await client.post(
      "/tts",
      { text, voice_name: voiceName },
      { responseType: "blob" }
    );
    return data;
  },
};
