"use client";

import { useRef, useLayoutEffect } from "react";
import { ConversationDetail, Message } from "@/lib/types";
import EmptyState from "./EmptyState";

interface ConversationThreadProps {
  conversation: ConversationDetail;
}

function getSenderLabel(sender: Message["sender"]): string {
  switch (sender) {
    case "CUSTOMER":
      return "Customer";
    case "AI":
      return "AI";
    case "OPERATOR":
      return "Operator";
  }
}

function getSenderStyles(sender: Message["sender"]): {
  bubble: string;
  badge: string;
  align: string;
} {
  switch (sender) {
    case "CUSTOMER":
      return {
        bubble: "bg-gray-800/80 border border-gray-700/50 text-gray-200",
        badge: "text-gray-400",
        align: "self-start",
      };
    case "AI":
      return {
        bubble: "bg-indigo-950/60 border border-indigo-800/40 text-indigo-100",
        badge: "text-indigo-400",
        align: "self-end",
      };
    case "OPERATOR":
      return {
        bubble:
          "bg-emerald-950/60 border border-emerald-800/40 text-emerald-100",
        badge: "text-emerald-400",
        align: "self-end",
      };
  }
}

export default function ConversationThread({
  conversation,
}: ConversationThreadProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  // Scroll to bottom when messages change
  useLayoutEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [conversation.messages.length]);

  return (
    <div className="flex flex-col h-full">
      {/* Thread header */}
      <div className="px-4 py-3 border-b border-gray-800 bg-gray-900/60 shrink-0">
        <h3 className="text-sm font-bold text-white">
          {conversation.customer.name || conversation.customer.from}
        </h3>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-gray-500 font-mono">
            {conversation.customer.from}
          </span>
          {conversation.isTakenOver && (
            <span className="text-[10px] bg-amber-950/60 text-amber-400 border border-amber-800/50 px-1.5 py-0.5 rounded-full">
              Taken Over — AI disabled
            </span>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3 min-h-0">
        {conversation.messages.length === 0 && (
          <EmptyState
            title="No messages yet"
            description="This conversation is empty."
            icon="📝"
          />
        )}

        {conversation.messages.map((message) => {
          const styles = getSenderStyles(message.sender);
          return (
            <div key={message.id} className={`${styles.align} max-w-[75%]`}>
              <div
                className={`px-3 py-2 rounded-xl text-sm leading-relaxed ${styles.bubble}`}
              >
                <span
                  className={`block text-[10px] font-bold uppercase tracking-wider mb-1 ${styles.badge}`}
                >
                  {getSenderLabel(message.sender)}
                </span>
                {message.content}
              </div>
              <span className="block mt-0.5 text-[10px] text-gray-600">
                {new Date(message.createdAt).toLocaleTimeString()}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
