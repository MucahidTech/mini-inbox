"use client";

import { useState } from "react";
import { operatorReply } from "@/lib/api";

interface ReplyBoxProps {
  conversationId: string;
  onReplySent: () => void;
}

export default function ReplyBox({
  conversationId,
  onReplySent,
}: ReplyBoxProps) {
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSend() {
    if (!text.trim() || isSending) return;

    setIsSending(true);
    try {
      await operatorReply(conversationId, text.trim());
      setText("");
      onReplySent();
    } catch (error) {
      console.error("Failed to send reply:", error);
      alert("Failed to send reply. Please try again.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex items-center gap-2 px-4 py-3 border-t border-gray-800 bg-gray-900/80 shrink-0">
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        placeholder="Type a reply..."
        className="flex-1 bg-gray-800/80 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all"
      />
      <button
        onClick={handleSend}
        disabled={!text.trim() || isSending}
        className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
          !text.trim() || isSending
            ? "bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700/50"
            : "bg-indigo-600 text-white hover:bg-indigo-500 active:bg-indigo-700 shadow-lg shadow-indigo-500/20 cursor-pointer"
        }`}
      >
        {isSending ? "Sending..." : "Send"}
      </button>
    </div>
  );
}
