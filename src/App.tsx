import { useState, useEffect } from 'react';
import { Task, Priority, FilterType, generateId, loadTasks, saveTasks, sortTasksByPriority, filterTasks } from './types.js';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');

  // Load tasks from localStorage on mount
  useEffect(() => {
    const loadedTasks = loadTasks();
    if (loadedTasks.length > 0) {
      setTasks(sortTasksByPriority(loadedTasks));
    }
  }, []);

  // Save tasks to localStorage whenever they change
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const handleAddTask = () => {
    if (!title.trim()) return;
    
    const newTask: Task = {
      id: generateId(),
      title: title.trim(),
      completed: false,
      priority,
      createdAt: new Date().toISOString()
    };

    setTasks(prev => [...prev, newTask]);
    setTitle('');
  };

  const handleToggleComplete = (id: string) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const filteredAndSortedTasks = filterTasks(tasks, filter);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-640 mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900">タスク管理アプリ</h1>
        </div>
      </header>
      
      <main className="max-w-640 mx-auto px-4 py-8">
        {/* Filter Bar */}
        <div className="mb-6 flex gap-2 justify-center">
          {(['all', 'active', 'completed'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                filter === f 
                  ? 'bg-blue-500 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {f === 'all' && '全件'}
              {f === 'active' && '未完了'}
              {f === 'completed' && '完了済み'}
            </button>
          ))}
        </div>

        {/* Add Task Form */}
        <form onSubmit={(e) => { e.preventDefault(); handleAddTask(); }} className="mb-8">
          <div className="space-y-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="タスクを入力..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            <div className="flex gap-2">
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="high">高優先度</option>
                <option value="medium">中優先度</option>
                <option value="low">低優先度</option>
              </select>

              <button
                type="submit"
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 rounded-lg transition-colors"
              >
                追加
              </button>
            </div>
          </div>
        </form>

        {/* Task List */}
        <div className="space-y-3">
          {filteredAndSortedTasks.length === 0 ? (
            <p className="text-center text-gray-500 py-8">タスクがありません</p>
          ) : (
            filteredAndSortedTasks.map((task) => (
              <div
                key={task.id}
                className={`bg-white rounded-lg shadow-sm border p-4 transition-all duration-300 ${
                  task.completed ? 'border-gray-200' : 'border-blue-100'
                }`}
              >
                <div 
                  onClick={() => handleToggleComplete(task.id)}
                  className="flex items-start gap-3 cursor-pointer group"
                >
                  {/* Checkbox */}
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => handleToggleComplete(task.id)}
                    className="mt-1 w-5 h-5 rounded border-gray-300 text-blue-500 focus:ring-blue-500 cursor-pointer"
                  />

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <h3 
                      className={`text-base font-medium transition-all duration-200 ${
                        task.completed ? 'line-through text-gray-400' : 'text-gray-900'
                      }`}
                    >
                      {task.title}
                    </h3>

                    {/* Priority Badge */}
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      task.priority === 'high' ? 'bg-red-100 text-red-700' :
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {task.priority === 'high' && '高優先度'}
                      {task.priority === 'medium' && '中優先度'}
                      {task.priority === 'low' && '低優先度'}
                    </span>

                    {/* Delete Button */}
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteTask(task.id); }}
                      className="mt-2 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="削除"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Timestamp */}
                <p className="text-xs text-gray-400 mt-2">
                  作成：{new Date(task.createdAt).toLocaleDateString()} {new Date(task.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
