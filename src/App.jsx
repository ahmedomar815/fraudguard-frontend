import { AppRouter } from './routes/AppRouter.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import BackendResponseToast from './components/BackendResponseToast.jsx';

export default function App() {
  return <ThemeProvider><AuthProvider><AppRouter /><BackendResponseToast /></AuthProvider></ThemeProvider>;
}
