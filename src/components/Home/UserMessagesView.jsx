import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Mail,
  CheckCheck,
  Clock,
  ShieldCheck,
  Search,
  RefreshCw,
  Inbox,
  Send,
  MessageSquare,
  Users,
} from "lucide-react";
import DirectMessagesPanel from "./DirectMessagesPanel";

function formatTimeAgo(dateStr) {
  if (!dateStr) return "";
  const ms = Date.now() - new Date(dateStr);
  const m = Math.floor(ms / 60000);
  const h = Math.floor(ms / 3600000);
  const d = Math.floor(ms / 86400000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  if (d < 7) return `${d}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function formatFullDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function UserMessagesView({
  messages = [],
  loading = false,
  onMarkRead,
  onMarkAllRead,
  onRefresh,
  onSendReply,
}) {
  const [searchParams] = useSearchParams();
  const chatPeerParam = searchParams.get("chat");
  const [inboxMode, setInboxMode] = useState(chatPeerParam ? "direct" : "official"); // "official" | "direct"
  const [directUnread, setDirectUnread] = useState(0);
  const [selectedId, setSelectedId] = useState(null);
  const [filter, setFilter] = useState("all"); // "all" | "personal" | "unread"
  const [search, setSearch] = useState("");
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);
  const threadEndRef = useRef(null);

  useEffect(() => {
    if (chatPeerParam) {
      setInboxMode("direct");
    }
  }, [chatPeerParam]);

  const unreadCount = messages.filter((m) => !m.isRead).length;
  const personalCount = messages.filter((m) => m.isPersonal).length;

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((msg) => {
      if (filter === "unread" && msg.isRead) return false;
      if (filter === "personal" && !msg.isPersonal) return false;
      if (!q) return true;
      return (
        msg.subject?.toLowerCase().includes(q) ||
        msg.body?.toLowerCase().includes(q) ||
        msg.senderName?.toLowerCase().includes(q)
      );
    });
  }, [messages, filter, search]);

  useEffect(() => {
    if (!selectedId && filteredMessages.length > 0) {
      setSelectedId(filteredMessages[0]._id);
    } else if (selectedId && !filteredMessages.some((m) => m._id === selectedId)) {
      setSelectedId(filteredMessages[0]?._id || null);
    }
  }, [filteredMessages, selectedId]);

  const activeMessage =
    filteredMessages.find((m) => m._id === selectedId) || filteredMessages[0] || null;

  useEffect(() => {
    if (activeMessage?.isPersonal && threadEndRef.current) {
      threadEndRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeMessage?._id, activeMessage?.replies?.length]);

  const handleSelect = (msg) => {
    setSelectedId(msg._id);
    setReplyText("");
    if (!msg.isRead && onMarkRead) {
      onMarkRead(msg._id);
    }
  };

  const handleReplySubmit = async (e) => {
    e.preventDefault();
    if (!activeMessage?.isPersonal || !onSendReply) return;
    const trimmed = replyText.trim();
    if (!trimmed || replying) return;
    setReplying(true);
    try {
      const ok = await onSendReply(activeMessage._id, trimmed);
      if (ok !== false) {
        setReplyText("");
      }
    } finally {
      setReplying(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-gray-100 bg-gradient-to-r from-red-500 to-red-400 text-white flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white text-red-600 flex items-center justify-center shadow-sm">
            <Mail size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold">Messages</h2>
            <p className="text-xs text-red-100">
              {unreadCount > 0
                ? `${unreadCount} unread message${unreadCount === 1 ? "" : "s"} from administration`
                : "Official messages from administration"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="bg-white/15 p-1 rounded-lg flex items-center gap-1 mr-1">
            <button
              type="button"
              onClick={() => setInboxMode("official")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                inboxMode === "official"
                  ? "bg-white text-red-600 shadow-sm"
                  : "text-white hover:bg-white/10"
              }`}
            >
              <ShieldCheck size={13} />
              Official ({unreadCount})
            </button>
            <button
              type="button"
              onClick={() => setInboxMode("direct")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                inboxMode === "direct"
                  ? "bg-white text-red-600 shadow-sm"
                  : "text-white hover:bg-white/10"
              }`}
            >
              <Users size={13} />
              User Chats {directUnread > 0 ? `(${directUnread})` : ""}
            </button>
          </div>
          {inboxMode === "official" && onRefresh && (
            <button
              onClick={onRefresh}
              title="Refresh messages"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          )}
          {inboxMode === "official" && unreadCount > 0 && onMarkAllRead && (
            <button
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-white text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer shadow-sm"
            >
              <CheckCheck size={14} />
              Mark all read
            </button>
          )}
        </div>
      </div>

      {inboxMode === "direct" ? (
        <DirectMessagesPanel
          initialPeerId={chatPeerParam}
          onUnreadChange={setDirectUnread}
        />
      ) : (
        <>
      {/* Filters & Search */}
      <div className="p-3.5 border-b border-gray-100 bg-gray-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              filter === "all"
                ? "bg-red-500 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
            }`}
          >
            All ({messages.length})
          </button>
          <button
            onClick={() => setFilter("personal")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              filter === "personal"
                ? "bg-red-500 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
            }`}
          >
            Personal ({personalCount})
          </button>
          <button
            onClick={() => setFilter("unread")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
              filter === "unread"
                ? "bg-red-500 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
            }`}
          >
            Unread ({unreadCount})
          </button>
        </div>

        <div className="relative flex-1 sm:max-w-xs">
          <Search size={14} className="text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500"
          />
        </div>
      </div>

      {/* Body */}
      {loading && messages.length === 0 ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500 mx-auto"></div>
          <p className="text-gray-500 text-sm mt-3">Loading messages...</p>
        </div>
      ) : filteredMessages.length === 0 ? (
        <div className="text-center py-14 px-4 text-gray-400">
          <div className="w-14 h-14 bg-gray-100 rounded-full mx-auto flex items-center justify-center mb-3">
            <Inbox size={24} className="text-gray-400" />
          </div>
          <p className="font-medium text-gray-600">
            {filter === "unread"
              ? "No unread messages"
              : filter === "personal"
              ? "No personal messages yet"
              : "No messages yet"}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Messages sent to you by Admins or Super-Admins will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[420px]">
          {/* Message List */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-gray-100 divide-y divide-gray-100 max-h-[500px] overflow-y-auto">
            {filteredMessages.map((msg) => {
              const isSelected = activeMessage?._id === msg._id;
              const roleLabel = msg.senderType === "developer" ? "Super Admin" : "Admin";
              const replyCount = msg.replies?.length || 0;
              return (
                <button
                  key={msg._id}
                  onClick={() => handleSelect(msg)}
                  className={`w-full text-left p-3.5 transition-colors cursor-pointer block ${
                    isSelected
                      ? "bg-red-50 border-l-4 border-l-red-500"
                      : !msg.isRead
                      ? "bg-red-50/30 hover:bg-gray-50"
                      : "bg-white hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-red-100 text-red-700">
                        <ShieldCheck size={10} />
                        {roleLabel}
                      </span>
                      {msg.isPersonal && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <MessageSquare size={9} />
                          Personal{replyCount > 0 ? ` (${replyCount})` : ""}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-gray-400 inline-flex items-center gap-1">
                      {!msg.isRead && <span className="w-2 h-2 rounded-full bg-red-500" />}
                      {formatTimeAgo(msg.createdAt)}
                    </span>
                  </div>
                  <div
                    className={`text-sm truncate ${
                      !msg.isRead ? "font-bold text-gray-900" : "font-semibold text-gray-800"
                    }`}
                  >
                    {msg.subject}
                  </div>
                  <div className="text-xs text-gray-500 truncate mt-0.5">
                    {msg.senderName} — {msg.body}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Message Reader Pane */}
          <div className="md:col-span-7 p-5 flex flex-col justify-between bg-white max-h-[500px]">
            {activeMessage ? (
              <>
                <div className="flex-1 overflow-y-auto pr-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap pb-3 border-b border-gray-100">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-100 text-red-700">
                        <ShieldCheck size={12} />
                        {activeMessage.senderType === "developer" ? "Super Admin" : "Admin"}
                      </span>
                      <span className="text-sm font-semibold text-gray-800">
                        {activeMessage.senderName}
                      </span>
                      {activeMessage.isPersonal && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <MessageSquare size={11} />
                          Personal Message
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400 inline-flex items-center gap-1">
                      <Clock size={12} />
                      {formatFullDate(activeMessage.createdAt)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 mt-4">
                    {activeMessage.subject}
                  </h3>

                  {/* Conversation Thread */}
                  <div className="mt-3 space-y-3">
                    <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-50/90 border border-gray-200 rounded-xl p-4">
                      {activeMessage.body}
                    </div>

                    {activeMessage.isPersonal &&
                      (activeMessage.replies || []).map((rep) => {
                        const isMe = rep.senderType === "user";
                        const repRole =
                          rep.senderType === "developer"
                            ? "Super Admin"
                            : rep.senderType === "admin"
                            ? "Admin"
                            : "You";
                        return (
                          <div
                            key={rep._id}
                            className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                          >
                            <div
                              className={`max-w-[85%] rounded-xl px-4 py-2.5 text-sm shadow-xs border ${
                                isMe
                                  ? "bg-red-500 text-white border-red-500"
                                  : "bg-gray-50 text-gray-800 border-gray-200"
                              }`}
                            >
                              <div
                                className={`text-[11px] font-semibold mb-1 flex items-center gap-2 ${
                                  isMe ? "text-red-100" : "text-gray-500"
                                }`}
                              >
                                <span>
                                  {isMe ? "You" : `${repRole}: ${rep.senderName}`}
                                </span>
                                <span className="font-normal opacity-80">
                                  {formatTimeAgo(rep.createdAt)}
                                </span>
                              </div>
                              <p className="whitespace-pre-wrap leading-relaxed">{rep.body}</p>
                            </div>
                          </div>
                        );
                      })}
                    <div ref={threadEndRef} />
                  </div>
                </div>

                {/* Reply Composer (Personal Messages Only) */}
                {activeMessage.isPersonal ? (
                  <form
                    onSubmit={handleReplySubmit}
                    className="mt-4 pt-3 border-t border-gray-100 flex items-end gap-2"
                  >
                    <textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleReplySubmit(e);
                        }
                      }}
                      rows={2}
                      placeholder="Write a real-time reply... (Enter to send, Shift+Enter for new line)"
                      className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-500 resize-none"
                    />
                    <button
                      type="submit"
                      disabled={replying || !replyText.trim()}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-red-500 hover:bg-red-600 text-white text-xs font-semibold rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      <Send size={14} />
                      {replying ? "Sending..." : "Reply"}
                    </button>
                  </form>
                ) : (
                  !activeMessage.isRead &&
                  onMarkRead && (
                    <div className="mt-4 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => onMarkRead(activeMessage._id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg transition-colors cursor-pointer"
                      >
                        <CheckCheck size={14} />
                        Mark as read
                      </button>
                    </div>
                  )
                )}
              </>
            ) : null}
          </div>
        </div>
      )}
        </>
      )}
    </div>
  );
}

export default UserMessagesView;
