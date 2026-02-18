import { Router, Request, Response } from 'express';
import { TemplateSchema, RFIData } from '../types.js';
import { renderTemplateToPDF } from '../services/pdf-renderer.js';
import { templateSchemaToDynamicHtml } from '../services/template-to-html.js';

import { requireLogin } from '../services/auth-middleware.js';

const router = Router();
router.use(requireLogin);

// POST /api/pdf/preview - Get HTML preview for live editor
router.post('/preview', (req: Request, res: Response) => {
  try {
    const { template, rfiData } = req.body;

    if (!template || !rfiData) {
      return res.status(400).json({ error: 'Missing template or rfiData' });
    }

    const html = templateSchemaToDynamicHtml(template, rfiData);
    res.json({ html });
  } catch (err) {
    console.error('Preview error:', err);
    res.status(500).json({ error: (err as Error).message });
  }
});

// POST /api/pdf/generate - Generate single PDF
router.post('/generate', async (req: Request, res: Response) => {
  try {
    const { template, rfiData } = req.body;

    if (!template || !rfiData) {
      return res.status(400).json({ error: 'Missing template or rfiData' });
    }

    const pdfBuffer = await renderTemplateToPDF(template, rfiData);
    res.contentType('application/pdf');
    res.send(pdfBuffer);
  } catch (err) {
    console.error('PDF generation error:', err);
    res.status(500).json({ error: (err as Error).message });
  }
});

// POST /api/pdf/batch-generate - Queue multiple PDFs
router.post('/batch-generate', async (req: Request, res: Response) => {
  try {
    const { template, rfiDataList } = req.body;

    if (!template || !rfiDataList || !Array.isArray(rfiDataList)) {
      return res.status(400).json({ error: 'Missing template or invalid rfiDataList' });
    }

    // TODO: Implement job queue (Bull/Redis)
    const jobId = `job_${Date.now()}`;

    res.json({
      jobId,
      status: 'queued',
      count: rfiDataList.length,
      message: 'Batch generation queued. This is a placeholder.',
    });
  } catch (err) {
    console.error('Batch generation error:', err);
    res.status(500).json({ error: (err as Error).message });
  }
});

export default router;
