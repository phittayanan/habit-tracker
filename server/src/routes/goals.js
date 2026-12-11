import express from 'express';
import { requireRole, requireSession, sendError } from '../middleware/auth.js';
import { parseGoalCreate, parseGoalId } from '../services/goal-rules.js';
import { changeTarget, createGoal, listGoals, readGoal, removeReminder, setReminder } from '../services/goal.js';
export const goalRoutes = [
  ...['get', 'post'].map(method => ({ method, path: '/api/goals', roles: ['PARTICIPANT'] })),
  ...['get', 'patch'].map(method => ({ method, path: '/api/goals/:id', requestPath: '/api/goals/1', roles: ['PARTICIPANT'] })),
  // F-17 stored reminder (Issue #158).
  ...['put', 'delete'].map(method => ({ method, path: '/api/goals/:id/reminder', requestPath: '/api/goals/1/reminder', roles: ['PARTICIPANT'] })),
];
export function registerGoals(app, db) {
  app.get('/api/goals', requireSession(db), requireRole('PARTICIPANT'), async (req, res, next) => {
    try { res.json({ goals: await listGoals(db, req.user) }); } catch (error) { next(error); }
  });
  app.post('/api/goals', requireSession(db), requireRole('PARTICIPANT'), express.json(), async (req, res, next) => {
    try {
      const parsed = parseGoalCreate(req.body);
      if (!parsed.ok) return sendError(res, parsed.status, parsed.code, parsed.message);
      const result = await createGoal(db, req.user, parsed.data);
      if (!result.ok) return sendError(res, result.status, result.code, result.message);
      res.status(201).json({ goal: result.goal });
    } catch (error) { next(error); }
  });
  // F-14 goal change (Issue #153). Only dailyTarget is read; other body fields are ignored.
  // The goal is looked up before the body is parsed, so a bad body on a goal that is not the caller's
  // still gets 404 (section 4: order 3 before order 4). changeTarget checks the owner again under the lock.
  const ownGoal = async (req, res, next) => {
    try {
      const id = parseGoalId(req.params.id);
      const found = id !== null && await db.goal.findFirst({ where: { id, participantId: req.user.id }, select: { id: true } });
      if (!found) return sendError(res, 404, 'GOAL_NOT_FOUND', 'Goal not found.');
      req.goalId = id; next();
    } catch (error) { next(error); }
  };
  // F-16 goal detail (Issue #205). Any id that is not a plain positive whole number is 404, as PATCH (OP-16.4).
  app.get('/api/goals/:id', requireSession(db), requireRole('PARTICIPANT'), ownGoal, async (req, res, next) => {
    try {
      const goal = await readGoal(db, req.user, req.goalId);
      if (!goal) return sendError(res, 404, 'GOAL_NOT_FOUND', 'Goal not found.');
      res.json({ goal });
    } catch (error) { next(error); }
  });
  app.patch('/api/goals/:id', requireSession(db), requireRole('PARTICIPANT'), ownGoal, express.json(), async (req, res, next) => {
    try {
      const result = await changeTarget(db, req.user, req.goalId, req.body);
      if (!result.ok) return sendError(res, result.status, result.code, result.message);
      res.json({ goal: result.goal });
    } catch (error) { next(error); }
  });
  // F-17 stored reminder (Issue #158). Only time and weekdays are read; nothing is sent (BR-14).
  app.put('/api/goals/:id/reminder', requireSession(db), requireRole('PARTICIPANT'), ownGoal, express.json(), async (req, res, next) => {
    try {
      const result = await setReminder(db, req.user, req.goalId, req.body);
      if (!result.ok) return sendError(res, result.status, result.code, result.message);
      res.json({ reminder: result.reminder });
    } catch (error) { next(error); }
  });
  app.delete('/api/goals/:id/reminder', requireSession(db), requireRole('PARTICIPANT'), ownGoal, async (req, res, next) => {
    try { await removeReminder(db, req.user, req.goalId); res.status(204).end(); } catch (error) { next(error); }
  });
}
