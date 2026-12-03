import React from "react";
import { Mail, ChevronRight, ShieldCheck, MessageSquare } from "lucide-react";

function AdminMessagesBanner({ messages = [], onOpenMessages }) {
  if (!messages || messages.length === 0) return null;

  const unreadMessages = messages.filter((m) => !m.isRead);
  const latestPersonal = messages.find((m) => m.isPersonal);
  const baseList = (unreadMessages.length > 0 ? unreadMessages : messages).slice(0, 2);
  const previewList =
    latestPersonal && !baseList.some((m) => m._id === latestPersonal._id)
      ? [latestPersonal, ...baseList].slice(0, 2)
      : baseList;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-red-100 overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="bg-gradient-to-r from-red-600 to-red-500 py-2.5 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2 text-white">
          <Mail size={18} />
          <span className="font-bold text-sm">Messages for You</span>
          {unreadMessages.length > 0 && (
            <span className="px-2 py-0.5 text-[11px] font-bold bg-white text-red-600 rounded-full">
              {unreadMessages.length} new
            </span>
          )}
        </div>
        <button
          onClick={onOpenMessages}
          className="text-xs font-semibold text-white hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          Open Inbox ({messages.length})
          <ChevronRight size={14} />
        </button>
      </div>

      <div className="divide-y divide-gray-100">
        {previewList.map((msg) => {
          const roleLabel = msg.senderType === "developer" ? "Super Admin" : "Admin";
          return (
            <div
              key={msg._id}
              onClick={onOpenMessages}
              className="p-4 cursor-pointer hover:bg-red-50/30 transition-colors"
            >
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                {!msg.isRead && (
                  <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                )}
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-700 border border-red-200">
                  <ShieldCheck size={11} />
                  {roleLabel}: {msg.senderName}
                </span>
                {msg.isPersonal && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <MessageSquare size={10} />
                    Personal
                  </span>
                )}
                <span className="text-xs text-gray-400 ml-auto">
                  {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : ""}
                </span>
              </div>
              <h4 className="text-sm font-bold text-gray-900">{msg.subject}</h4>
              <p className="text-xs text-gray-600 mt-1 line-clamp-2">{msg.body}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default AdminMessagesBanner;
