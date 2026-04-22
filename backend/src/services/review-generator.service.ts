import {
  STUDENT_REVIEW_PROMPT,
  INTERVIEW_REVIEW_PROMPT,
  STARTUP_REVIEW_PROMPT,
  PRODUCTION_REVIEW_PROMPT,
  ENTERPRISE_REVIEW_PROMPT,
} from '../prompts/review-modes.prompt';
import { AppError } from '../middleware/error';
import axios from 'axios';
import { logger } from '../utils/logger';

const getGroqClient = () => {
  const apiKey = process.env.GROQ_API_KEY;
  const baseURL = process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1';
  if (!apiKey) {
    logger.warn('Groq disabled: missing API key');
    return null;
  }
  return axios.create({
    baseURL,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
  });
};

const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

export interface ReviewRequest {
  code: string;
  mode: 'STUDENT' | 'INTERVIEW' | 'STARTUP' | 'PRODUCTION' | 'ENTERPRISE';
  fileName?: string;
}

export const generateAIReview = async (data: ReviewRequest) => {
  const prompts = {
    STUDENT: STUDENT_REVIEW_PROMPT,
    INTERVIEW: INTERVIEW_REVIEW_PROMPT,
    STARTUP: STARTUP_REVIEW_PROMPT,
    PRODUCTION: PRODUCTION_REVIEW_PROMPT,
    ENTERPRISE: ENTERPRISE_REVIEW_PROMPT,
  };

  const systemInstruction = prompts[data.mode];

  try {
    const groq = getGroqClient();
    if (!groq) {
      throw new AppError('AI Review unavailable: Groq disabled', 503);
    }

    const response = await groq.post('/chat/completions', {
      model: GROQ_MODEL,
      temperature: 0.2,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: `File: ${data.fileName || 'source.ts'}\n\nCode:\n${data.code}` },
      ],
    });

    const text = response.data?.choices?.[0]?.message?.content;
    if (!text) {
      throw new AppError('AI Review failed: empty response', 500);
    }

    // Expect JSON content from prompt; tolerate non-JSON by falling back to a safe shape.
    try {
      return JSON.parse(text);
    } catch {
      return {
        summary: text,
        walkthrough: '',
        timeComplexity: '',
        spaceComplexity: '',
        verdict: 'NEEDS_REVIEW',
        scores: {
          overall: 0,
          quality: 0,
          readability: 0,
          security: 0,
          maintainability: 0,
          bugProbability: 0,
        },
        issues: [],
      };
    }
  } catch (error: any) {
    throw new AppError(`AI Review failed: ${error.message}`, 500);
  }
};
