import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Home from '../pages/Home';
import Login from '../components/others/Login';

import ProfileSetup from '../components/others/profileSetup';
import AcceptInvite from '../components/others/AcceptInvite';
import UserProfile from '../pages/UserProfile';
import ViewProfile from '../pages/ViewProfile';
import EditProfile from '../pages/EditProfile';

import NotFound from '../pages/NotFound';
import MyPosts from "../pages/MyPosts";
import Onboarding from '../components/others/Onboarding';
import About from '../pages/About';
import Terms from '../pages/Terms';
import Contact from '../pages/Contact';
import { SystemControlsProvider, useSystemControls } from '../context/SystemControlsContext';
import { ShieldAlert, Ban } from 'lucide-react';

function PortalNoticeScreen({ icon, title, message }) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-2xl border border-red-200 shadow-lg p-8 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          {icon}
        </div>
        <h1 className="text-xl font-bold text-gray-900">{title}</h1>
        <p className="text-sm text-gray-600 leading-relaxed">{message}</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <SystemControlsProvider>
      <Router>
        <AppContent />
      </Router>
    </SystemControlsProvider>
  );
}

function AppContent() {
  const location = useLocation();
  const { controls, banState } = useSystemControls();

  if (banState?.isBanned) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3000} theme="light" />
        <PortalNoticeScreen
          icon={<Ban size={28} />}
          title="Account Suspended / Banned"
          message={
            banState.reason
              ? `Your account has been banned. Reason: ${banState.reason}`
              : "Your account has been suspended by administration."
          }
        />
      </>
    );
  }

  if (controls.server_lockdown) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3000} theme="light" />
        <PortalNoticeScreen
          icon={<ShieldAlert size={28} />}
          title="Portal Temporarily Out of Service"
          message="All portal access is temporarily suspended by the Super Admin. Service will resume automatically once unlocked."
        />
      </>
    );
  }

  if (!controls.user_portal_enabled) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3000} theme="light" />
        <PortalNoticeScreen
          icon={<Ban size={28} />}
          title="User Portal Temporarily Out of Service"
          message="The User Portal has been temporarily disabled by the Super Admin. Please check back shortly."
        />
      </>
    );
  }

  const registrationBlocked = !controls.user_registration_enabled ? (
    <PortalNoticeScreen
      icon={<Ban size={28} />}
      title="New Registrations Paused"
      message="New user registrations and onboarding are temporarily disabled by the Super Admin."
    />
  ) : null;

  return (
    <>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      <Routes>
        {/* User Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={registrationBlocked || <Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />

        <Route path="/profile-setup" element={<ProfileSetup />} />
        <Route path="/accept-invite" element={registrationBlocked || <AcceptInvite />} />

        {/* Redirect header navigation routes to unified layout with view params */}
        <Route path="/find-people" element={<Home />} />
        <Route path="/network" element={<Home />} />
        <Route path="/user-profile/:userId" element={<UserProfile />} />
        <Route path="/profile/:userId" element={<UserProfile />} />
        <Route path="/profile" element={<ViewProfile />} />
        <Route path="/profile/edit" element={<EditProfile />} />
        <Route path="/saved-posts" element={<Home />} />
        <Route path="/get-events" element={<Home />} />
        <Route path="/get-jobs" element={<Home />} />
        <Route path="/messages" element={<Home />} />
        <Route path="/my-posts" element={<MyPosts />} />
        <Route path="/about" element={<About />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/contact" element={<Contact />} />

        {/* not found */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
