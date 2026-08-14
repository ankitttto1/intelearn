import mongoose, { Schema, Document as MongooseDocument } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';

function addIdPlugin(schema: Schema) {
  schema.add({ id: { type: String, default: () => uuidv4(), unique: true, index: true } });
  schema.set('toJSON', {
    virtuals: true,
    transform(_doc, ret) {
      ret.id = ret.id || ret._id?.toString();
      delete (ret as Record<string, unknown>)._id;
      delete (ret as Record<string, unknown>).__v;
      delete (ret as Record<string, unknown>).password;
      return ret;
    },
  });
}

export interface IUser extends MongooseDocument {
  id: string;
  email: string;
  password: string;
  full_name?: string;
  created_at: Date;
  updated_at: Date;
}

const userSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    full_name: String,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(userSchema);
export const User = mongoose.model<IUser>('User', userSchema);

export interface IProfile extends MongooseDocument {
  id: string;
  user_id: string;
  email?: string;
  full_name?: string;
  avatar_url?: string;
  education_level?: string;
  target_exam?: string;
  onboarding_completed?: boolean;
  created_at: Date;
  updated_at: Date;
}

const profileSchema = new Schema<IProfile>(
  {
    user_id: { type: String, required: true, unique: true, index: true },
    email: String,
    full_name: String,
    avatar_url: String,
    education_level: String,
    target_exam: String,
    onboarding_completed: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(profileSchema);
export const Profile = mongoose.model<IProfile>('Profile', profileSchema);

export interface ISubject extends MongooseDocument {
  id: string;
  user_id: string;
  name: string;
  description?: string;
  color?: string;
  created_at: Date;
  updated_at: Date;
}

const subjectSchema = new Schema<ISubject>(
  {
    user_id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: String,
    color: String,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(subjectSchema);
export const Subject = mongoose.model<ISubject>('Subject', subjectSchema);

export interface ITopic extends MongooseDocument {
  id: string;
  user_id: string;
  subject_id: string;
  name: string;
  description?: string;
  frequency_count?: number;
  relevance_count?: number;
  position_x?: number;
  position_y?: number;
  subtopics?: unknown;
  embedding?: string;
  embedding_model?: string;
  embedding_created_at?: Date;
  content_hash?: string;
  created_at: Date;
  updated_at: Date;
}

const topicSchema = new Schema<ITopic>(
  {
    user_id: { type: String, required: true, index: true },
    subject_id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: String,
    frequency_count: { type: Number, default: 0 },
    relevance_count: { type: Number, default: 0 },
    position_x: Number,
    position_y: Number,
    subtopics: Schema.Types.Mixed,
    embedding: String,
    embedding_model: String,
    embedding_created_at: Date,
    content_hash: String,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(topicSchema);
export const Topic = mongoose.model<ITopic>('Topic', topicSchema);

export interface IDocument extends MongooseDocument {
  id: string;
  subject_id: string;
  name: string;
  type: string;
  file_path: string;
  file_size?: number;
  analysis_status?: string;
  upload_status?: string;
  created_at: Date;
  updated_at: Date;
}

const documentSchema = new Schema<IDocument>(
  {
    subject_id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    type: { type: String, required: true },
    file_path: { type: String, required: true },
    file_size: Number,
    analysis_status: { type: String, default: 'pending' },
    upload_status: { type: String, default: 'completed' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(documentSchema);
export const DocumentModel = mongoose.model<IDocument>('Document', documentSchema);

export interface IChatSession extends MongooseDocument {
  id: string;
  user_id: string;
  topic_id?: string | null;
  title?: string;
  is_pinned?: boolean;
  last_message?: string;
  duration?: number;
  created_at: Date;
  updated_at: Date;
}

const chatSessionSchema = new Schema<IChatSession>(
  {
    user_id: { type: String, required: true, index: true },
    topic_id: { type: String, default: null, index: true },
    title: { type: String, default: 'New Conversation' },
    is_pinned: { type: Boolean, default: false, index: true },
    last_message: String,
    duration: Number,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(chatSessionSchema);
export const ChatSession = mongoose.model<IChatSession>('ChatSession', chatSessionSchema);

export interface IChatMessage extends MongooseDocument {
  id: string;
  chat_session_id: string;
  role: string;
  content: string;
  attachments?: unknown;
  voice_message?: unknown;
  videos?: unknown;
  created_at: Date;
}

const chatMessageSchema = new Schema<IChatMessage>(
  {
    chat_session_id: { type: String, required: true, index: true },
    role: { type: String, required: true },
    content: { type: String, required: true },
    attachments: Schema.Types.Mixed,
    voice_message: Schema.Types.Mixed,
    videos: Schema.Types.Mixed,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);
addIdPlugin(chatMessageSchema);
export const ChatMessage = mongoose.model<IChatMessage>('ChatMessage', chatMessageSchema);

export interface IPyqQuestion extends MongooseDocument {
  id: string;
  user_id: string;
  subject_id: string;
  document_id?: string;
  question_text: string;
  question_number?: string;
  question_type?: string;
  year?: number;
  has_options?: boolean;
  confidence_score?: number;
  extraction_method?: string;
  syllabus_topics?: unknown;
  embedding?: string;
  embedding_model?: string;
  embedding_created_at?: Date;
  content_hash?: string;
  created_at: Date;
  updated_at: Date;
}

const pyqQuestionSchema = new Schema<IPyqQuestion>(
  {
    user_id: { type: String, required: true, index: true },
    subject_id: { type: String, required: true, index: true },
    document_id: String,
    question_text: { type: String, required: true },
    question_number: String,
    question_type: String,
    year: Number,
    has_options: Boolean,
    confidence_score: Number,
    extraction_method: String,
    syllabus_topics: Schema.Types.Mixed,
    embedding: String,
    embedding_model: String,
    embedding_created_at: Date,
    content_hash: String,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(pyqQuestionSchema);
export const PyqQuestion = mongoose.model<IPyqQuestion>('PyqQuestion', pyqQuestionSchema);

export interface ITopicQuestionMatch extends MongooseDocument {
  id: string;
  subject_id: string;
  topic_id: string;
  question_id: string;
  similarity: number;
  matched: boolean;
  created_at: Date;
}

const topicQuestionMatchSchema = new Schema<ITopicQuestionMatch>(
  {
    subject_id: { type: String, required: true, index: true },
    topic_id: { type: String, required: true },
    question_id: { type: String, required: true },
    similarity: { type: Number, required: true },
    matched: { type: Boolean, default: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);
addIdPlugin(topicQuestionMatchSchema);
export const TopicQuestionMatch = mongoose.model<ITopicQuestionMatch>('TopicQuestionMatch', topicQuestionMatchSchema);

export interface IQuizAttempt extends MongooseDocument {
  id: string;
  user_id: string;
  topic_id: string;
  score: number;
  total_questions: number;
  time_taken?: number;
  created_at: Date;
  updated_at: Date;
}

const quizAttemptSchema = new Schema<IQuizAttempt>(
  {
    user_id: { type: String, required: true, index: true },
    topic_id: { type: String, required: true },
    score: { type: Number, required: true },
    total_questions: { type: Number, required: true },
    time_taken: Number,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(quizAttemptSchema);
export const QuizAttempt = mongoose.model<IQuizAttempt>('QuizAttempt', quizAttemptSchema);

export interface IDocumentChunk extends MongooseDocument {
  id: string;
  user_id: string;
  subject_id: string;
  document_id: string;
  chunk_index: number;
  content: string;
  token_count?: number;
  embedding?: string;
  created_at: Date;
  updated_at: Date;
}

const documentChunkSchema = new Schema<IDocumentChunk>(
  {
    user_id: { type: String, required: true, index: true },
    subject_id: { type: String, required: true, index: true },
    document_id: { type: String, required: true },
    chunk_index: { type: Number, required: true },
    content: { type: String, required: true },
    token_count: Number,
    embedding: String,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(documentChunkSchema);
export const DocumentChunk = mongoose.model<IDocumentChunk>('DocumentChunk', documentChunkSchema);

export interface ITopicAnalysisJob extends MongooseDocument {
  id: string;
  session_id: string;
  subject_id?: string;
  status: string;
  pyq_data_url: string;
  pyq_content?: string;
  topic_batch?: unknown;
  topic_ids?: string[];
  topic_names?: string[];
  batch_number?: number;
  total_batches?: number;
  total_jobs_in_session?: number;
  result?: unknown;
  error_log?: string;
  processing_time_ms?: number;
  started_at?: Date;
  completed_at?: Date;
  created_at: Date;
}

const topicAnalysisJobSchema = new Schema<ITopicAnalysisJob>(
  {
    session_id: { type: String, required: true, index: true },
    subject_id: { type: String, index: true },
    status: { type: String, default: 'pending' },
    pyq_data_url: { type: String, required: true },
    pyq_content: String,
    topic_batch: Schema.Types.Mixed,
    topic_ids: [String],
    topic_names: [String],
    batch_number: Number,
    total_batches: Number,
    total_jobs_in_session: Number,
    result: Schema.Types.Mixed,
    error_log: String,
    processing_time_ms: Number,
    started_at: Date,
    completed_at: Date,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: false } }
);
addIdPlugin(topicAnalysisJobSchema);
export const TopicAnalysisJob = mongoose.model<ITopicAnalysisJob>('TopicAnalysisJob', topicAnalysisJobSchema);

export interface IDocumentProcessingState extends MongooseDocument {
  id: string;
  user_id: string;
  subject_id: string;
  document_id: string;
  current_phase: string;
  phase_status: string;
  progress_percentage: number;
  retry_count: number;
  max_retries: number;
  error_message?: string;
  extracted_content?: unknown;
  processing_results?: unknown;
  metadata?: unknown;
  completed_at?: Date;
  failed_at?: Date;
  created_at: Date;
  updated_at: Date;
}

const documentProcessingStateSchema = new Schema<IDocumentProcessingState>(
  {
    user_id: { type: String, required: true },
    subject_id: { type: String, required: true, index: true },
    document_id: { type: String, required: true },
    current_phase: { type: String, default: 'upload' },
    phase_status: { type: String, default: 'pending' },
    progress_percentage: { type: Number, default: 0 },
    retry_count: { type: Number, default: 0 },
    max_retries: { type: Number, default: 3 },
    error_message: String,
    extracted_content: Schema.Types.Mixed,
    processing_results: Schema.Types.Mixed,
    metadata: Schema.Types.Mixed,
    completed_at: Date,
    failed_at: Date,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(documentProcessingStateSchema);
export const DocumentProcessingState = mongoose.model<IDocumentProcessingState>('DocumentProcessingState', documentProcessingStateSchema);

export interface ILearningGoal extends MongooseDocument {
  id: string;
  user_id: string;
  subject: string;
  target_exam: string;
  deadline?: Date;
  available_study_hours?: number;
  knowledge_level?: string;
  learning_style?: string;
  document_id?: string;
  created_at: Date;
  updated_at: Date;
}
const learningGoalSchema = new Schema<ILearningGoal>(
  {
    user_id: { type: String, required: true, index: true },
    subject: { type: String, required: true },
    target_exam: { type: String, required: true },
    deadline: Date,
    available_study_hours: Number,
    knowledge_level: String,
    learning_style: String,
    document_id: String,
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(learningGoalSchema);
export const LearningGoal = mongoose.model<ILearningGoal>('LearningGoal', learningGoalSchema);

export interface IStudyPlan extends MongooseDocument {
  id: string;
  user_id: string;
  learning_goal_id: string;
  total_days: number;
  start_date: Date;
  end_date: Date;
  status: string;
  created_at: Date;
  updated_at: Date;
}
const studyPlanSchema = new Schema<IStudyPlan>(
  {
    user_id: { type: String, required: true, index: true },
    learning_goal_id: { type: String, required: true, index: true },
    total_days: { type: Number, required: true },
    start_date: { type: Date, required: true },
    end_date: { type: Date, required: true },
    status: { type: String, default: 'active' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(studyPlanSchema);
export const StudyPlan = mongoose.model<IStudyPlan>('StudyPlan', studyPlanSchema);

export interface IStudySession extends MongooseDocument {
  id: string;
  user_id: string;
  study_plan_id: string;
  topic_id?: string;
  date: Date;
  duration_minutes: number;
  status: string;
  session_type: string;
  title: string;
  created_at: Date;
  updated_at: Date;
}
const studySessionSchema = new Schema<IStudySession>(
  {
    user_id: { type: String, required: true, index: true },
    study_plan_id: { type: String, required: true, index: true },
    topic_id: String,
    date: { type: Date, required: true },
    duration_minutes: { type: Number, required: true },
    status: { type: String, default: 'pending' }, // pending, completed, missed
    session_type: { type: String, default: 'learning' }, // learning, revision, practice
    title: { type: String, required: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(studySessionSchema);
export const StudySession = mongoose.model<IStudySession>('StudySession', studySessionSchema);

export interface IMockTest extends MongooseDocument {
  id: string;
  user_id: string;
  study_plan_id?: string;
  score: number;
  total_questions: number;
  taken_at: Date;
  created_at: Date;
  updated_at: Date;
}
const mockTestSchema = new Schema<IMockTest>(
  {
    user_id: { type: String, required: true, index: true },
    study_plan_id: String,
    score: { type: Number, required: true },
    total_questions: { type: Number, required: true },
    taken_at: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(mockTestSchema);
export const MockTest = mongoose.model<IMockTest>('MockTest', mockTestSchema);

export interface IAchievement extends MongooseDocument {
  id: string;
  user_id: string;
  type: string;
  name: string;
  description: string;
  unlocked_at: Date;
  created_at: Date;
  updated_at: Date;
}
const achievementSchema = new Schema<IAchievement>(
  {
    user_id: { type: String, required: true, index: true },
    type: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    unlocked_at: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(achievementSchema);
export const Achievement = mongoose.model<IAchievement>('Achievement', achievementSchema);

export interface IStreak extends MongooseDocument {
  id: string;
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_activity_date: Date;
  created_at: Date;
  updated_at: Date;
}
const streakSchema = new Schema<IStreak>(
  {
    user_id: { type: String, required: true, unique: true, index: true },
    current_streak: { type: Number, default: 0 },
    longest_streak: { type: Number, default: 0 },
    last_activity_date: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } }
);
addIdPlugin(streakSchema);
export const Streak = mongoose.model<IStreak>('Streak', streakSchema);

export const modelMap: Record<string, mongoose.Model<any>> = {
  profiles: Profile,
  subjects: Subject,
  topics: Topic,
  documents: DocumentModel,
  chat_sessions: ChatSession,
  conversations: ChatSession,
  chat_messages: ChatMessage,
  messages: ChatMessage,
  pyq_questions: PyqQuestion,
  topic_question_matches: TopicQuestionMatch,
  quiz_attempts: QuizAttempt,
  document_chunks: DocumentChunk,
  topic_analysis_jobs: TopicAnalysisJob,
  document_processing_state: DocumentProcessingState,
  learning_goals: LearningGoal,
  study_plans: StudyPlan,
  study_sessions: StudySession,
  mock_tests: MockTest,
  achievements: Achievement,
  streaks: Streak,
};
