const express = require('express');
const cors = require('cors');
const tasksRouter = require('./tasks.routes');
const insightsRouter = require('./insights.routes');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/tasks', tasksRouter);
app.use('/api/insights', insightsRouter);

app.get('/api/health', (req, res) => res.json({ ok: true, now: new Date().toISOString() }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Task Manager API listening on port ${PORT}`));
