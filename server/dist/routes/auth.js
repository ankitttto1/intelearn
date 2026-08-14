import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User, Profile } from '../models/index.js';
import { generateToken } from '../middleware/auth.js';
const router = Router();
router.post('/signup', async (req, res) => {
    try {
        const { email, password, options } = req.body;
        const fullName = options?.data?.full_name;
        const existing = await User.findOne({ email: email.toLowerCase() });
        if (existing) {
            return res.status(400).json({ error: { message: 'User already registered' } });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            email: email.toLowerCase(),
            password: hashedPassword,
            full_name: fullName,
        });
        await Profile.create({
            user_id: user.id,
            email: user.email,
            full_name: fullName,
            onboarding_completed: false,
        });
        const token = generateToken(user.id);
        const session = {
            access_token: token,
            token_type: 'bearer',
            expires_in: 604800,
            user: {
                id: user.id,
                email: user.email,
                user_metadata: { full_name: fullName },
                app_metadata: {},
                aud: 'authenticated',
                created_at: user.created_at,
            },
        };
        res.json({ data: { user: session.user, session }, error: null });
    }
    catch (err) {
        res.status(400).json({ error: { message: err.message } });
    }
});
router.post('/signin', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return res.status(400).json({ error: { message: 'Invalid login credentials' } });
        }
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return res.status(400).json({ error: { message: 'Invalid login credentials' } });
        }
        const token = generateToken(user.id);
        const session = {
            access_token: token,
            token_type: 'bearer',
            expires_in: 604800,
            user: {
                id: user.id,
                email: user.email,
                user_metadata: { full_name: user.full_name },
                app_metadata: {},
                aud: 'authenticated',
                created_at: user.created_at,
            },
        };
        res.json({ data: { user: session.user, session }, error: null });
    }
    catch (err) {
        res.status(400).json({ error: { message: err.message } });
    }
});
router.post('/signout', (_req, res) => {
    res.json({ error: null });
});
router.get('/session', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return res.json({ data: { session: null }, error: null });
    }
    try {
        const jwt = await import('jsonwebtoken');
        const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
        const token = authHeader.slice(7);
        const payload = jwt.default.verify(token, JWT_SECRET);
        const user = await User.findOne({ id: payload.sub });
        if (!user) {
            return res.json({ data: { session: null }, error: null });
        }
        const session = {
            access_token: token,
            token_type: 'bearer',
            expires_in: 604800,
            user: {
                id: user.id,
                email: user.email,
                user_metadata: { full_name: user.full_name },
                app_metadata: {},
                aud: 'authenticated',
                created_at: user.created_at,
            },
        };
        res.json({ data: { session }, error: null });
    }
    catch {
        res.json({ data: { session: null }, error: null });
    }
});
router.get('/user', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return res.json({ data: { user: null }, error: { message: 'Not authenticated' } });
    }
    try {
        const jwt = await import('jsonwebtoken');
        const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
        const token = authHeader.slice(7);
        const payload = jwt.default.verify(token, JWT_SECRET);
        const user = await User.findOne({ id: payload.sub });
        if (!user) {
            return res.json({ data: { user: null }, error: { message: 'User not found' } });
        }
        res.json({
            data: {
                user: {
                    id: user.id,
                    email: user.email,
                    user_metadata: { full_name: user.full_name },
                },
            },
            error: null,
        });
    }
    catch {
        res.json({ data: { user: null }, error: { message: 'Invalid token' } });
    }
});
export default router;
