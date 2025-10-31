# Technical Notes

## 1. Database Schema Design

### Current Schema
```sql
CREATE TABLE tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  priority TEXT NOT NULL CHECK (priority IN ('low','medium','high')),
  status TEXT NOT NULL CHECK (status IN ('open','in-progress','done')),
  due_date TEXT NOT NULL, 
  created_at TEXT NOT NULL,
  estimated_minutes INTEGER DEFAULT 60
);


CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_priority ON tasks(priority);
CREATE INDEX idx_tasks_due_date ON tasks(due_date);
```


## 2. Logic and Algorithm Implementations

```javascript
function calculateTaskPriority(task) {
  const priorityWeights = {
    high: 3,
    medium: 2,
    low: 1
  };
  
  const dueDate = new Date(task.due_date);
  const now = new Date();
  const daysUntilDue = (dueDate - now) / (1000 * 60 * 60 * 24);
  
  const urgencyMultiplier = 
    daysUntilDue <= 1 ? 3 : 
    daysUntilDue <= 3 ? 2 :   
    daysUntilDue <= 7 ? 1 :   
    0.5;                      
    
  return priorityWeights[task.priority] * urgencyMultiplier;
}
```

## 3. Suggested Improvements

### Schema Enhancements
1. **Task Categories**:
```sql
CREATE TABLE categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  color TEXT DEFAULT '#808080'
);

ALTER TABLE tasks ADD COLUMN category_id INTEGER REFERENCES categories(id);
```

2. **Task Dependencies**:
```sql
CREATE TABLE task_dependencies (
  dependent_task_id INTEGER REFERENCES tasks(id),
  prerequisite_task_id INTEGER REFERENCES tasks(id),
  PRIMARY KEY (dependent_task_id, prerequisite_task_id)
);
```

3. **Recurring Tasks**:
```sql
ALTER TABLE tasks ADD COLUMN 
  recurrence_pattern TEXT CHECK (
    recurrence_pattern IN (NULL, 'daily', 'weekly', 'monthly', 'custom')
  );
ALTER TABLE tasks ADD COLUMN recurrence_end_date TEXT;
```

### Logic Improvements
1. **Smart Deadline Suggestions**:
```javascript
function suggestDeadline(task) {
  const similarTasks = findSimilarTasks(task.title, task.description);
  const avgDuration = calculateAverageCompletion(similarTasks);
  return addWorkingDays(new Date(), avgDuration);
}
```

2. **Workload Balancing**:
```javascript
function balanceWorkload(tasks, maxHoursPerDay = 8) {
  return tasks
    .sort((a, b) => calculateTaskPriority(b) - calculateTaskPriority(a))
    .reduce((days, task) => {
      const leastLoadedDay = findDayWithLowestLoad(days);
      return assignTaskToDay(days, task, leastLoadedDay);
    }, initializeDays());
}
```