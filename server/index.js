import express from 'express';
import cors from 'cors';
import { nanoid } from 'nanoid';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import db from './db/schema.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from client build
app.use(express.static(join(__dirname, '../client/dist')));

// Create a new demo day session
app.post('/api/sessions', (req, res) => {
  const { name } = req.body;
  const id = nanoid(8);
  
  db.prepare('INSERT INTO sessions (id, name) VALUES (?, ?)').run(id, name);
  res.json({ id, name });
});

// Get session details
app.get('/api/sessions/:id', (req, res) => {
  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  
  const presenters = db.prepare(`
    SELECT p.*, 
      (SELECT COUNT(*) FROM evaluations e WHERE e.presenter_id = p.id) as eval_count
    FROM presenters p 
    WHERE p.session_id = ? 
    ORDER BY p.presentation_order, p.created_at
  `).all(req.params.id);
  
  const participants = db.prepare('SELECT * FROM participants WHERE session_id = ?').all(req.params.id);
  
  res.json({ ...session, presenters, participants });
});

// Join session as participant
app.post('/api/sessions/:id/join', (req, res) => {
  const { name } = req.body;
  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  
  // Check if already joined
  const existing = db.prepare('SELECT * FROM participants WHERE session_id = ? AND name = ?')
    .get(req.params.id, name);
  if (existing) return res.json(existing);
  
  const id = nanoid(10);
  db.prepare('INSERT INTO participants (id, session_id, name) VALUES (?, ?, ?)')
    .run(id, req.params.id, name);
  
  res.json({ id, session_id: req.params.id, name });
});

// Add presenter to session
app.post('/api/sessions/:id/presenters', (req, res) => {
  const { name } = req.body;
  const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(req.params.id);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  
  const count = db.prepare('SELECT COUNT(*) as c FROM presenters WHERE session_id = ?')
    .get(req.params.id).c;
  
  const id = nanoid(10);
  db.prepare('INSERT INTO presenters (id, session_id, name, presentation_order) VALUES (?, ?, ?, ?)')
    .run(id, req.params.id, name, count + 1);
  
  res.json({ id, session_id: req.params.id, name, presentation_order: count + 1 });
});

// Set active presenter
app.post('/api/sessions/:id/presenters/:presenterId/activate', (req, res) => {
  db.prepare('UPDATE presenters SET is_active = 0 WHERE session_id = ?').run(req.params.id);
  db.prepare('UPDATE presenters SET is_active = 1 WHERE id = ?').run(req.params.presenterId);
  res.json({ success: true });
});

// Submit evaluation
app.post('/api/evaluations', (req, res) => {
  const { presenter_id, participant_id, confidence, clarity, positioning, storytelling, qa_handling, comment } = req.body;
  
  // Check if already evaluated
  const existing = db.prepare('SELECT * FROM evaluations WHERE presenter_id = ? AND participant_id = ?')
    .get(presenter_id, participant_id);
  
  const id = existing?.id || nanoid(10);
  
  if (existing) {
    db.prepare(`
      UPDATE evaluations SET confidence = ?, clarity = ?, positioning = ?, 
      storytelling = ?, qa_handling = ?, comment = ? WHERE id = ?
    `).run(confidence, clarity, positioning, storytelling, qa_handling, comment || null, id);
  } else {
    db.prepare(`
      INSERT INTO evaluations (id, presenter_id, participant_id, confidence, clarity, positioning, storytelling, qa_handling, comment)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, presenter_id, participant_id, confidence, clarity, positioning, storytelling, qa_handling, comment || null);
  }
  
  res.json({ id, success: true });
});

// Get feedback for a presenter (anonymous)
app.get('/api/presenters/:id/feedback', (req, res) => {
  const presenter = db.prepare('SELECT * FROM presenters WHERE id = ?').get(req.params.id);
  if (!presenter) return res.status(404).json({ error: 'Presenter not found' });
  
  const evaluations = db.prepare('SELECT confidence, clarity, positioning, storytelling, qa_handling, comment FROM evaluations WHERE presenter_id = ?')
    .all(req.params.id);
  
  if (evaluations.length === 0) {
    return res.json({ presenter, evaluations: [], averages: null });
  }
  
  const averages = {
    confidence: evaluations.reduce((a, e) => a + e.confidence, 0) / evaluations.length,
    clarity: evaluations.reduce((a, e) => a + e.clarity, 0) / evaluations.length,
    positioning: evaluations.reduce((a, e) => a + e.positioning, 0) / evaluations.length,
    storytelling: evaluations.reduce((a, e) => a + e.storytelling, 0) / evaluations.length,
    qa_handling: evaluations.reduce((a, e) => a + e.qa_handling, 0) / evaluations.length,
  };
  averages.overall = (averages.confidence + averages.clarity + averages.positioning + averages.storytelling + averages.qa_handling) / 5;
  
  const comments = evaluations.filter(e => e.comment).map(e => e.comment);
  
  res.json({ presenter, count: evaluations.length, averages, comments });
});

// Check if participant has evaluated a presenter
app.get('/api/evaluations/check', (req, res) => {
  const { presenter_id, participant_id } = req.query;
  const evaluation = db.prepare('SELECT * FROM evaluations WHERE presenter_id = ? AND participant_id = ?')
    .get(presenter_id, participant_id);
  res.json({ evaluated: !!evaluation, evaluation });
});

// SPA fallback - serve index.html for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(join(__dirname, '../client/dist/index.html'));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🎤 Pitch Perfect running on port ${PORT}`);
});
