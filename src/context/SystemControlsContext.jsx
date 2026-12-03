import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import axios from "../apis/axios";
import socket from "../socket/socket";

const DEFAULT_CONTROLS = {
  smtp_enabled: true,
  server_lockdown: false,
  admin_portal_enabled: true,
  admin_login_enabled: true,
  admin_job_posting_enabled: true,
  admin_event_posting_enabled: true,
  admin_story_posting_enabled: true,
  admin_announcements_enabled: true,
  admin_donations_enabled: true,
  user_portal_enabled: true,
  user_login_enabled: true,
  user_registration_enabled: true,
  user_posting_enabled: true,
  user_comments_enabled: true,
  user_profile_updates_enabled: true,
};

const SystemControlsContext = createContext({
  controls: DEFAULT_CONTROLS,
  loaded: false,
  refreshControls: async () => {},
});

export function SystemControlsProvider({ children }) {
  const [controls, setControls] = useState(DEFAULT_CONTROLS);
  const [loaded, setLoaded] = useState(false);

  const refreshControls = useCallback(async () => {
    try {
      const base = import.meta.env.VITE_USER_API_URL;
      if (!base) return;
      const res = await axios.get(`${base}/system-controls`);
      if (res.data?.status === 1 && res.data.controls) {
        setControls((prev) => ({ ...prev, ...res.data.controls }));
      }
    } catch {
      /* keep current controls */
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshControls();
  }, [refreshControls]);

  useEffect(() => {
    const onControlChanged = (payload) => {
      if (!payload) return;
      if (payload.controls) {
        setControls((prev) => ({ ...prev, ...payload.controls }));
      } else if (payload.key) {
        setControls((prev) => ({ ...prev, [payload.key]: Boolean(payload.value) }));
      }
    };
    socket.on("systemControlChanged", onControlChanged);
    socket.on("connect", refreshControls);
    return () => {
      socket.off("systemControlChanged", onControlChanged);
      socket.off("connect", refreshControls);
    };
  }, [refreshControls]);

  return (
    <SystemControlsContext.Provider value={{ controls, loaded, refreshControls }}>
      {children}
    </SystemControlsContext.Provider>
  );
}

export function useSystemControls() {
  return useContext(SystemControlsContext);
}
