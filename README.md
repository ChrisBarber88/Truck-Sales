import { Router } from 'express';
import OpenAI from 'openai';
import pool from '../lib/db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

router.get('/coach/:prospectId', async (req, res) => {
  if (!process.env.OPENAI_API_KEY) return res.status(400).json({ error: 'OPENAI_API_KEY not configured' });
  const { rows } = await pool.query('SELECT * FROM prospects WHERE id=$1 AND owner_id=$2', [req.params.prospectId, req.user.id]);
  if (!rows[0]) return res.status(404).json({ error: 'Prospect not found' });
  const prospect = rows[0];
  const checklist = await pool.query('SELECT pillar, section, item_text, checked, note, red_flag FROM prospect_checklist WHERE prospect_id=$1 ORDER BY pillar, section, id', [prospect.id]);

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const prompt = `You are my Personal Sales Expert, a senior commercial vehicle sales strategist. Advise Chris, not the customer. Use the FAINT system and the following prospect data. Provide JSON with keys: situationSummary, keyBlockers, recommendedNextSteps, salesStrategyGuidance, closePathway, dealTemperature, criticalInformationMissing.\n\nProspect:\n${JSON.stringify(prospect, null, 2)}\n\nChecklist:\n${JSON.stringify(checklist.rows, null, 2)}`;
  try {
    const response = await client.responses.create({
      model: 'gpt-5-mini',
      input: prompt,
      text: { format: { type: 'json_object' } }
    });
    const text = response.output_text;
    res.json(JSON.parse(text));
  } catch (e) {
    res.status(500).json({ error: 'AI coach failed', detail: String(e.message) });
  }
});

export default router;
