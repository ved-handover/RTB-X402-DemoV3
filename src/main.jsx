import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { VynqeProvider } from './state/VynqeContext.jsx';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <VynqeProvider>
    <App />
  </VynqeProvider>
);