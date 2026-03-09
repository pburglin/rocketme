import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import { useApp } from './context/AppContext';
import Me from './pages/Me';
import Connect from './pages/Connect';
import Contacts from './pages/Contacts';
import SettingsPage from './pages/Settings';
import About from './pages/About';
import Footer from './components/Footer';
import './App.css';

function App() {
  const { isAuthenticated } = useApp();

  // Load dark mode preference on app start
  useEffect(() => {
    const darkMode = localStorage.getItem('rocketme_dark_mode');
    if (darkMode === 'true') {
      document.body.classList.add('dark-mode');
    }
  }, []);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>RocketMe 🚀</h1>
      </header>
      
      <main className="app-content">
        <Routes>
          <Route path="/" element={<Me />} />
          <Route path="/connect" element={<Connect />} />
          <Route path="/contacts" element={<Contacts />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/about" element={<About />} />
        </Routes>
      </main>

      {isAuthenticated && <Footer />}
    </div>
  );
}

export default App;
