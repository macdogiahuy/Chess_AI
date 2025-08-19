import React, { useEffect, useState } from 'react';

type Priority = 'low' | 'medium' | 'high';

interface Task {
  id: number;
  text: string;
  completed: boolean;
  priority: Priority;
  dueDate: string | null;
  createdAt: number;
}

interface TodoListProps {
  title: string;
  saveToLocalStorage?: boolean;
}

const TodoList: React.FC<TodoListProps> = ({
  title,
  saveToLocalStorage = true,
}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState<string>('');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium');
  const [newTaskDueDate, setNewTaskDueDate] = useState<string>('');
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editText, setEditText] = useState<string>('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  const [sortBy, setSortBy] = useState<'createdAt' | 'priority' | 'dueDate'>(
    'createdAt',
  );

  // Load tasks from localStorage on component mount
  useEffect(() => {
    if (saveToLocalStorage) {
      const savedTasks = localStorage.getItem('todoTasks');
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      } else {
        // Default tasks if none exist
        setTasks([
          {
            id: 1,
            text: 'Learn React',
            completed: true,
            priority: 'high',
            dueDate: null,
            createdAt: Date.now() - 86400000,
          },
          {
            id: 2,
            text: 'Learn TypeScript',
            completed: false,
            priority: 'medium',
            dueDate: null,
            createdAt: Date.now() - 43200000,
          },
          {
            id: 3,
            text: 'Learn Tailwind CSS',
            completed: false,
            priority: 'low',
            dueDate: null,
            createdAt: Date.now(),
          },
        ]);
      }
    }
  }, [saveToLocalStorage]);

  // Save tasks to localStorage whenever tasks change
  useEffect(() => {
    if (saveToLocalStorage) {
      localStorage.setItem('todoTasks', JSON.stringify(tasks));
    }
  }, [tasks, saveToLocalStorage]);

  const addTask = () => {
    if (!newTask.trim()) return;

    const task: Task = {
      id: Date.now(),
      text: newTask,
      completed: false,
      priority: newTaskPriority,
      dueDate: newTaskDueDate || null,
      createdAt: Date.now(),
    };

    setTasks([...tasks, task]);
    setNewTask('');
    setNewTaskPriority('medium');
    setNewTaskDueDate('');
  };

  const toggleComplete = (id: number) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task,
      ),
    );
  };

  const deleteTask = (id: number) => {
    setTasks(tasks.filter((task) => task.id !== id));
  };

  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setEditText(task.text);
  };

  const saveEdit = () => {
    if (!editText.trim()) return;

    setTasks(
      tasks.map((task) =>
        task.id === editingTaskId ? { ...task, text: editText } : task,
      ),
    );
    setEditingTaskId(null);
    setEditText('');
  };

  const cancelEdit = () => {
    setEditingTaskId(null);
    setEditText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      addTask();
    }
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      saveEdit();
    } else if (e.key === 'Escape') {
      cancelEdit();
    }
  };

  // These functions are now used in the dropdown menu
  const updateTaskPriority = (id: number, priority: Priority) => {
    setTasks(
      tasks.map((task) => (task.id === id ? { ...task, priority } : task)),
    );
  };

  const updateTaskDueDate = (id: number, dueDate: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, dueDate: dueDate || null } : task,
      ),
    );
  };

  const clearCompletedTasks = () => {
    setTasks(tasks.filter((task) => !task.completed));
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getFilteredTasks = () => {
    let filtered = tasks;

    if (filter === 'active') {
      filtered = filtered.filter((task) => !task.completed);
    } else if (filter === 'completed') {
      filtered = filtered.filter((task) => task.completed);
    }

    // Sort tasks
    return filtered.sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      } else if (sortBy === 'dueDate') {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else {
        return b.createdAt - a.createdAt; // Default sort by creation date (newest first)
      }
    });
  };

  const getFormattedDate = (dateString: string | null) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year:
        date.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
    });
  };

  const filteredTasks = getFilteredTasks();

  return (
    <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 my-4">
      <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
        {title}
      </h2>

      {/* Add task form */}
      <div className="space-y-3 mb-6">
        <div className="flex">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyDown={handleKeyDown}
            className="flex-grow px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l 
                      focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            placeholder="Add a new task..."
          />
          <button
            onClick={addTask}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-r transition duration-300"
          >
            Add
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-600 dark:text-gray-300">
              Priority:
            </label>
            <select
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
              className="text-sm rounded border border-gray-300 dark:border-gray-600 px-2 py-1 
                        focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-600 dark:text-gray-300">
              Due Date:
            </label>
            <input
              type="date"
              value={newTaskDueDate}
              onChange={(e) => setNewTaskDueDate(e.target.value)}
              className="text-sm rounded border border-gray-300 dark:border-gray-600 px-2 py-1 
                        focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Filters and sort options */}
      <div className="flex flex-wrap justify-between items-center mb-4 text-sm">
        <div className="flex space-x-2 mb-2 sm:mb-0">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-md ${
              filter === 'all'
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-3 py-1 rounded-md ${
              filter === 'active'
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-3 py-1 rounded-md ${
              filter === 'completed'
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
            }`}
          >
            Completed
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-gray-600 dark:text-gray-300">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="rounded border border-gray-300 dark:border-gray-600 px-2 py-1 
                      focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="createdAt">Date Added</option>
            <option value="priority">Priority</option>
            <option value="dueDate">Due Date</option>
          </select>
        </div>
      </div>

      {/* Task list */}
      {filteredTasks.length > 0 ? (
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {filteredTasks.map((task) => (
            <li key={task.id} className="py-3">
              {editingTaskId === task.id ? (
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onKeyDown={handleEditKeyDown}
                    className="flex-grow px-3 py-2 border border-gray-300 dark:border-gray-600 rounded 
                              focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    autoFocus
                  />
                  <button
                    onClick={saveEdit}
                    className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded transition duration-300"
                  >
                    Save
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500 
                              text-gray-800 dark:text-gray-200 px-3 py-1 rounded transition duration-300"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleComplete(task.id)}
                      className="h-5 w-5 mt-0.5 text-blue-600 focus:ring-blue-500 border-gray-300 rounded 
                                dark:border-gray-600 dark:bg-gray-700"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`${
                            task.completed
                              ? 'line-through text-gray-400 dark:text-gray-500'
                              : 'text-gray-700 dark:text-gray-200'
                          }`}
                        >
                          {task.text}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded border ${getPriorityColor(
                            task.priority,
                          )}`}
                        >
                          {task.priority}
                        </span>
                        {task.dueDate && (
                          <span
                            className={`text-xs px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900 
                                          ${
                                            new Date(task.dueDate) <
                                              new Date() && !task.completed
                                              ? 'text-red-700 dark:text-red-300'
                                              : 'text-blue-700 dark:text-blue-300'
                                          }`}
                          >
                            {getFormattedDate(task.dueDate)}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Created: {new Date(task.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1 ml-7 sm:ml-0">
                    <button
                      onClick={() => startEditing(task)}
                      className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 
                                transition duration-300 p-1"
                      title="Edit"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 
                                transition duration-300 p-1"
                      title="Delete"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                    <div className="relative">
                      <button
                        onClick={() => {
                          const element = document.getElementById(
                            `priority-dropdown-${task.id}`,
                          );
                          if (element) {
                            element.classList.toggle('hidden');
                          }
                        }}
                        className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 
                                  transition duration-300 p-1"
                        title="Set Priority"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-5 w-5"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 12h.01M12 12h.01M19 12h.01M6 12a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0zm7 0a1 1 0 11-2 0 1 1 0 012 0z"
                          />
                        </svg>
                      </button>
                      <div
                        id={`priority-dropdown-${task.id}`}
                        className="hidden absolute right-0 mt-1 w-40 rounded-md shadow-lg bg-white dark:bg-gray-700 z-10"
                      >
                        <div className="py-1">
                          <p className="px-4 py-1 text-sm text-gray-500 dark:text-gray-400">
                            Set Priority:
                          </p>
                          <button
                            onClick={() => {
                              updateTaskPriority(task.id, 'high');
                              document
                                .getElementById(`priority-dropdown-${task.id}`)
                                ?.classList.add('hidden');
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                          >
                            <span className="inline-block w-3 h-3 rounded-full bg-red-500 mr-2"></span>
                            High
                          </button>
                          <button
                            onClick={() => {
                              updateTaskPriority(task.id, 'medium');
                              document
                                .getElementById(`priority-dropdown-${task.id}`)
                                ?.classList.add('hidden');
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                          >
                            <span className="inline-block w-3 h-3 rounded-full bg-yellow-500 mr-2"></span>
                            Medium
                          </button>
                          <button
                            onClick={() => {
                              updateTaskPriority(task.id, 'low');
                              document
                                .getElementById(`priority-dropdown-${task.id}`)
                                ?.classList.add('hidden');
                            }}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
                          >
                            <span className="inline-block w-3 h-3 rounded-full bg-green-500 mr-2"></span>
                            Low
                          </button>
                          <div className="border-t border-gray-200 dark:border-gray-600 mt-1 pt-1">
                            <div className="px-4 py-2">
                              <label className="block text-sm text-gray-700 dark:text-gray-300 mb-1">
                                Due Date:
                              </label>
                              <input
                                type="date"
                                value={task.dueDate || ''}
                                onChange={(e) => {
                                  updateTaskDueDate(task.id, e.target.value);
                                  document
                                    .getElementById(
                                      `priority-dropdown-${task.id}`,
                                    )
                                    ?.classList.add('hidden');
                                }}
                                className="w-full text-sm rounded border border-gray-300 dark:border-gray-600 px-2 py-1 
                                          focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="py-8 text-center text-gray-500 dark:text-gray-400">
          {filter === 'all'
            ? 'No tasks yet. Add one above!'
            : filter === 'active'
            ? 'No active tasks!'
            : 'No completed tasks!'}
        </div>
      )}

      {/* Task summary and clear completed */}
      <div className="mt-6 flex flex-wrap justify-between items-center text-sm text-gray-500 dark:text-gray-400">
        <div>{tasks.filter((task) => !task.completed).length} items left</div>

        {tasks.some((task) => task.completed) && (
          <button
            onClick={clearCompletedTasks}
            className="mt-2 sm:mt-0 text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
          >
            Clear completed
          </button>
        )}
      </div>
    </div>
  );
};

export default TodoList;
