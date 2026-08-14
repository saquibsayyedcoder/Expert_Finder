import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { verifyConnectivity } from './db.js';
import employeesRouter from './routes/employees.js';
import skillsRouter from './routes/skills.js';
import pathRouter from './routes/path.js';
import projectsRouter from './routes/projects.js';

const app = express();
const PORT = process.env.PORT || 4000;

//Frontend URL
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' }));
app.use(express.json());

// Simple request log - handy while walking through the code
app.use((req, _res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

// GET /api/health - pings CognoDB so the client can show a real "database
// unreachable" state instead of guessing from a failed data request.
app.get('/api/health', async (_req, res) => {
  try {
    await verifyConnectivity();
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(503).json({ status: 'degraded', database: 'unreachable', message: err.message });
  }
});

app.use('/api/employees', employeesRouter);
app.use('/api/skills', skillsRouter);
app.use('/api/path', pathRouter);
app.use('/api/projects', projectsRouter);

app.use((req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
});

// Central error handler. Neo4j driver errors get translated into a friendly
// 503 so the UI can render a proper error state instead of a stack trace.
app.use((err, _req, res, _next) => {
  console.error('Request failed:', err.message);

  const isConnectivityError =
    err.code?.startsWith?.('ServiceUnavailable') ||
    err.code?.startsWith?.('Neo.ClientError.Security') ||
    /ECONNREFUSED|ENOTFOUND|Missing NEO4J_/.test(err.message || '');

  if (isConnectivityError) {
    return res.status(503).json({
      error: 'The graph database is unreachable right now. Check your CognoDB instance and credentials.',
    });
  }

  res.status(500).json({ error: 'Something went wrong processing that request.' });
});

app.listen(PORT, () => {
  console.log(`Expert Finder API listening on http://localhost:${PORT}`);
});
