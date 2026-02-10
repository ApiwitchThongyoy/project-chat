"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Msg = {
  id: string;
  role: "user" | "assistant";
  text: string;
  ts: number;
};

function uuid() {
  return crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function Page() {
  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: uuid(),
      role: "assistant",
      text: "สวัสดีครับ พิมพ์ข้อความเพื่อเริ่มแชทได้เลย",
      ts: Date.now(),
    },
  ]);
  const currentUser = {
    id: "U-001",
    name: "Somchai",
  };
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSessionId(uuid());
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  const canSend = useMemo(() => text.trim().length > 0 && !busy && sessionId, [text, busy, sessionId]);

  async function send() {
    const userText = text.trim();
    if (!userText || busy) return;

    setText("");
    setBusy(true);

    const userMsg: Msg = { id: uuid(), role: "user", text: userText, ts: Date.now() };
    setMessages((m) => [...m, userMsg]);

    const typingId = uuid();
    setMessages((m) => [
      ...m,
      { id: typingId, role: "assistant", text: "กำลังตอบ...", ts: Date.now() },
    ]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          user_id: currentUser.id,
          customer_name: currentUser.name,
          message: userText,
        }),
      });

      const data = await res.json().catch(() => ({}));

      let reply: string =
        typeof data?.reply === "string" && data.reply.trim() !== ""
          ? data.reply
          : "ขอโทษครับ ระบบไม่สามารถตอบได้ในขณะนี้";

      if (reply.includes("{{$json") || reply.includes("={{$json")) {
        reply = "ขอโทษครับ ระบบตอบกลับผิดรูปแบบ (ตรวจสอบ n8n response)";
      }

      if (typeof data?.session_id === "string" && data.session_id.trim() !== "") {
        setSessionId(data.session_id);
      }

      setMessages((m) =>
        m.map((x) => (x.id === typingId ? { ...x, text: reply, ts: Date.now() } : x))
      );
    } catch (e) {
      setMessages((m) =>
        m.map((x) =>
          x.id === typingId
            ? { ...x, text: "เกิดข้อผิดพลาดในการเชื่อมต่อ", ts: Date.now() }
            : x
        )
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Header */}
        <div className="mb-6 text-center">
          <div className="inline-flex items-center gap-3 rounded-2xl bg-white px-6 py-3 shadow-lg shadow-indigo-100">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600">
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <div className="text-left">
              <h1 className="text-xl font-bold text-gray-800">AI Chat Assistant</h1>
              <p className="text-xs text-gray-500">Powered by Gemini AI</p>
            </div>
          </div>
        </div>

        {/* Chat Container */}
        <div className="overflow-hidden rounded-3xl bg-white shadow-2xl shadow-indigo-200/50">
          {/* Messages Area */}
          <div className="h-[600px] overflow-y-auto bg-gradient-to-b from-gray-50 to-white p-6">
            <div className="space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                >
                  <div className={`flex max-w-[80%] gap-3 ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                    {/* Avatar */}
                    <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                      m.role === "user" 
                        ? "bg-gradient-to-br from-purple-500 to-pink-500" 
                        : "bg-gradient-to-br from-blue-500 to-indigo-600"
                    } shadow-lg`}>
                      {m.role === "user" ? (
                        <svg className="h-5 w-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                      )}
                    </div>

                    {/* Message Bubble */}
                    <div className="flex flex-col gap-1">
                      <div className={`rounded-2xl px-5 py-3 shadow-md ${
                        m.role === "user"
                          ? "bg-gradient-to-br from-purple-500 to-pink-500 text-white"
                          : "bg-white border border-gray-200 text-gray-800"
                      }`}>
                        <div className="whitespace-pre-wrap text-[15px] leading-relaxed">
                          {m.text}
                        </div>
                      </div>
                      <div className={`px-2 text-xs text-gray-400 ${m.role === "user" ? "text-right" : "text-left"}`}>
                        {new Date(m.ts).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {busy && (
                <div className="flex justify-start">
                  <div className="flex gap-3">
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg">
                      <svg className="h-5 w-5 animate-pulse text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                      </svg>
                    </div>
                    <div className="flex items-center gap-1 rounded-2xl border border-gray-200 bg-white px-5 py-3 shadow-md">
                      <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.3s]"></div>
                      <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400 [animation-delay:-0.15s]"></div>
                      <div className="h-2 w-2 animate-bounce rounded-full bg-gray-400"></div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </div>

          {/* Input Area */}
          <div className="border-t border-gray-200 bg-white p-4">
            <div className="flex items-end gap-3">
              <div className="relative flex-1">
                <textarea
                  className="w-full resize-none rounded-2xl border-2 border-gray-200 bg-gray-50 px-5 py-3 text-[15px] leading-relaxed text-gray-800 placeholder-gray-400 transition-all focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-100"
                  placeholder="พิมพ์ข้อความของคุณที่นี่..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      send();
                    }
                  }}
                  disabled={busy}
                  rows={1}
                  style={{ 
                    minHeight: '48px',
                    maxHeight: '120px',
                    height: 'auto'
                  }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = 'auto';
                    target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                  }}
                />
              </div>
              <button
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg shadow-indigo-200 transition-all hover:scale-105 hover:shadow-xl hover:shadow-indigo-300 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
                onClick={send}
                disabled={!canSend}
              >
                <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>

            {/* Session Info */}
            <div className="mt-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <div className="h-2 w-2 rounded-full bg-green-400"></div>
                <span>Connected</span>
              </div>
              <div className="text-xs text-gray-400">
                Session: <span className="font-mono text-gray-500">{sessionId.slice(0, 8)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 text-center text-xs text-gray-500">
          Press <kbd className="rounded bg-white px-2 py-1 font-mono shadow">Enter</kbd> to send • <kbd className="rounded bg-white px-2 py-1 font-mono shadow">Shift + Enter</kbd> for new line
        </div>
      </div>
    </main>
  );
}