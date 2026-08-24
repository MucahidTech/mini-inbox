"use client";

import { useState, useRef, useEffect } from "react";
import { sendTestMessage, SendMessageResult } from "@/lib/api";
import { useTenant } from "@/lib/TenantContext";

const CHANNELS = [
  { id: "whatsapp", label: "WhatsApp", prefix: "whatsapp" },
  { id: "instagram", label: "Instagram", prefix: "instagram" },
  { id: "webchat", label: "Web Chat", prefix: "webchat" },
];

interface TestMessagePanelProps {
  onMessageSent?: () => void;
}

/**
 * Floating test panel that simulates a customer sending a message.
 * This makes it easy to test the full flow without curl or Postman.
 */
export default function TestMessagePanel({
  onMessageSent,
}: TestMessagePanelProps) {
  const { tenants, selectedTenantId } = useTenant();
  const [isOpen, setIsOpen] = useState(false);
  const [tenantId, setTenantId] = useState("");
  const [channel, setChannel] = useState(CHANNELS[0]);
  const [from, setFrom] = useState("+966500000111");
  const [text, setText] = useState("");
  const [externalId, setExternalId] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [result, setResult] = useState<SendMessageResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const errorTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (resultTimeoutRef.current) clearTimeout(resultTimeoutRef.current);
      if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
    };
  }, []);

  function handleOpen() {
    // Default tenant to currently selected one
    if (selectedTenantId && !tenantId) {
      setTenantId(selectedTenantId);
    }
    // Generate a default externalId when opening
    if (!externalId) {
      setExternalId(
        `${channel.prefix}-${Date.now()}-${from.replace(/\D/g, "")}`,
      );
    }
    setIsOpen(true);
  }

  async function handleSend() {
    if (!tenantId || !from.trim() || !text.trim() || isSending) return;

    setIsSending(true);
    setError(null);
    setResult(null);

    try {
      const res = await sendTestMessage(tenantId, {
        externalId: externalId.trim(),
        from: from.trim(),
        text: text.trim(),
      });
      setResult(res);
      setText("");
      if (onMessageSent) {
        onMessageSent();
      }
      // Auto-dismiss after 3 seconds
      if (resultTimeoutRef.current) clearTimeout(resultTimeoutRef.current);
      resultTimeoutRef.current = setTimeout(() => {
        setResult(null);
      }, 3000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to send message";
      setError(msg);

      // Auto-dismiss error after 3 seconds
      if (errorTimeoutRef.current) clearTimeout(errorTimeoutRef.current);
      errorTimeoutRef.current = setTimeout(() => {
        setError(null);
      }, 3000);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      {/* Floating button */}
      <button
        onClick={() => (isOpen ? setIsOpen(false) : handleOpen())}
        className="fixed bottom-6 right-6 z-50 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-full shadow-2xl shadow-indigo-500/30 px-5 py-3 text-sm font-semibold transition-all cursor-pointer"
        title="Simulate customer message"
      >
        {isOpen ? "✕ Close" : "🧪 Test Message"}
      </button>

      {/* Floating panel */}
      {isOpen && (
        <div className="fixed bottom-20 right-6 z-50 w-96 bg-gray-900 border border-gray-700/60 rounded-xl shadow-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              Simulate Customer Message
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-500 hover:text-gray-300 cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Tenant selector */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Tenant (Business)
            </label>
            <select
              value={tenantId}
              onChange={(e) => setTenantId(e.target.value)}
              className="w-full bg-gray-800/80 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
            >
              <option value="" disabled>
                Select tenant...
              </option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Channel selector */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">Channel</label>
            <div className="flex gap-1">
              {CHANNELS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setChannel(c)}
                  className={`cursor-pointer flex-1 text-xs px-2 py-1.5 rounded-lg border transition-colors ${
                    channel.id === c.id
                      ? "bg-indigo-950/60 border-indigo-500/50 text-indigo-300"
                      : "bg-gray-800/60 border-gray-700/50 text-gray-400 hover:bg-gray-800"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* From field */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              Customer Phone (from)
            </label>
            <input
              type="text"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="+966500000000"
              className="w-full bg-gray-800/80 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          {/* Message text */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">Message</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a customer message..."
              rows={3}
              className="w-full bg-gray-800/80 border border-gray-700/60 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 resize-none"
            />
          </div>

          {/* External ID (auto-generated) */}
          <div>
            <label className="block text-xs text-gray-400 mb-1">
              External ID (auto-generated)
            </label>
            <input
              type="text"
              value={externalId}
              onChange={(e) => setExternalId(e.target.value)}
              placeholder="e.g., whatsapp-1234567890"
              className="w-full bg-gray-800/80 border border-gray-700/60 rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>

          {/* Send button */}
          <button
            onClick={handleSend}
            disabled={
              !tenantId ||
              !from.trim() ||
              !text.trim() ||
              !externalId.trim() ||
              isSending
            }
            className="w-full bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed text-white rounded-lg py-2 text-sm font-semibold transition-all cursor-pointer"
          >
            {isSending ? "Sending..." : "Send Message"}
          </button>

          {/* Result */}
          {result && (
            <div
              className={`rounded-lg p-3 text-xs space-y-1 border ${
                result.status === "duplicate"
                  ? "bg-amber-950/40 border-amber-800/50 text-amber-300"
                  : "bg-emerald-950/40 border-emerald-800/50 text-emerald-300"
              }`}
            >
              <p>
                {result.status === "duplicate"
                  ? "⚠️ Duplicate message — skipped"
                  : "✅ Message accepted"}
              </p>
              <p>
                AI Reply: {result.aiReplyStored ? "Stored" : "Skipped/No reply"}
              </p>
              <p className="font-mono text-[10px] opacity-70 truncate">
                conv: {result.conversationId}
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="bg-red-950/40 border border-red-800/50 rounded-lg p-3 text-xs text-red-300">
              {error}
            </div>
          )}
        </div>
      )}
    </>
  );
}
