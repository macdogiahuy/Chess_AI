import React from 'react';
import ReactDOM from 'react-dom/client';
import AppWithAuth from './AppWithAuth';
import { GameProvider } from './contexts/GameContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { TimeControlProvider } from './contexts/TimeControlContext';
import { SocketProvider } from './contexts/SocketContext';
import './index.css';
import reportWebVitals from './reportWebVitals';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement,
);
root.render(
  <React.StrictMode>
    <SettingsProvider>
      <ThemeProvider>
        <GameProvider>
          <TimeControlProvider>
            <SocketProvider>
              <AppWithAuth />
            </SocketProvider>
          </TimeControlProvider>
        </GameProvider>
      </ThemeProvider>
    </SettingsProvider>
  </React.StrictMode>,
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
