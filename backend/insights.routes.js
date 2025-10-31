const express = require('express');
const db = require('./db');
const router = express.Router();

/**
 * Simple rule-based insights:
 * - counts: total, open, by priority
 * - overdue count (due_date < now and not done)
 * - dueSoon: within next 3 days and not done
 * - estimated hours/day for next 7 days (simple heuristic)
 * - suggestedNext: top 3 tasks scored by priority * urgency
 */

function priorityScore(p) {
  if (p === 'high') return 3;
  if (p === 'medium') return 2;
  return 1;
}

router.get('/', async (req, res) => {
  try {
    const now = new Date();
    const nowIso = now.toISOString();
    
    // Get total and open tasks count
    const [totalRow, openRow] = await Promise.all([
      db.getAsync('SELECT COUNT(*) as c FROM tasks'),
      db.getAsync("SELECT COUNT(*) as c FROM tasks WHERE status != 'done'")
    ]);
    const total = totalRow.c;
    const open = openRow.c;

    // Get counts by priority
    const countsByPriority = await db.allAsync(`
      SELECT priority, COUNT(*) as c
      FROM tasks
      WHERE status != 'done'
      GROUP BY priority
    `);
    
    // Get overdue count
    const overdueRow = await db.getAsync(`
      SELECT COUNT(*) as c FROM tasks
      WHERE status != 'done' AND datetime(due_date) < datetime(?)
    `, [nowIso]);
    const overdueCount = overdueRow.c;
    
    // Get tasks due soon
    const in3Days = new Date(now.getTime() + 3*24*60*60*1000).toISOString();
    const dueSoonRow = await db.getAsync(`
      SELECT COUNT(*) as c FROM tasks
      WHERE status != 'done' AND datetime(due_date) BETWEEN datetime(?) AND datetime(?)
    `, [nowIso, in3Days]);
    const dueSoonCount = dueSoonRow.c;
    
    // Calculate estimated workload
    const in7Days = new Date(now.getTime() + 7*24*60*60*1000).toISOString();
    const estMinutesRow = await db.getAsync(`
      SELECT SUM(estimated_minutes) as sum_min FROM tasks
      WHERE status != 'done' AND datetime(due_date) BETWEEN datetime(?) AND datetime(?)
    `, [nowIso, in7Days]);
    const estMinutesSoon = estMinutesRow.sum_min || 0;
    const estHoursPerDay = Math.round((estMinutesSoon/60)/7 * 10) / 10; // one decimal
    
    // Get and score open tasks
    const tasks = await db.allAsync("SELECT * FROM tasks WHERE status != 'done'");
    const scored = tasks.map(t => {
      const due = new Date(t.due_date);
      const diffMs = due - now;
      const diffDays = diffMs / (24*60*60*1000);
      let urgency = 0.5;
      if (diffDays <= 1) urgency = 3;
      else if (diffDays <= 3) urgency = 2;
      else if (diffDays <= 7) urgency = 1;
      const score = priorityScore(t.priority) * urgency;
      return { ...t, score };
    }).sort((a,b) => b.score - a.score);

    const suggestedNext = scored.slice(0, 3).map(t => ({
      id: t.id,
      title: t.title,
      priority: t.priority,
      dueDate: t.due_date,
      score: t.score
    }));

    // Generate summary
    const highBacklog = countsByPriority.find(p => p.priority === 'high')?.c || 0;
    const percentHigh = open === 0 ? 0 : Math.round((highBacklog / open) * 100);
    let summary = `You have ${open} open tasks (${total} total). `;
    if (percentHigh >= 50) {
      summary += `${percentHigh}% of open tasks are High priority — focus on those first. `;
    } else if (highBacklog > 0) {
      summary += `${highBacklog} High priority task(s) pending. `;
    } else {
      summary += `No high-priority backlog. `;
    }
    if (overdueCount > 0) {
      summary += `${overdueCount} task(s) are overdue. `;
    }
    if (dueSoonCount > 0) {
      summary += `${dueSoonCount} task(s) due within 3 days. `;
    }
    summary += `Estimated workload for next 7 days: ~${estHoursPerDay} hours/day. `;
    if (suggestedNext.length) {
      summary += `Suggested next tasks: ${suggestedNext.map(t => t.title).join(' • ')}.`;
    }

    return res.json({
      totalTasks: total,
      openTasks: open,
      countsByPriority,
      overdueCount,
      dueSoonCount,
      estHoursPerDay,
      suggestedNext,
      summary
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to compute insights' });
  }
});

module.exports = router;
