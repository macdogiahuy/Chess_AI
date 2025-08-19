@echo off
echo Running Todo App...
echo.
echo This script temporarily replaces index.tsx with index-todo.tsx to run the Todo app.
echo.

REM Create backup directory if it doesn't exist
if not exist src\backup mkdir src\backup

REM Save the original index.tsx content
type src\index.tsx > src\backup\index.tsx.bak

REM Save the original index.css content
type src\index.css > src\backup\index.css.bak

REM Replace index.tsx with index-todo.tsx
type src\index-todo.tsx > src\index.tsx

REM Replace index.css with index-todo.css
type src\index-todo.css > src\index.css

REM Run the app
echo Starting the application...
npm start

REM Restore the original files
echo Restoring original files...

REM Restore index.tsx
type src\backup\index.tsx.bak > src\index.tsx

REM Restore index.css
type src\backup\index.css.bak > src\index.css

echo Todo app closed. Original files restored.
