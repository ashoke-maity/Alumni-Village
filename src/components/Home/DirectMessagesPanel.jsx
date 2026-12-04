import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../../apis/axios";
import socket from "../../socket/socket";
import { getTokenData } from "../../utils/helpers";
import { toast } from "react-toastify";
import {
  Search,
  Send,
  ShieldBan,
  ShieldCheck,
  Flag,
  Lock,
  CheckCircle2,
  UserPlus,
  X,
  MessageSquare,
} from "lucide-react";

const API = () => import.meta.env.VITE_USER_API_URL;
const TOKEN = () => localStorage.getItem("authToken");

export default function DirectMessagesPanel({ initialPeerId = null, onUnreadChange }) {
  const navigate = useNavigate();
  const meId = useMemo(() => String(getTokenData()?.id || ""), []);

  const [peers, setPeers] = useState([]);
  const [loadingPeers, setLoadingPeers] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedPeerId, setSelectedPeerId] = useState(initialPeerId || null);

  const [threadPeer, setThreadPeer] = useState(null);
  const [messages, setMessages] = useState([]);
  const [threadLoading, setThreadLoading] = useState(false);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  // Report modal state
  const [reportTarget, setReportTarget] = useState(null); // { reportedUserId, reportedUserName, messageId?, messageBody?, reportType }
  const [reportReason, setReportReason] = useState("");
  const [reportDetails, setReportDetails] = useState("");
  const [reporting, setReporting] = useState(false);

  const threadEndRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const token = TOKEN();
      if (!token) return;
      const res = await axios.get(`${API()}/user/p2p/conversations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.data?.status === 1) {
        const list = res.data.peers || [];
        setPeers(list);
        if (typeof onUnreadChange === "function") {
          onUnreadChange(res.data.totalUnread || 0);
        }
        setSelectedPeerId((curr) => {
          if (initialPeerId && list.some((p) => String(p._id) === String(initialPeerId))) {
            return String(initialPeerId);
          }
          if (curr && list.some((p) => String(p._id) === String(curr))) return curr;
          return list[0]?._id || null;
        });
      }
    } catch (err) {
      console.error("Failed to load user chats:", err);
    } finally {
      setLoadingPeers(false);
    }
  }, [initialPeerId, onUnreadChange]);

  const loadThread = useCallback(async (peerId) => {
    if (!peerId) return;
    setThreadLoading(true);
    try {
      const res = await axios.get(`${API()}/user/p2p/messages/${peerId}`, {
        headers: { Authorization: `Bearer ${TOKEN()}` },
      });
      if (res.data?.status === 1) {
        setThreadPeer(res.data.peer);
        setMessages(res.data.messages || []);
        setPeers((prev) =>
          prev.map((p) => (String(p._id) === String(peerId) ? { ...p, unreadCount: 0 } : p))
        );
      }
    } catch (err) {
      console.error("Failed to load thread:", err);
    } finally {
      setThreadLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    if (initialPeerId) {
      setSelectedPeerId(String(initialPeerId));
    }
  }, [initialPeerId]);

  useEffect(() => {
    if (selectedPeerId) {
      loadThread(selectedPeerId);
    }
  }, [selectedPeerId, loadThread]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, selectedPeerId]);

  useEffect(() => {
    const onNewDirectMessage = ({ message }) => {
      if (!message) return;
      const peerId =
        String(message.senderId) === meId ? String(message.recipientId) : String(message.senderId);
      if (String(selectedPeerId) === peerId) {
        setMessages((prev) =>
          prev.some((m) => m._id === message._id) ? prev : [...prev, message]
        );
        if (String(message.recipientId) === meId) {
          axios
            .get(`${API()}/user/p2p/messages/${peerId}`, {
              headers: { Authorization: `Bearer ${TOKEN()}` },
            })
            .catch(() => {});
        }
      }
      loadConversations();
    };

    const onBlockUpdated = () => {
      loadConversations();
      if (selectedPeerId) loadThread(selectedPeerId);
    };

    const onUserUpdated = () => {
      loadConversations();
      if (selectedPeerId) loadThread(selectedPeerId);
    };

    socket.on("newDirectMessage", onNewDirectMessage);
    socket.on("userBlockUpdated", onBlockUpdated);
    socket.on("userUpdated", onUserUpdated);

    return () => {
      socket.off("newDirectMessage", onNewDirectMessage);
      socket.off("userBlockUpdated", onBlockUpdated);
      socket.off("userUpdated", onUserUpdated);
    };
  }, [meId, selectedPeerId, loadConversations, loadThread]);

  const filteredPeers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return peers;
    return peers.filter((p) => {
      const name = `${p.FirstName} ${p.LastName}`.toLowerCase();
      return (
        name.includes(q) ||
        (p.Email || "").toLowerCase().includes(q) ||
        (p.department || "").toLowerCase().includes(q)
      );
    });
  }, [peers, search]);

  const activePeer =
    threadPeer && String(threadPeer._id) === String(selectedPeerId)
      ? threadPeer
      : peers.find((p) => String(p._id) === String(selectedPeerId)) || null;

  const sentByMeInThread = useMemo(
    () => messages.filter((m) => String(m.senderId) === meId).length,
    [messages, meId]
  );

  const canSend =
    activePeer &&
    !activePeer.isBanned &&
    !activePeer.blockedByMe &&
    !activePeer.blockedByOther &&
    (activePeer.isConnected || sentByMeInThread < 1);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !selectedPeerId || sending) return;
    setSending(true);
    try {
      const res = await axios.post(
        `${API()}/user/p2p/messages/${selectedPeerId}`,
        { body: text },
        { headers: { Authorization: `Bearer ${TOKEN()}` } }
      );
      if (res.data?.status === 1 && res.data.message) {
        setMessages((prev) =>
          prev.some((m) => m._id === res.data.message._id)
            ? prev
            : [...prev, res.data.message]
        );
        setDraft("");
        loadConversations();
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to send message");
      loadThread(selectedPeerId);
    } finally {
      setSending(false);
    }
  };

  const handleToggleBlock = async () => {
    if (!activePeer) return;
    try {
      if (activePeer.blockedByMe) {
        await axios.delete(`${API()}/user/p2p/block/${activePeer._id}`, {
          headers: { Authorization: `Bearer ${TOKEN()}` },
        });
        toast.success("User unblocked");
      } else {
        await axios.post(
          `${API()}/user/p2p/block/${activePeer._id}`,
          {},
          { headers: { Authorization: `Bearer ${TOKEN()}` } }
        );
        toast.info("User blocked from messaging");
      }
      loadThread(activePeer._id);
      loadConversations();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Action failed");
    }
  };

  const handleConnectRequest = async () => {
    if (!activePeer) return;
    try {
      const res = await axios.post(
        `${API()}/follow-request`,
        { targetUserId: activePeer._id },
        { headers: { Authorization: `Bearer ${TOKEN()}` } }
      );
      if (res.data?.status === 1) {
        toast.success("Connection request sent");
      }
    } catch (err) {
      toast.info(err.response?.data?.msg || "Request status unchanged");
    }
  };

  const handleSubmitReport = async (e) => {
    e.preventDefault();
    if (!reportTarget || !reportReason.trim()) return;
    setReporting(true);
    try {
      const res = await axios.post(
        `${API()}/user/p2p/report`,
        {
          reportedUserId: reportTarget.reportedUserId,
          messageId: reportTarget.messageId || undefined,
          reportType: reportTarget.reportType,
          reason: reportReason.trim(),
          details: reportDetails.trim(),
        },
        { headers: { Authorization: `Bearer ${TOKEN()}` } }
      );
      if (res.data?.status === 1) {
        toast.success("Reported to Admins and Super Admins.");
        setReportTarget(null);
        setReportReason("");
        setReportDetails("");
      }
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to submit report");
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 min-h-[500px] max-h-[680px]">
      {/* Left: Users & Chats List */}
      <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-gray-200 flex flex-col max-h-[300px] md:max-h-[680px]">
        <div className="p-3 border-b border-gray-100">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users to message..."
              className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-200"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {loadingPeers ? (
            <div className="p-6 text-center text-xs text-gray-400">Loading users...</div>
          ) : filteredPeers.length === 0 ? (
            <div className="p-6 text-center text-xs text-gray-400">No users available.</div>
          ) : (
            filteredPeers.map((peer) => {
              const isSelected = String(peer._id) === String(selectedPeerId);
              const fullName = `${peer.FirstName} ${peer.LastName}`.trim() || "User";
              const initials = `${(peer.FirstName || "?")[0]}${(peer.LastName || "")[0] || ""}`.toUpperCase();
              return (
                <button
                  key={peer._id}
                  type="button"
                  onClick={() => setSelectedPeerId(String(peer._id))}
                  className={`w-full text-left p-3.5 flex items-center gap-3 transition-colors cursor-pointer ${
                    isSelected ? "bg-red-50/80 border-l-4 border-red-500" : "hover:bg-gray-50"
                  }`}
                >
                  {peer.profileImage ? (
                    <img
                      src={peer.profileImage}
                      alt={fullName}
                      className="w-10 h-10 rounded-full object-cover flex-shrink-0 border border-gray-200"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500 to-rose-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {initials}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-gray-900 truncate">{fullName}</span>
                      {peer.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-red-500 text-white text-[10px] font-bold">
                          {peer.unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-gray-500 truncate mt-0.5">
                      {peer.blockedByMe
                        ? "Blocked by you"
                        : peer.lastMessage
                        ? peer.lastMessage
                        : peer.isConnected
                        ? "Connected · Unlimited chat"
                        : "Not connected · 1 msg limit"}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Active Direct Thread */}
      <div className="md:col-span-8 flex flex-col bg-gray-50/40 max-h-[680px]">
        {!activePeer ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center text-gray-400">
            <MessageSquare size={36} className="mb-2 opacity-30" />
            <p className="text-sm font-medium text-gray-600">Select a user to start chatting</p>
            <p className="text-xs text-gray-400 mt-1">
              User-to-user messaging only. Connected users can exchange unlimited messages.
            </p>
          </div>
        ) : (
          <>
            {/* Thread Header */}
            <div className="bg-white border-b border-gray-200 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div
                onClick={() => navigate(`/user-profile/${activePeer._id}`)}
                className="flex items-center gap-3 cursor-pointer"
              >
                {activePeer.profileImage ? (
                  <img
                    src={activePeer.profileImage}
                    alt={activePeer.FirstName}
                    className="w-9 h-9 rounded-full object-cover border border-gray-200"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-red-500 text-white font-bold text-xs flex items-center justify-center">
                    {(activePeer.FirstName || "?")[0]}
                  </div>
                )}
                <div>
                  <div className="text-sm font-bold text-gray-900 hover:text-red-600">
                    {activePeer.FirstName} {activePeer.LastName}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    {activePeer.isConnected ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-semibold">
                        <CheckCircle2 size={11} /> Connected · Unlimited messages
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-amber-600 font-semibold">
                        <Lock size={11} /> Not connected · {Math.max(0, 1 - sentByMeInThread)}/1 message left
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {!activePeer.isConnected && !activePeer.blockedByMe && (
                  <button
                    type="button"
                    onClick={handleConnectRequest}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 flex items-center gap-1 cursor-pointer"
                  >
                    <UserPlus size={13} /> Connect
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleToggleBlock}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 cursor-pointer ${
                    activePeer.blockedByMe
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                      : "bg-gray-100 text-gray-700 border-gray-200 hover:bg-gray-200"
                  }`}
                >
                  {activePeer.blockedByMe ? (
                    <>
                      <ShieldCheck size={13} /> Unblock
                    </>
                  ) : (
                    <>
                      <ShieldBan size={13} /> Block
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReportTarget({
                      reportedUserId: activePeer._id,
                      reportedUserName: `${activePeer.FirstName} ${activePeer.LastName}`.trim(),
                      reportType: "account",
                    });
                    setReportReason("");
                    setReportDetails("");
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 flex items-center gap-1 cursor-pointer"
                >
                  <Flag size={13} /> Report User
                </button>
              </div>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {threadLoading ? (
                <div className="text-center py-8 text-xs text-gray-400">Loading messages...</div>
              ) : messages.length === 0 ? (
                <div className="text-center py-10 text-xs text-gray-400">
                  No messages yet with {activePeer.FirstName}.{" "}
                  {!activePeer.isConnected &&
                    "You can send 1 introductory message before they accept your connection request."}
                </div>
              ) : (
                messages.map((m) => {
                  const isMine = String(m.senderId) === meId;
                  return (
                    <div
                      key={m._id}
                      className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                    >
                      <div className="group flex items-end gap-1.5 max-w-[82%]">
                        {!isMine && (
                          <button
                            type="button"
                            title="Report this message"
                            onClick={() => {
                              setReportTarget({
                                reportedUserId: activePeer._id,
                                reportedUserName: `${activePeer.FirstName} ${activePeer.LastName}`.trim(),
                                messageId: m._id,
                                messageBody: m.body,
                                reportType: "message",
                              });
                              setReportReason("");
                              setReportDetails("");
                            }}
                            className="opacity-40 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 cursor-pointer"
                          >
                            <Flag size={12} />
                          </button>
                        )}
                        <div
                          className={`rounded-2xl px-3.5 py-2 text-xs leading-relaxed shadow-sm ${
                            isMine
                              ? "bg-red-500 text-white rounded-br-none"
                              : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
                          }`}
                        >
                          {m.body}
                        </div>
                      </div>
                      <span className="text-[10px] text-gray-400 mt-1 px-1">
                        {new Date(m.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  );
                })
              )}
              <div ref={threadEndRef} />
            </div>

            {/* Composer / Lock Notice */}
            <div className="bg-white border-t border-gray-200 p-3">
              {activePeer.blockedByMe ? (
                <div className="text-center text-xs text-red-600 font-medium py-2">
                  You blocked this user. Unblock them to continue messaging.
                </div>
              ) : activePeer.blockedByOther ? (
                <div className="text-center text-xs text-gray-500 font-medium py-2">
                  You cannot message this user.
                </div>
              ) : !canSend ? (
                <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs text-amber-800">
                  <span>
                    1/1 pre-connection message sent. Unlimited messaging unlocks once your connection request is accepted.
                  </span>
                  <button
                    type="button"
                    onClick={handleConnectRequest}
                    className="px-3 py-1 rounded-lg bg-amber-600 text-white font-semibold hover:bg-amber-700 cursor-pointer"
                  >
                    Connect
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSend} className="flex items-center gap-2">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder={
                      activePeer.isConnected
                        ? `Message ${activePeer.FirstName}...`
                        : "Send 1 introductory message..."
                    }
                    className="flex-1 px-3.5 py-2 text-xs rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-red-200"
                  />
                  <button
                    type="submit"
                    disabled={sending || !draft.trim()}
                    className="px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Send size={13} />
                    <span>{sending ? "Sending..." : "Send"}</span>
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>

      {/* Report Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-900 text-sm">
                Report {reportTarget.reportType === "message" ? "Message" : "User Account"}
              </h3>
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSubmitReport} className="p-5 space-y-3">
              <div className="text-xs text-gray-600">
                Reporting <span className="font-bold text-gray-900">{reportTarget.reportedUserName}</span> to Admins and Super Admins for review.
              </div>
              {reportTarget.messageBody && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-100 text-xs text-red-900">
                  &ldquo;{reportTarget.messageBody}&rdquo;
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Reason *</label>
                <select
                  required
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl p-2 text-xs"
                >
                  <option value="">Select reason...</option>
                  <option value="Harassment or abuse">Harassment or abuse</option>
                  <option value="Spam or scam">Spam or scam</option>
                  <option value="Inappropriate content">Inappropriate content</option>
                  <option value="Impersonation / Fake account">Impersonation / Fake account</option>
                  <option value="Other violation">Other violation</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Additional Details
                </label>
                <textarea
                  rows={3}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="Provide optional context..."
                  className="w-full border border-gray-200 rounded-xl p-2.5 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReportTarget(null)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={reporting || !reportReason}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                >
                  {reporting ? "Submitting..." : "Submit Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
