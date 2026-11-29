import express from 'express';
import { isValidEmail, generateRef } from './utils/helpers.js';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Week 11 Day 2 - Testing in CI practice API' });
});

// The scheduled workflow calls an endpoint like this one with curl.
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// No database in this exercise: the route validates the input and returns
// the user it would create. That keeps the tests free of external services.
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body ?? {};

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'email is not valid' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'password must be at least 8 characters' });
  }

  res.status(201).json({
    message: 'User registered',
    user: {
      id: generateRef('USR'),
      name: String(name).trim(),
      email: email.trim().toLowerCase(),
    },
  });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Bad JSON bodies end up here instead of Express's default HTML error page.
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
});

export default app;
