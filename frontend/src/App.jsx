import React, { useState, useEffect } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import InsightsPanel from './components/InsightsPanel';

function App() {
  const [tasks, setTasks] = useState([]);
  const [insights, setInsights] = useState(null);

  // Fetch tasks and insights on component mount
  useEffect(() => {
    fetchTasks();
    fetchInsights();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/tasks');
      const data = await response.json();
      setTasks(data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchInsights = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/insights');
      const data = await response.json();
      setInsights(data);
    } catch (error) {
      console.error('Error fetching insights:', error);
    }
  };

  const handleTaskCreated = () => {
    fetchTasks();
    fetchInsights();
  };

  const handleTaskUpdated = () => {
    fetchTasks();
    fetchInsights();
  };

  return (
    <div className="min-h-screen bg-gray-100 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Task Manager</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Task Creation Form */}
          <div className="lg:col-span-1">
            <TaskForm onTaskCreated={handleTaskCreated} />
          </div>

          {/* Task List */}
          <div className="lg:col-span-2">
            <TaskList 
              tasks={tasks} 
              onTaskUpdated={handleTaskUpdated} 
            />
          </div>
        </div>

        {/* Insights Panel */}
        <div className="mt-8">
          <InsightsPanel insights={insights} />
        </div>
      </div>
    </div>
  );
}

export default App;
