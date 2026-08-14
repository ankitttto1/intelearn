import mongoose, { Schema } from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
function addIdPlugin(schema) {
    schema.add({ id: { type: String, default: () => uuidv4(), unique: true, index: true } });
    schema.set('toJSON', {
        virtuals: true,
        transform(_doc, ret) {
            ret.id = ret.id || ret._id?.toString();
            delete ret._id;
            delete ret.__v;
            delete ret.password;
            return ret;
        },
    });
}
const userSchema = new Schema({
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true },
    full_name: String,
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(userSchema);
export const User = mongoose.model('User', userSchema);
const profileSchema = new Schema({
    user_id: { type: String, required: true, unique: true, index: true },
    email: String,
    full_name: String,
    avatar_url: String,
    education_level: String,
    target_exam: String,
    onboarding_completed: { type: Boolean, default: false },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(profileSchema);
export const Profile = mongoose.model('Profile', profileSchema);
const subjectSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: String,
    color: String,
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(subjectSchema);
export const Subject = mongoose.model('Subject', subjectSchema);
const topicSchema = new Schema({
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
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(topicSchema);
export const Topic = mongoose.model('Topic', topicSchema);
const documentSchema = new Schema({
    subject_id: { type: String, required: true, index: true },
    name: { type: String, required: true },
    type: { type: String, required: true },
    file_path: { type: String, required: true },
    file_size: Number,
    analysis_status: { type: String, default: 'pending' },
    upload_status: { type: String, default: 'completed' },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(documentSchema);
export const DocumentModel = mongoose.model('Document', documentSchema);
const chatSessionSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    topic_id: { type: String, default: null, index: true },
    title: { type: String, default: 'New Conversation' },
    is_pinned: { type: Boolean, default: false, index: true },
    last_message: String,
    duration: Number,
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(chatSessionSchema);
export const ChatSession = mongoose.model('ChatSession', chatSessionSchema);
const chatMessageSchema = new Schema({
    chat_session_id: { type: String, required: true, index: true },
    role: { type: String, required: true },
    content: { type: String, required: true },
    attachments: Schema.Types.Mixed,
    voice_message: Schema.Types.Mixed,
    videos: Schema.Types.Mixed,
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });
addIdPlugin(chatMessageSchema);
export const ChatMessage = mongoose.model('ChatMessage', chatMessageSchema);
const pyqQuestionSchema = new Schema({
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
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(pyqQuestionSchema);
export const PyqQuestion = mongoose.model('PyqQuestion', pyqQuestionSchema);
const topicQuestionMatchSchema = new Schema({
    subject_id: { type: String, required: true, index: true },
    topic_id: { type: String, required: true },
    question_id: { type: String, required: true },
    similarity: { type: Number, required: true },
    matched: { type: Boolean, default: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });
addIdPlugin(topicQuestionMatchSchema);
export const TopicQuestionMatch = mongoose.model('TopicQuestionMatch', topicQuestionMatchSchema);
const quizAttemptSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    topic_id: { type: String, required: true },
    score: { type: Number, required: true },
    total_questions: { type: Number, required: true },
    time_taken: Number,
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(quizAttemptSchema);
export const QuizAttempt = mongoose.model('QuizAttempt', quizAttemptSchema);
const documentChunkSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    subject_id: { type: String, required: true, index: true },
    document_id: { type: String, required: true },
    chunk_index: { type: Number, required: true },
    content: { type: String, required: true },
    token_count: Number,
    embedding: String,
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(documentChunkSchema);
export const DocumentChunk = mongoose.model('DocumentChunk', documentChunkSchema);
const topicAnalysisJobSchema = new Schema({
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
}, { timestamps: { createdAt: 'created_at', updatedAt: false } });
addIdPlugin(topicAnalysisJobSchema);
export const TopicAnalysisJob = mongoose.model('TopicAnalysisJob', topicAnalysisJobSchema);
const documentProcessingStateSchema = new Schema({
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
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(documentProcessingStateSchema);
export const DocumentProcessingState = mongoose.model('DocumentProcessingState', documentProcessingStateSchema);
const learningGoalSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    subject: { type: String, required: true },
    target_exam: { type: String, required: true },
    deadline: Date,
    available_study_hours: Number,
    knowledge_level: String,
    learning_style: String,
    document_id: String,
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(learningGoalSchema);
export const LearningGoal = mongoose.model('LearningGoal', learningGoalSchema);
const studyPlanSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    learning_goal_id: { type: String, required: true, index: true },
    total_days: { type: Number, required: true },
    start_date: { type: Date, required: true },
    end_date: { type: Date, required: true },
    status: { type: String, default: 'active' },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(studyPlanSchema);
export const StudyPlan = mongoose.model('StudyPlan', studyPlanSchema);
const studySessionSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    study_plan_id: { type: String, required: true, index: true },
    topic_id: String,
    date: { type: Date, required: true },
    duration_minutes: { type: Number, required: true },
    status: { type: String, default: 'pending' }, // pending, completed, missed
    session_type: { type: String, default: 'learning' }, // learning, revision, practice
    title: { type: String, required: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(studySessionSchema);
export const StudySession = mongoose.model('StudySession', studySessionSchema);
const mockTestSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    study_plan_id: String,
    score: { type: Number, required: true },
    total_questions: { type: Number, required: true },
    taken_at: { type: Date, default: Date.now },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(mockTestSchema);
export const MockTest = mongoose.model('MockTest', mockTestSchema);
const achievementSchema = new Schema({
    user_id: { type: String, required: true, index: true },
    type: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    unlocked_at: { type: Date, default: Date.now },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(achievementSchema);
export const Achievement = mongoose.model('Achievement', achievementSchema);
const streakSchema = new Schema({
    user_id: { type: String, required: true, unique: true, index: true },
    current_streak: { type: Number, default: 0 },
    longest_streak: { type: Number, default: 0 },
    last_activity_date: { type: Date, default: Date.now },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });
addIdPlugin(streakSchema);
export const Streak = mongoose.model('Streak', streakSchema);
export const modelMap = {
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
