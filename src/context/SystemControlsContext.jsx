import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import axios from "../apis/axios";
import { jwtDecode } from "jwt-decode";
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
  user_portal_enabled: true,
  user_login_enabled: true,
  user_registration_enabled: true,
  user_posting_enabled: true,
  user_comments_enabled: true,
  user_profile_updates_enabled: true,
};

function getCurrentUserId() {
  try {
    const token = localStorage.getItem("authToken");
    if (!token) return null;
    const decoded = jwtDecode(token);
    return decoded?.id ? String(decoded.id) : null;
  } catch {
    return null;
  }
}

const SystemControlsContext = createContext({
  controls: DEFAULT_CONTROLS,
  banState: { isBanned: false, reason: "" },
  loaded: false,
  refreshControls: async () => {},
});

export function SystemControlsProvider({ children }) {
  const [controls, setControls] = useState(DEFAULT_CONTROLS);
  const [banState, setBanState] = useState({ isBanned: false, reason: "" });
  const [loaded, setLoaded] = useState(false);

  const refreshControls = useCallback(async () => {
    try {
      const base = import.meta.env.VITE_USER_API_URL;
      if (!base) return;
      const res = await axios.get(`${base}/system-controls`, {
        params: { _t: Date.now() },
        headers: { "Cache-Control": "no-cache" },
      });
      if (res.data?.status === 1 && res.data.controls) {
        setControls((prev) => ({ ...prev, ...res.data.controls }));
      }

      const token = localStorage.getItem("authToken");
      if (token) {
        await axios
          .get(`${base}/user/account-status`, {
            params: { _t: Date.now() },
            headers: { Authorization: `Bearer ${token}` },
          })
          .then((statusRes) => {
            if (statusRes.data?.isBanned) {
              setBanState({
                isBanned: true,
                reason: statusRes.data.bannedReason || "Your account has been suspended.",
              });
            } else {
              setBanState({ isBanned: false, reason: "" });
            }
          })
          .catch((err) => {
            const data = err?.response?.data;
            if (data?.code === "ACCOUNT_BANNED") {
              setBanState({
                isBanned: true,
                reason: data.reason || data.msg || "Your account has been suspended.",
              });
            } else if (data?.code === "SERVER_LOCKDOWN") {
              setControls((prev) => ({ ...prev, server_lockdown: true }));
            } else if (data?.code === "PORTAL_DISABLED" && data?.controlKey) {
              setControls((prev) => ({ ...prev, [data.controlKey]: false }));
            }
          });
      }
    } catch {
      /* keep current controls */
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refreshControls();

    const base = import.meta.env.VITE_USER_API_URL;
    let evtSource = null;

    if (base && typeof EventSource !== "undefined") {
      try {
        evtSource = new EventSource(`${base}/system-controls/stream`);
        evtSource.addEventListener("systemControlChanged", (event) => {
          try {
            const payload = JSON.parse(event.data);
            if (payload.controls) {
              setControls((prev) => ({ ...prev, ...payload.controls }));
            } else if (payload.key) {
              setControls((prev) => ({ ...prev, [payload.key]: Boolean(payload.value) }));
            }
          } catch {
            /* ignore malformed event */
          }
        });
        evtSource.addEventListener("accountBanStatusChanged", (event) => {
          try {
            const payload = JSON.parse(event.data);
            const currentId = getCurrentUserId();
            if (
              payload.targetType === "user" &&
              currentId &&
              String(payload.targetId) === currentId
            ) {
              setBanState({
                isBanned: Boolean(payload.isBanned),
                reason: payload.reason || "",
              });
            }
          } catch {
            /* ignore malformed event */
          }
        });
      } catch {
        /* SSE unavailable */
      }
    }

    const onControlChanged = (payload) => {
      if (!payload) return;
      if (payload.controls) {
        setControls((prev) => ({ ...prev, ...payload.controls }));
      } else if (payload.key) {
        setControls((prev) => ({ ...prev, [payload.key]: Boolean(payload.value) }));
      }
    };

    const onBanChanged = (payload) => {
      const currentId = getCurrentUserId();
      if (
        payload?.targetType === "user" &&
        currentId &&
        String(payload.targetId) === currentId
      ) {
        setBanState({
          isBanned: Boolean(payload.isBanned),
          reason: payload.reason || "",
        });
      }
    };

    const onHttpSync = (e) => {
      const data = e.detail;
      if (!data) return;
      if (data.code === "SERVER_LOCKDOWN") {
        setControls((prev) => ({ ...prev, server_lockdown: true }));
      } else if (data.code === "PORTAL_DISABLED" && data.controlKey) {
        setControls((prev) => ({ ...prev, [data.controlKey]: false }));
      } else if (data.code === "CONTROL_DISABLED" && data.controlKey) {
        setControls((prev) => ({ ...prev, [data.controlKey]: false }));
      } else if (data.code === "ACCOUNT_BANNED") {
        setBanState({
          isBanned: true,
          reason: data.reason || data.msg || "Your account has been suspended.",
        });
      }
    };

    const registerSocketRoom = () => {
      const id = getCurrentUserId();
      if (id) socket.emit("register", id);
      refreshControls();
    };

    registerSocketRoom();
    socket.on("systemControlChanged", onControlChanged);
    socket.on("accountBanStatusChanged", onBanChanged);
    socket.on("connect", registerSocketRoom);
    window.addEventListener("systemControlSyncFromHttp", onHttpSync);
    window.addEventListener("focus", refreshControls);

    const onVisibility = () => {
      if (document.visibilityState === "visible") refreshControls();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const pollInterval = setInterval(() => {
      if (document.visibilityState === "visible") {
        refreshControls();
      }
    }, 4000);

    return () => {
      if (evtSource) evtSource.close();
      socket.off("systemControlChanged", onControlChanged);
      socket.off("accountBanStatusChanged", onBanChanged);
      socket.off("connect", registerSocketRoom);
      window.removeEventListener("systemControlSyncFromHttp", onHttpSync);
      window.removeEventListener("focus", refreshControls);
      document.removeEventListener("visibilitychange", onVisibility);
      clearInterval(pollInterval);
    };
  }, [refreshControls]);

  return (
    <SystemControlsContext.Provider value={{ controls, banState, loaded, refreshControls }}>
      {children}
    </SystemControlsContext.Provider>
  );
}

export function useSystemControls() {
  return useContext(SystemControlsContext);
}
