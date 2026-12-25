import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { loadConfig, applyTheme } from './config';

loadConfig().then(() => {
  createRoot(document.getElementById('root')!).render(<App />);
  applyTheme();
});
