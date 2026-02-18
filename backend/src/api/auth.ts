import { Router, Request, Response } from 'express';
import { getAuthUrl, exchangeCodeForToken } from '../services/procore-auth.js';
import crypto from 'crypto';
import { upsertUser, getUserById } from '../services/database.js';

const router = Router();

// simple state store for demo (in production use Redis or DB)
const stateStore = new Map<string, boolean>();

router.get('/login', (req: Request, res: Response) => {
  const state = crypto.randomBytes(16).toString('hex');
  stateStore.set(state, true);

  const redirectUri = process.env.PROCORE_REDIRECT_URI || 'http://localhost:3000/api/auth/callback';
  const url = getAuthUrl(state, redirectUri);
  res.redirect(url);
});

router.get('/callback', async (req: Request, res: Response) => {
  const { code, state } = req.query;
  if (typeof code !== 'string' || typeof state !== 'string' || !stateStore.has(state)) {
    return res.status(400).send('Invalid state or missing code');
  }
  stateStore.delete(state);

  const redirectUri = process.env.PROCORE_REDIRECT_URI || 'http://localhost:3000/api/auth/callback';
  try {
    const tokenData = await exchangeCodeForToken(code, redirectUri);
    // fetch Procore user info (using /vapid/user endpoint?) could just store token
    const expiresAt = new Date(Date.now() + tokenData.expires_in * 1000);
    // TODO: fetch actual procoreId
    const procoreId = 'unknown';

    const user = await upsertUser({
      procoreId,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      expiresAt: expiresAt.toISOString(),
    });

    // Set a simple cookie for session
    res.cookie('userId', user.id, { httpOnly: true, sameSite: 'lax' });
    res.redirect('/'); // send back to frontend root

  } catch (err) {
    console.error('OAuth callback error', err);
    res.status(500).send('Authentication failed');
  }
});

// simple endpoint to check current user
router.get('/me', async (req: Request, res: Response) => {
  const userId = req.cookies?.userId as string | undefined;
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const user = await getUserById(userId);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  res.json({ id: user.id, procoreId: user.procoreId });
});

export default router;
