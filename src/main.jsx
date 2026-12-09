import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { ThemeModeProvider } from './context/ThemeContext';
import { AppProvider } from './context/AppContext';
import { PomodoroProvider } from './context/PomodoroContext';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeModeProvider>
        <AppProvider>
          <PomodoroProvider>
            <App />
          </PomodoroProvider>
        </AppProvider>
      </ThemeModeProvider>
    </BrowserRouter>
  </React.StrictMode>
);