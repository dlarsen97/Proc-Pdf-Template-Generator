import { Router, Request, Response } from 'express';
import { TemplateSchema } from '../types.js';
import fs from 'fs/promises';
import {
  getTemplatesForUser,
  getTemplateById,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  TemplateRecord,
} from '../services/database.js';

import { requireLogin } from '../services/auth-middleware.js';

const router = Router();
router.use(requireLogin);

// Helper to get current user from cookie
function getCurrentUserId(req: Request): string | null {
  return req.cookies?.userId || null;
}

// Temporary keep local store for migration
const STORAGE_FILE = './templates.json';

// Load templates from disk on startup (will be ignored once DB used)
async function loadTemplates() {
  try {
    const data = await fs.readFile(STORAGE_FILE, 'utf-8');
    const loaded = JSON.parse(data);
    for (const template of loaded) {
      // not used
    }
    console.log(`✓ Loaded ${loaded.length} templates (disk)`);
  } catch (err) {
    console.log('No existing templates found, starting fresh');
  }
}

// Initialize
loadTemplates();

// GET /api/templates - List all templates for logged-in user
router.get('/', async (req: Request, res: Response) => {
  const userId = getCurrentUserId(req);
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const list = await getTemplatesForUser(userId);
  res.json(list.map(({id, name, description, type, createdAt, updatedAt}) => ({id,name,description,type,createdAt,updatedAt})));
});

// GET /api/templates/:id - Get specific template
router.get('/:id', async (req: Request, res: Response) => {
  const userId = getCurrentUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });
  const template = await getTemplateById(req.params.id);
  if (!template || template.userId !== userId) {
    return res.status(404).json({ error: 'Template not found' });
  }
  res.json(template);
});

// POST /api/templates - Create or update template
router.post('/', async (req: Request, res: Response) => {
  const userId = getCurrentUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const { id, name, description, type, schema } = req.body;
  if (!name || !type || !schema) {
    return res.status(400).json({ error: 'Missing required fields: name, type, schema' });
  }

  let template: TemplateRecord | undefined;
  if (id) {
    await updateTemplate(id, { name, description, type, schema });
    template = (await getTemplateById(id)) || undefined;
  } else {
    template = await createTemplate({ name, description, type, schema, userId });
  }
  res.status(201).json(template);
});

// DELETE /api/templates/:id - Delete template
router.delete('/:id', async (req: Request, res: Response) => {
  const userId = getCurrentUserId(req);
  if (!userId) return res.status(401).json({ error: 'Unauthorized' });

  const template = await getTemplateById(req.params.id);
  if (!template || template.userId !== userId) {
    return res.status(404).json({ error: 'Template not found' });
  }
  await deleteTemplate(req.params.id);
  res.json({ success: true, message: 'Template deleted' });
});

export default router;
