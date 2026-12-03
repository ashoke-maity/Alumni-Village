import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useSearchParams } from "react-router-dom";
import MainLayout from "../components/Home/MainLayout";
import MobileMainLayout from "../components/mobile/MainLayout";


function Home() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  useEffect(() => {
    // Check if the user is authenticated
    const token = localStorage.getItem("authToken");
    if (!token) {
      navigate("/");
      return;
    }
  }, [navigate]);

  // Convert old routes to view params
  useEffect(() => {
    const routeToViewMap = {
      "/saved-posts": "saved-posts",
      "/get-events": "events",
      "/get-jobs": "jobs",
      "/find-people": "find-people",
      "/network": "network",
      "/messages": "messages",
    };
    
    const currentView = searchParams.get("view");
    const routeView = routeToViewMap[location.pathname];
    
    // If we're on an old route and don't have a view param, set it and redirect to /home
    if (routeView && !currentView && location.pathname !== "/home") {
      setSearchParams({ view: routeView });
      navigate("/home?view=" + routeView, { replace: true });
    }
  }, [location.pathname, searchParams, navigate, setSearchParams]);

  // Handle window resize for responsive layout
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div>
      {isMobile ? (
        <MobileMainLayout />
      ) : (
        <MainLayout />
      )}
    </div>
  );
}

export default Home;