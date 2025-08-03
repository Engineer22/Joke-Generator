// Import React and DOM utilities
import React from 'react';
import { createRoot } from 'react-dom/client';

// Import styles and main App component
import './index.css';
import App from './App';

// Get the root DOM element
const container = document.getElementById('root');

// Create a root and render the app
const root = createRoot(container);

// Render the main App component wrapped in StrictMode
// StrictMode helps catch potential issues in development
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Note: In a production app, you might want to add:
// - Error boundaries
// - Service worker registration
// - Performance monitoring
