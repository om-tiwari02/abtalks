import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import Navbar from './components/Navbar';
import LoginModal from './components/LoginModal';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import DayPage from './pages/DayPage';
import { DashboardSkeleton, DaySkeleton } from './components/Skeletons';
import { fetchProfile, fetchDays, authSignOut, getCurrentSessionUser } from './services/api';
import ABAssistant from './components/ABAssistant';

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();

  // Auth State
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // App Data State (Profile + Challenge Days)
  const [studentProfile, setStudentProfile] = useState({
    name: 'Loading...',
    track: 'Unknown Track',
    currentStreak: 0,
    longestStreak: 0,
    freezesAvailable: 0,
    freezesUsed: 0,
    totalDaysCompleted: 0,
    challengeLength: 60,
    badges: []
  });
  const [challengeDays, setChallengeDays] = useState([]);
  const [loading, setLoading] = useState(true);

  // State
  const [isShattered, setIsShattered] = useState(false);

  // Load Session & Profile Data
  const loadData = async () => {
    setLoading(true);
    const user = await getCurrentSessionUser();
    setCurrentUser(user);
    setIsLoggedIn(!!user);

    const profileRes = await fetchProfile(user?.id || 'mock-id');
    if (profileRes.data) {
      setStudentProfile(profileRes.data);
    }

    const daysRes = await fetchDays(user?.id || 'mock-id');
    if (daysRes.data) {
      setChallengeDays(daysRes.data);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleLoginSuccess = async () => {
    setIsLoginModalOpen(false);
    await loadData();
    navigate('/dashboard');
  };

  const handleLogout = async () => {
    await authSignOut();
    setCurrentUser(null);
    setIsLoggedIn(false);
    await loadData();
    navigate('/');
  };

  const handleSubmissionComplete = async () => {
    await loadData();
  };

  return (
    <div className="app-container">
      <Navbar
        isLoggedIn={isLoggedIn}
        onOpenLogin={() => setIsLoginModalOpen(true)}
        onLogout={handleLogout}
        studentData={studentProfile}
      />

      <main style={{ flex: 1 }}>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <LandingPage onOpenLogin={() => setIsLoginModalOpen(true)} />
                </motion.div>
              }
            />
            <Route
              path="/dashboard"
              element={
                loading ? (
                  <DashboardSkeleton />
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                  >
                    <DashboardPage
                      studentData={studentProfile}
                      daysData={challengeDays}
                      isEmptyState={false}
                      isShattered={isShattered}
                      onShatterFreeze={setIsShattered}
                    />
                  </motion.div>
                )
              }
            />
            <Route
              path="/day/:dayId"
              element={
                loading ? (
                  <DaySkeleton />
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                  >
                    <DayPage
                      daysData={challengeDays}
                      currentDay12State="today"
                      studentProfile={studentProfile}
                      onSubmissionComplete={handleSubmissionComplete}
                    />
                  </motion.div>
                )
              }
            />
          </Routes>
        </AnimatePresence>
      </main>

      {/* Login Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
      
      {/* AB Assistant */}
      {isLoggedIn && (
        <ABAssistant 
          studentProfile={studentProfile} 
          challengeDays={challengeDays} 
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppContent />
    </BrowserRouter>
  );
}
