import React, { useState } from 'react';
import Counter from './components/Counter';
import TodoList from './components/TodoList';

const TodoApp: React.FC = () => {
  const [darkMode, setDarkMode] = useState(false);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <div
      className={`min-h-screen ${
        darkMode ? 'dark bg-gray-900' : 'bg-gray-100'
      }`}
    >
      <header className={`py-4 ${darkMode ? 'bg-gray-800' : 'bg-blue-600'}`}>
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-white">React Todo App</h1>
            <button
              onClick={toggleDarkMode}
              className={`px-4 py-2 rounded-lg ${
                darkMode
                  ? 'bg-gray-700 hover:bg-gray-600'
                  : 'bg-blue-700 hover:bg-blue-800'
              } text-white transition duration-300`}
            >
              {darkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <TodoList title="My Tasks" />

            <div
              className={`bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 my-4`}
            >
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
                React Counter
              </h2>
              <Counter label="Click Counter" />
            </div>
          </div>

          <div>
            <div
              className={`bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 my-4`}
            >
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">
                Project Information
              </h2>
              <div className="prose dark:prose-invert">
                <p>
                  This is a demo React application built with TypeScript and
                  Tailwind CSS. It showcases how to create interactive
                  components with state management.
                </p>

                <h3>Features</h3>
                <ul>
                  <li>Enhanced Todo List with priority levels and due dates</li>
                  <li>Dark mode support</li>
                  <li>Responsive design</li>
                  <li>TypeScript type safety</li>
                  <li>Tailwind CSS styling</li>
                </ul>

                <h3>Todo List Features</h3>
                <ul>
                  <li>Add, edit, and delete tasks</li>
                  <li>Mark tasks as complete</li>
                  <li>Set priority levels (low, medium, high)</li>
                  <li>Add due dates</li>
                  <li>Filter tasks (all, active, completed)</li>
                  <li>Sort by date added, priority, or due date</li>
                  <li>Local storage persistence</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer
        className={`py-4 ${
          darkMode ? 'bg-gray-800 text-gray-400' : 'bg-gray-200 text-gray-600'
        }`}
      >
        <div className="container mx-auto px-4 text-center">
          <p>
            React TypeScript Todo App with Tailwind CSS •{' '}
            {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default TodoApp;
