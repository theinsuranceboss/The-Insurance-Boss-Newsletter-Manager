import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Fix for libraries that expect 'global' and try to overwrite 'fetch'
if (typeof window !== 'undefined') {
  (window as any).global = new Proxy(window, {
    set: (target, prop, value) => {
      if (prop === 'fetch') return true;
      try {
        (target as any)[prop] = value;
      } catch (e) {
        // Ignore errors when setting read-only properties
      }
      return true;
    },
    get: (target, prop) => {
      const val = (target as any)[prop];
      if (typeof val === 'function') return val.bind(target);
      return val;
    }
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
