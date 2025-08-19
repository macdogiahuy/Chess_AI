# Todo App - User Guide

This guide will help you get started with the Todo App, a React application built with TypeScript and Tailwind CSS.

## Running the App

To run the Todo app:

1. **Windows PowerShell**: Right-click on `run-todo.ps1` and select "Run with PowerShell"

   OR

2. **Command Prompt**: Double-click on `run-todo.bat` file

   OR

3. **Manual Method**:
   - Copy content from `src/index-todo.tsx` to `src/index.tsx`
   - Run `npm start` in the terminal
   - When done, restore the original `index.tsx` content

## Features

### Task Management

- **Add Tasks**: Enter task text, select priority, and optionally set a due date
- **Complete Tasks**: Click the checkbox to mark tasks as complete
- **Edit Tasks**: Click the edit (pencil) icon to modify task text
- **Delete Tasks**: Click the delete (trash) icon to remove tasks
- **Priority Levels**: Set task priority to Low, Medium, or High
- **Due Dates**: Add deadlines to your tasks

### Organization

- **Filter Tasks**: Use the filter buttons to view All, Active, or Completed tasks
- **Sort Tasks**: Sort by Date Added, Priority, or Due Date
- **Clear Completed**: Remove all completed tasks with one click

### Advanced Features

- **Task Options**: Click the three dots (⋮) menu to:
  - Change task priority
  - Set or update due date
- **Dark Mode**: Toggle between light and dark themes with the button in the header
- **Persistence**: Tasks are automatically saved to your browser's localStorage

## Counter Component

The app also includes a simple counter component that demonstrates:

- Increment (+) button to increase the counter
- Decrement (-) button to decrease the counter
- Reset button to return to the initial value

## Keyboard Shortcuts

- Press `Enter` when adding a task to submit it
- Press `Enter` when editing a task to save changes
- Press `Escape` when editing to cancel

## Technical Notes

- The app uses React with TypeScript for type safety
- Styling is done with Tailwind CSS
- Data persists between sessions using localStorage
- The interface is fully responsive for desktop and mobile devices
