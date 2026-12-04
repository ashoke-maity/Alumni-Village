import { io } from "socket.io-client";

const socket = io(import.meta.env.VITE_SERVER_ROUTE, {
  transports: ["polling", "websocket"],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  withCredentials: true,
});

export default socket;
