import React, { useEffect, useState } from 'react';
import { useRecoveryStore } from './store/recoveryStore';
import SetupScreen from './components/SetupScreen';
import Dashboard from './components/Dashboard';
import DoctorDashboard from './components/DoctorDashboard';
import LoginScreen from './components/LoginScreen';

import BackgroundPipeline from './services/BackgroundPipeline';

function App() {
  const { surgeryTime, userRole, logoutDoctor } = useRecoveryStore();
  const [mounted, setMounted] = useState(false);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => { setMounted(true); }, []);
  if (!mounted) return null;

  return (
    <div>
      <BackgroundPipeline /> {/* Running continuously for demo purposes */}

      {/* Doctor View */}
      {userRole === 'doctor' && (
        <div>
          <button
            onClick={logoutDoctor}
            style={{ position: 'fixed', bottom: 10, right: 10, zIndex: 9999, padding: '0.5rem', background: '#334155', color: 'white', border: 'none', borderRadius: '4px', opacity: 0.7 }}
          >
            Logout Doctor
          </button>
          <DoctorDashboard />
        </div>
      )}

      {/* Login View */}
      {userRole !== 'doctor' && showLogin && (
        <LoginScreen onBack={() => setShowLogin(false)} />
      )}

      {/* Patient View */}
      {userRole !== 'doctor' && !showLogin && !surgeryTime && (
        <>
          <button
            onClick={() => setShowLogin(true)}
            style={{ position: 'fixed', bottom: 10, right: 10, zIndex: 9999, padding: '0.5rem', background: '#334155', color: 'white', border: 'none', borderRadius: '4px', opacity: 0.7 }}
          >
            Doctor Login
          </button>
          <SetupScreen />
        </>
      )}

      {userRole !== 'doctor' && !showLogin && surgeryTime && (
        <div>
          <button
            onClick={() => setShowLogin(true)}
            style={{ position: 'fixed', bottom: 10, right: 10, zIndex: 9999, padding: '0.5rem', background: '#334155', color: 'white', border: 'none', borderRadius: '4px', opacity: 0.7 }}
          >
            Doctor Login
          </button>
          <Dashboard />
        </div>
      )}
    </div>
  );
}

export default App;
