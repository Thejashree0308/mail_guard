import express from 'express';

import { authMiddleware } from './auth.js';
import Analysis from '../models/Analysis.js';

const router = express.Router();

const SUSPICIOUS_KEYWORDS = [
  'urgent',
  'immediately',
  'verify your account',
  'password reset',
  'lottery',
  'bank account',
  'update billing',
  'limited time',
  'suspended',
  'unauthorized'
];

const URL_REGEX = /https?:\/\/[\w\-\.\?&=#/%]+/gi;

function computeRisk({ keywords, urls, domainWarnings, urgencyFlags }) {
  let score = 0;
  score += Math.min(keywords.length * 8, 30);
  score += Math.min(urls.length * 10, 30);
  if (domainWarnings.length) score += 25;
  if (urgencyFlags.length) score += 20;
  return Math.max(0, Math.min(score, 100));
}

function levelFromScore(score) {
  if (score < 25) return 'green';
  if (score < 50) return 'yellow';
  if (score < 75) return 'orange';
  return 'red';
}

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { subject, body, from, headers = {} } = req.body;
    const text = `${subject || ''} ${body || ''}`.toLowerCase();

    const suspiciousKeywords = SUSPICIOUS_KEYWORDS.filter((kw) =>
      text.includes(kw.toLowerCase())
    );

    const urls = (body?.match(URL_REGEX) || []).map((u) => u.trim());

    const fromDomain = (from || '').split('@')[1] || '';
    const domainWarnings = [];
    if (fromDomain.endsWith('.ru') || fromDomain.endsWith('.cn')) {
      domainWarnings.push(`Sender domain ${fromDomain} is from a high-risk TLD.`);
    }

    const urgencyFlags = [];
    ['urgent', 'immediately', 'asap', 'now', '24 hours'].forEach((kw) => {
      if (text.includes(kw)) urgencyFlags.push(`Urgency phrase detected: "${kw}"`);
    });

    const score = computeRisk({
      keywords: suspiciousKeywords,
      urls,
      domainWarnings,
      urgencyFlags
    });
    const threatLevel = levelFromScore(score);
    const isPhishing = threatLevel === 'orange' || threatLevel === 'red';

    const doc = await Analysis.create({
      userId: req.user.sub,
      subject,
      body,
      riskScore: score,
      threatLevel,
      isPhishing,
      suspiciousKeywords,
      urls,
      domainWarnings,
      urgencyFlags
    });

    return res.json({
      id: doc._id,
      riskScore: score,
      threatLevel,
      isPhishing,
      suspiciousKeywords,
      urls,
      domainWarnings,
      urgencyFlags
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Analysis failed' });
  }
});

router.get('/history', authMiddleware, async (req, res) => {
  try {
    const items = await Analysis.find({ userId: req.user.sub }).sort({ createdAt: -1 }).limit(100);
    return res.json(
      items.map((doc) => ({
        id: doc._id,
        riskScore: doc.riskScore,
        threatLevel: doc.threatLevel,
        isPhishing: doc.isPhishing,
        suspiciousKeywords: doc.suspiciousKeywords,
        urls: doc.urls,
        domainWarnings: doc.domainWarnings,
        urgencyFlags: doc.urgencyFlags,
        createdAt: doc.createdAt
      }))
    );
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to load history' });
  }
});

export default router;
