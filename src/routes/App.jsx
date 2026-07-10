import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Home from '../pages/Home';
import Login from '../components/others/Login';

import ProfileSetup from '../components/others/profileSetup';
import AcceptInvite from '../components/others/AcceptInvite';
import UserSettings from "../components/mobile/UserSettings";
import UserProfile from '../pages/UserProfile';
import ViewProfile from '../pages/ViewProfile';
import EditProfile from '../pages/EditProfile';

import NotFound from '../pages/NotFound';
import MyPosts from "../pages/MyPosts";
import ChatBot from '../components/chatbot/ChatBot';
import Onboarding from '../components/others/Onboarding';
import About from '../pages/About';
import Terms from '../pages/Terms';
import Contact from '../pages/Contact';


function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

// Separate component to use router hooks
// The client folder is now dedicated solely to User operations.
function AppContent() {
  // Using the current location from React Router
  const location = useLocation();

  // Hide chatbot on all sign-in related pages
  const isAuthPage = location.pathname === '/' ||
    location.pathname.includes('/login') ||
    location.pathname.includes('/register') ||
    location.pathname.includes('/phone-verification') ||
    location.pathname.includes('/profile-setup');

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

      {/* Only show the chatbot on user routes */}
      {!isAuthPage && <ChatBot />}

      <Routes>
        {/* User Routes */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Onboarding />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home />} />

        <Route path="/profile-setup" element={<ProfileSetup />} />
        <Route path="/accept-invite" element={<AcceptInvite />} />
        
        {/* Redirect header navigation routes to unified layout with view params */}
        <Route path="/find-people" element={<Home />} />
        <Route path="/network" element={<Home />} />
        <Route path="/user-profile/:userId" element={<UserProfile />} />
        {/* Fallback for profile/:userId to work significantly effectively as a redirect/alias */}
        <Route path="/profile/:userId" element={<UserProfile />} />
        <Route path="/profile" element={<ViewProfile />} />
        <Route path="/profile/edit" element={<EditProfile />} />
        <Route path="/settings" element={<UserSettings />} />
        {/* Redirect old routes to unified layout with view params */}
        <Route path="/saved-posts" element={<Home />} />
        <Route path="/get-events" element={<Home />} />
        <Route path="/get-jobs" element={<Home />} />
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