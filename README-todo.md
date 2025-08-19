# React Todo App with TypeScript & Tailwind CSS

This project demonstrates a modern React application built with TypeScript and styled using Tailwind CSS.

## Features

- **Enhanced Todo List**

  - Add, edit, and delete tasks
  - Mark tasks as complete
  - Set priority levels (low, medium, high)
  - Add due dates
  - Filter tasks (all, active, completed)
  - Sort by date added, priority, or due date
  - Local storage persistence

- **React Counter Component**

  - Increment, decrement, and reset functionality
  - TypeScript props interface

- **Responsive Design**

  - Fully responsive layout
  - Mobile-friendly interface

- **Dark Mode**

  - Toggle between light and dark themes
  - Persists user preference

- **Modern UI**
  - Clean, intuitive interface
  - Smooth transitions and animations
  - Accessible design

## Technologies Used

- **React**: UI library for building component-based interfaces
- **TypeScript**: Static typing for improved development experience
- **Tailwind CSS**: Utility-first CSS framework for styling
- **LocalStorage API**: For data persistence

## Project Structure

- `src/components/TodoList.tsx`: Enhanced todo list with filtering, sorting, and priority management
- `src/components/Counter.tsx`: Simple counter component
- `src/TodoApp.tsx`: Main application component with dark mode toggle
- `src/App-todo.tsx`: Alternative entry point for the Todo app

## How to Use

### Todo List

The Todo List component allows you to:

1. Add tasks with priority and due dates
2. Edit existing tasks
3. Delete tasks
4. Mark tasks as complete
5. Filter tasks by status (all, active, completed)
6. Sort tasks by different criteria
7. Change task priority and due dates using the options menu

### Dark Mode

Toggle between light and dark mode using the button in the header.

## Getting Started

1. Clone the repository
2. Install dependencies with `npm install`
3. Start the development server with `npm start`
4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Development

This project was bootstrapped with Create React App.

```bash
# Install dependencies
npm install

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## License

MIT
