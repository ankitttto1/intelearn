import { Router, Response } from 'express';
import {
  modelMap,
  Subject,
  Topic,
  DocumentModel,
  PyqQuestion,
  DocumentChunk,
} from '../models/index.js';
import { AuthRequest, authMiddleware } from '../middleware/auth.js';

const router = Router();

interface Filter {
  column: string;
  operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'is' | 'not';
  value: unknown;
}

interface QueryBody {
  table: string;
  operation: 'select' | 'insert' | 'update' | 'delete' | 'count';
  select?: string;
  filters?: Filter[];
  data?: Record<string, unknown> | Record<string, unknown>[];
  order?: { column: string; ascending?: boolean };
  limit?: number;
  range?: { from: number; to: number };
  single?: boolean;
  maybeSingle?: boolean;
  count?: 'exact' | 'planned' | 'estimated';
  head?: boolean;
}

function buildFilterQuery(filters: Filter[] = []) {
  const query: Record<string, unknown> = {};
  for (const f of filters) {
    switch (f.operator) {
      case 'eq':
        query[f.column] = f.value;
        break;
      case 'neq':
        query[f.column] = { $ne: f.value };
        break;
      case 'gt':
        query[f.column] = { $gt: f.value };
        break;
      case 'gte':
        query[f.column] = { $gte: f.value };
        break;
      case 'lt':
        query[f.column] = { $lt: f.value };
        break;
      case 'lte':
        query[f.column] = { $lte: f.value };
        break;
      case 'in':
        query[f.column] = { $in: f.value };
        break;
      case 'is':
        if (f.value === null) query[f.column] = null;
        break;
      case 'not':
        if (f.value === null) query[f.column] = { $ne: null };
        break;
    }
  }
  return query;
}

function toPlain(doc: any) {
  if (!doc) return doc;
  const obj = doc.toJSON ? doc.toJSON() : { ...doc };
  delete obj._id;
  delete obj.__v;
  delete obj.password;
  return obj;
}

async function populateJoins(table: string, rows: any[], select?: string) {
  if (!select || !rows.length) return rows;

  const result = rows.map((r) => toPlain(r));

  // chat_sessions with topics join
  if (table === 'chat_sessions' && select.includes('topics')) {
    for (const row of result) {
      if (row.topic_id) {
        const topic = await Topic.findOne({ id: row.topic_id }).lean();
        if (topic) {
          const subject = await Subject.findOne({ id: topic.subject_id }).lean();
          row.topics = {
            ...topic,
            id: topic.id,
            subjects: subject ? { id: subject.id, name: subject.name } : null,
          };
        }
      }
    }
  }

  // topics with subjects join
  if (table === 'topics' && select.includes('subjects')) {
    for (const row of result) {
      const subject = await Subject.findOne({ id: row.subject_id }).lean();
      row.subjects = subject ? { id: subject.id, name: subject.name } : null;
    }
  }

  // documents with subjects join
  if (table === 'documents' && select.includes('subjects')) {
    for (const row of result) {
      const subject = await Subject.findOne({ id: row.subject_id }).lean();
      row.subjects = subject ? { name: subject.name } : null;
    }
  }

  return result;
}

router.post('/query', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const body: QueryBody = req.body;
    const Model = modelMap[body.table];
    if (!Model) {
      return res.status(400).json({ error: { message: `Unknown table: ${body.table}`, code: 'PGRST116' } });
    }

    const filterQuery = buildFilterQuery(body.filters);

    if (body.operation === 'count' || body.head) {
      const count = await Model.countDocuments(filterQuery);
      return res.json({ data: null, count, error: null });
    }

    if (body.operation === 'select') {
      let query = Model.find(filterQuery);

      if (body.select && body.select !== '*') {
        const fields = body.select
          .replace(/topics!.*?\([^)]*\)/g, '')
          .replace(/subjects!.*?\([^)]*\)/g, '')
          .replace(/subjects\s*\([^)]*\)/g, '')
          .split(',')
          .map((f) => f.trim())
          .filter(Boolean);
        if (fields.length) query = query.select(fields.join(' '));
      }

      if (body.order) {
        const dir = body.order.ascending === false ? -1 : 1;
        query = query.sort({ [body.order.column]: dir });
      }

      if (body.range) {
        const skip = body.range.from;
        const limit = body.range.to - body.range.from + 1;
        query = query.skip(skip).limit(limit);
      } else if (body.limit) {
        query = query.limit(body.limit);
      }

      const docs = await query.lean();
      let rows = docs.map((d: any) => toPlain(d));

      rows = await populateJoins(body.table, rows, body.select);

      if (body.single || body.maybeSingle) {
        const row = rows[0] || null;
        if (body.single && !row) {
          return res.json({ data: null, error: { message: 'No rows found', code: 'PGRST116' } });
        }
        return res.json({ data: row, error: null });
      }

      return res.json({ data: rows, error: null });
    }

    if (body.operation === 'insert') {
      const items = Array.isArray(body.data) ? body.data : [body.data];
      const created = await Model.insertMany(items);
      const rows = created.map(toPlain);

      if (body.single) {
        return res.json({ data: rows[0], error: null });
      }
      return res.json({ data: rows, error: null });
    }

    if (body.operation === 'update') {
      if (body.single) {
        const updated = await Model.findOneAndUpdate(
          filterQuery,
          { $set: body.data },
          { new: true }
        );
        return res.json({ data: toPlain(updated), error: null });
      }
      await Model.updateMany(filterQuery, { $set: body.data });
      return res.json({ data: null, error: null });
    }

    if (body.operation === 'delete') {
      await Model.deleteMany(filterQuery);
      return res.json({ data: null, error: null });
    }

    return res.status(400).json({ error: { message: 'Unknown operation' } });
  } catch (err: any) {
    console.error('Query error:', err);
    return res.status(500).json({ error: { message: err.message } });
  }
});

router.post('/rpc/:fnName', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { fnName } = req.params;
    const params = req.body;

    if (fnName === 'get_user_knowledge_stats') {
      const userId = params.p_user_id || req.userId;
      const subjects = await Subject.find({ user_id: userId }).lean();
      const subjectIds = subjects.map((s) => s.id);

      const [topics, questions, documents, chunks] = await Promise.all([
        Topic.find({ user_id: userId }).lean(),
        PyqQuestion.find({ user_id: userId }).lean(),
        DocumentModel.find({ subject_id: { $in: subjectIds } }).lean(),
        DocumentChunk.find({ user_id: userId }).lean(),
      ]);

      const topicsWithEmbeddings = topics.filter((t) => t.embedding).length;
      const questionsWithEmbeddings = questions.filter((q) => q.embedding).length;

      const subjectsWithData = subjects.map((s) => ({
        subject_id: s.id,
        subject_name: s.name,
        topic_count: topics.filter((t) => t.subject_id === s.id).length,
        question_count: questions.filter((q) => q.subject_id === s.id).length,
      }));

      return res.json({
        data: [{
          total_subjects: subjects.length,
          total_topics: topics.length,
          total_questions: questions.length,
          total_documents: documents.length,
          topics_with_embeddings: topicsWithEmbeddings,
          questions_with_embeddings: questionsWithEmbeddings,
          subjects_with_data: subjectsWithData,
        }],
        error: null,
      });
    }

    return res.status(404).json({ error: { message: `Unknown RPC: ${fnName}` } });
  } catch (err: any) {
    return res.status(500).json({ error: { message: err.message } });
  }
});

export default router;
