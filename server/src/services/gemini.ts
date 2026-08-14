import {
  ChatMessage,
  Subject,
  Topic,
  PyqQuestion,
  DocumentModel,
} from '../models/index.js';

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
const API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

export interface ChatRequest {
  message?: string;
  topicName?: string;
  topicId?: string;
  actionType?: string;
  language?: string;
  chatSessionId?: string;
  useKnowledgeBase?: boolean;
  test?: boolean;
}

export interface GeminiPart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiPart[];
}

function getApiKey(): string {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not configured on the server');
  return key;
}

export async function callGemini(
  systemInstruction: string,
  contents: GeminiContent[],
  jsonMode = false,
  retries = 3,
  maxOutputTokens = 512
): Promise<string> {
  const apiKey = getApiKey();
  const body: Record<string, unknown> = {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents,
    generationConfig: {
      maxOutputTokens,
      temperature: 0.7,
    },
  };

  if (jsonMode) {
    (body.generationConfig as Record<string, unknown>).responseMimeType = 'application/json';
  }

  // Model fallback chain if specified model is unavailable
  const modelsToTry = Array.from(new Set([
    GEMINI_MODEL,
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-2.0-flash',
  ]));

  let lastError = 'Gemini API error';

  for (const model of modelsToTry) {
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        const res = await fetch(
          `${API_BASE}/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
          }
        );

        const data = await res.json();

        if (data.error) {
          lastError = data.error.message || 'Gemini API error';
          const retryable = /high demand|rate limit|429|503|overloaded/i.test(lastError);
          const modelUnavailable = /not available|not found|deprecated|404/i.test(lastError);

          if (modelUnavailable) {
            console.warn(`⚠️ Model ${model} unavailable: ${lastError}. Trying next model...`);
            break; // Break inner retry loop to try next model
          }

          if (retryable && attempt < retries - 1) {
            await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
            continue;
          }
          throw new Error(lastError);
        }

        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) {
          throw new Error('No response generated from Gemini');
        }

        return text;
      } catch (err: any) {
        lastError = err.message || 'Gemini call failed';
        if (/not available|not found|deprecated/i.test(lastError)) {
          break; // Try next model
        }
        if (attempt === retries - 1 && model === modelsToTry[modelsToTry.length - 1]) {
          throw err;
        }
      }
    }
  }

  throw new Error(lastError);
}

async function getSessionHistory(chatSessionId: string, limit = 8): Promise<GeminiContent[]> {
  const messages = await ChatMessage.find({ chat_session_id: chatSessionId })
    .sort({ created_at: -1 })
    .limit(limit)
    .lean();

  return messages.reverse().map((m) => ({
    role: m.role === 'assistant' ? 'model' as const : 'user' as const,
    parts: [{ text: m.content }],
  }));
}

async function loadKnowledgeContext(userId: string, topicName?: string): Promise<string> {
  const subjects = await Subject.find({ user_id: userId }).limit(5).lean();
  if (!subjects.length) return '';

  const subjectIds = subjects.map((s) => s.id);
  const [topics, questions, documents] = await Promise.all([
    Topic.find({ user_id: userId, subject_id: { $in: subjectIds } })
      .sort({ frequency_count: -1 })
      .limit(15)
      .lean(),
    PyqQuestion.find({ user_id: userId, subject_id: { $in: subjectIds } })
      .sort({ year: -1 })
      .limit(8)
      .lean(),
    DocumentModel.find({ subject_id: { $in: subjectIds } }).limit(5).lean(),
  ]);

  let context = '\n📚 STUDENT KNOWLEDGE BASE:\n';
  context += `Subjects: ${subjects.map((s) => s.name).join(', ')}\n`;

  if (topics.length) {
    context += '\nKey Topics:\n';
    topics.slice(0, 10).forEach((t) => {
      context += `- ${t.name}${t.frequency_count ? ` (exam frequency: ${t.frequency_count})` : ''}\n`;
    });
  }

  if (questions.length) {
    context += '\nRecent Exam Questions:\n';
    questions.slice(0, 5).forEach((q) => {
      context += `- [${q.year || 'N/A'}] ${q.question_text.slice(0, 120)}...\n`;
    });
  }

  if (documents.length) {
    context += `\nUploaded Materials: ${documents.map((d) => d.name).join(', ')}\n`;
  }

  if (topicName) {
    const topicQuestions = questions.filter((q) =>
      q.question_text.toLowerCase().includes(topicName.toLowerCase()) ||
      q.syllabus_topics?.toString().toLowerCase().includes(topicName.toLowerCase())
    );
    if (topicQuestions.length) {
      context += `\nQuestions related to "${topicName}":\n`;
      topicQuestions.slice(0, 3).forEach((q) => {
        context += `- ${q.question_text.slice(0, 150)}\n`;
      });
    }
  }

  return context;
}

function buildSystemPrompt(
  actionType: string,
  topicName: string | undefined,
  language: string,
  knowledgeContext: string
): string {
  const langNote = language && language !== 'en'
    ? `Respond in ${language === 'hi' ? 'Hindi' : language}.`
    : 'Respond in clear, student-friendly English.';

  const base = `You are Intelearn, a concise AI study assistant for competitive exams (JEE, NEET, CBSE, etc.).
${langNote}

STRICT RULES:
- Keep answers SHORT. Never exceed 4 sentences or 4 bullet points.
- No introductions, no summaries, no "Great question!" filler.
- One concept per answer. If asked multiple things, answer the main one only.
- Use **bold** for key terms only. No headers unless explaining a topic.
- Only expand if the student says "explain more" or "in detail".
${knowledgeContext}`;

  switch (actionType) {
    case 'explain':
      return `${base}

Give a concise explanation of "${topicName}" in under 150 words:
- One-line definition
- 3-4 key points only
- One exam tip`;

    case 'pyq_analysis':
      return `${base}

Brief PYQ analysis for "${topicName}" in under 120 words:
- How often it appears
- Common question types
- Top 2 subtopics to focus on`;

    case 'quiz':
      return `${base}

Generate ONE multiple-choice quiz question about "${topicName}".
Return ONLY valid JSON (no markdown):
{"question":"...","options":["A","B","C","D"],"correct_answer":0,"explanation":"..."}
correct_answer is 0-indexed. Make it exam-level difficulty.`;

    case 'chat':
    default:
      if (topicName) {
        return `${base}

Tutoring on: "${topicName}". Reply in 2-3 sentences max.`;
      }
      return `${base}

Answer in 2-3 sentences max. Be direct.`;
  }
}

function buildUserMessage(req: ChatRequest): string {
  const { message, actionType, topicName } = req;

  if (message?.trim()) return message.trim();

  switch (actionType) {
    case 'explain':
      return `Briefly explain ${topicName}`;
    case 'pyq_analysis':
      return `Analyze PYQ patterns for ${topicName}`;
    case 'quiz':
      return `Generate a quiz question about ${topicName}`;
    case 'test':
      return 'Hello! Please confirm you are working.';
    default:
      return topicName
        ? `Help me understand ${topicName}`
        : 'Hello! I need help with my studies.';
  }
}

function parseQuizResponse(text: string) {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const parsed = JSON.parse(cleaned);

  if (!parsed.question || !Array.isArray(parsed.options) || parsed.correct_answer === undefined) {
    throw new Error('Invalid quiz format from Gemini');
  }

  return {
    question: parsed.question,
    options: parsed.options,
    correct_answer: parsed.correct_answer,
    explanation: parsed.explanation || 'Review the topic to understand this better.',
  };
}

export async function handleChatRequest(userId: string, req: ChatRequest) {
  const actionType = req.actionType || 'chat';
  const topicName = req.topicName;
  const language = req.language || 'en';

  let knowledgeContext = '';
  if (req.useKnowledgeBase !== false) {
    knowledgeContext = await loadKnowledgeContext(userId, topicName);
  }

  const systemPrompt = buildSystemPrompt(actionType, topicName, language, knowledgeContext);
  const userMessage = buildUserMessage(req);

  let contents: GeminiContent[] = [];
  if (req.chatSessionId) {
    contents = await getSessionHistory(req.chatSessionId);
  }
  contents.push({ role: 'user', parts: [{ text: userMessage }] });

  const isQuiz = actionType === 'quiz';
  const tokenLimit = isQuiz ? 512 : actionType === 'explain' ? 300 : actionType === 'pyq_analysis' ? 250 : 256;
  const responseText = await callGemini(systemPrompt, contents, isQuiz, 3, tokenLimit);

  if (isQuiz) {
    const quizData = parseQuizResponse(responseText);
    return { success: true, data: quizData };
  }

  return { success: true, data: { text: responseText } };
}

export async function handleTestRequest() {
  const text = await callGemini(
    'You are a test assistant. Reply briefly.',
    [{ role: 'user', parts: [{ text: 'Say "API working" in exactly those two words.' }] }]
  );
  return { success: true, data: { text } };
}

export interface DocumentAnalysisResult {
  topics: {
    name: string;
    description?: string;
    frequency_count?: number;
    relevance_count?: number;
    subtopics?: string[];
  }[];
  chapters?: string[];
  frequentlyAppearingConcepts?: string[];
  difficulty?: string;
  importantConcepts?: string[];
  estimatedHours?: number;
  prerequisites?: string[];
  studyPriorities?: string[];
}

export async function analyzeDocumentContent(options: {
  syllabusText?: string;
  syllabusFileAsBase64?: string;
  pyqText?: string;
  pyqFileAsBase64?: string;
  pyqFilesAsBase64?: { name: string; base64: string; type: string }[];
}): Promise<DocumentAnalysisResult> {
  const parts: GeminiPart[] = [];

  if (options.syllabusText && options.syllabusText.trim()) {
    parts.push({ text: `SYLLABUS CONTENT:\n${options.syllabusText.trim()}` });
  }

  if (options.syllabusFileAsBase64) {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: options.syllabusFileAsBase64,
      },
    });
  }

  if (options.pyqText && options.pyqText.trim()) {
    parts.push({ text: `PREVIOUS YEAR QUESTIONS CONTENT:\n${options.pyqText.trim()}` });
  }

  if (options.pyqFilesAsBase64 && options.pyqFilesAsBase64.length > 0) {
    for (const f of options.pyqFilesAsBase64) {
      if (f.base64) {
        parts.push({
          inlineData: {
            mimeType: 'application/pdf',
            data: f.base64,
          },
        });
      }
    }
  } else if (options.pyqFileAsBase64) {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: options.pyqFileAsBase64,
      },
    });
  }

  if (parts.length === 0) {
    parts.push({ text: 'General syllabus analysis for competitive exam study.' });
  }

  const systemInstruction = `You are Intelearn, an expert AI educator for competitive exams (NEET, JEE, CBSE, GATE, etc.).
Analyze the provided document(s) carefully.
You must return ONLY valid JSON matching this exact structure:
{
  "topics": [
    {
      "name": "Topic Name",
      "description": "Short 1-line description of key concepts",
      "frequency_count": 5,
      "relevance_count": 8,
      "subtopics": ["Subtopic 1", "Subtopic 2"]
    }
  ],
  "chapters": ["Chapter 1", "Chapter 2"],
  "frequentlyAppearingConcepts": ["Concept 1", "Concept 2"],
  "difficulty": "Medium",
  "importantConcepts": ["Concept A", "Concept B"],
  "estimatedHours": 35,
  "prerequisites": ["Basic Fundamentals"],
  "studyPriorities": ["Priority Area 1", "Priority Area 2"]
}
STRICT RULES:
- Ground all topics strictly in the provided document content.
- Extract at least 4-8 distinct key topics.
- Keep topic names concise and clear.`;

  const responseText = await callGemini(
    systemInstruction,
    [{ role: 'user', parts }],
    true,
    3,
    2500
  );

  const cleaned = responseText.replace(/```json\n?/gi, '').replace(/```\n?/gi, '').trim();
  const parsed = JSON.parse(cleaned);

  if (!parsed.topics || !Array.isArray(parsed.topics) || parsed.topics.length === 0) {
    throw new Error('Gemini failed to extract valid topics from the uploaded document');
  }

  return parsed;
}

export async function generateDocumentGroundedQuestions(
  subjectName: string,
  topicNames: string[],
  contextText?: string,
  count = 10
) {
  const topicsSummary = topicNames.length > 0 ? topicNames.join(', ') : subjectName;
  const systemInstruction = `You are Intelearn, an expert competitive exam question author.
Generate ${count} high-quality, exam-style multiple-choice questions for "${subjectName}".
Ground questions in these topics: ${topicsSummary}.
${contextText ? `Additional document context: ${contextText.slice(0, 1500)}` : ''}

You MUST return ONLY a valid JSON array of question objects (no markdown, no additional text):
[
  {
    "id": "q1",
    "topic": "Topic Name from list",
    "questionText": "Clear, precise multiple choice question text",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctOptionIndex": 0,
    "explanation": "Brief step-by-step explanation of why this answer is correct"
  }
]

STRICT REQUIREMENTS:
- Generate exactly ${count} questions.
- Each question MUST have exactly 4 non-empty options.
- correctOptionIndex MUST be an integer 0, 1, 2, or 3.
- Do NOT fabricate facts outside the subject domain.`;

  const responseText = await callGemini(
    systemInstruction,
    [{ role: 'user', parts: [{ text: `Generate ${count} mock test questions for ${subjectName}.` }] }],
    true,
    3,
    3000
  );

  const cleaned = responseText.replace(/```json\n?/gi, '').replace(/```\n?/gi, '').trim();
  const questions = JSON.parse(cleaned);

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error('Invalid questions output format from Gemini');
  }

  return questions.map((q: any, i: number) => ({
    id: q.id || `doc-q-${i + 1}`,
    topic: q.topic || topicNames[i % Math.max(1, topicNames.length)] || subjectName,
    questionText: q.questionText || q.question || `Question ${i + 1} for ${subjectName}`,
    options: Array.isArray(q.options) && q.options.length === 4 ? q.options : ['Option A', 'Option B', 'Option C', 'Option D'],
    correctOptionIndex: typeof q.correctOptionIndex === 'number' ? q.correctOptionIndex : (q.correct_answer || 0),
    explanation: q.explanation || 'Refer to topic study notes for detailed explanation.',
  }));
}
