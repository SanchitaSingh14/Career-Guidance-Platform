"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Hand,
  HelpCircle,
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  Presentation,
  Radio,
  Send,
  StopCircle,
  Users,
  Video,
  VideoOff,
} from "lucide-react";
import type { LiveClass, User } from "@/types";

interface LiveMessage {
  id: string;
  user_id: string;
  user_name: string;
  user_role: string;
  message: string;
  type: "chat" | "qa";
  is_answered: number;
  answer_text: string;
  created_at: string;
}

interface AttendanceRow {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  user_role: string;
  joined_at: string;
  last_seen_at: string;
  duration_seconds: number;
}

interface Props {
  liveClass: LiveClass;
  currentUser: User;
  isStaff: boolean;
  initialMessages: LiveMessage[];
  initialAttendance: AttendanceRow[];
}

function getIceServers(): RTCIceServer[] {
  if (typeof process !== "undefined" && process.env.NEXT_PUBLIC_ICE_SERVERS) {
    try {
      return JSON.parse(process.env.NEXT_PUBLIC_ICE_SERVERS);
    } catch {
      // fallback
    }
  }
  return [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
}

export function LiveClassroomClient({
  liveClass: initialLiveClass,
  currentUser,
  isStaff,
  initialMessages,
  initialAttendance,
}: Props) {
  const [liveClass, setLiveClass] = useState<LiveClass>(initialLiveClass);
  const [messages, setMessages] = useState<LiveMessage[]>(initialMessages);
  const [attendance, setAttendance] = useState<AttendanceRow[]>(initialAttendance);
  const [activeTab, setActiveTab] = useState<"chat" | "qa" | "attendance">("chat");
  const [chatInput, setChatInput] = useState("");
  const [qaInput, setQaInput] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [raisedHands, setRaisedHands] = useState<string[]>([]);

  // WebRTC Media & Peer State
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const [joinedRoom, setJoinedRoom] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [remoteConnected, setRemoteConnected] = useState(false);
  const [rtcStatus, setRtcStatus] = useState("Ready to connect via WebRTC");
  const [slidePage, setSlidePage] = useState(1);

  const sendSignal = useCallback(
    async (
      signalType: "join" | "leave" | "offer" | "answer" | "ice" | "hand-raise" | "screen-state",
      payload?: unknown,
      toId?: string
    ) => {
      await fetch(`/api/live/${liveClass.id}/signal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signalType, payload, toId }),
      });
    },
    [liveClass.id]
  );

  // Create RTCPeerConnection for a target peer
  const createPeerConnection = useCallback(
    (peerId: string) => {
      const existing = peersRef.current.get(peerId);
      if (existing) existing.close();

      const pc = new RTCPeerConnection({ iceServers: getIceServers() });

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!);
        });
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendSignal("ice", event.candidate, peerId);
        }
      };

      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (remoteVideoRef.current && stream) {
          remoteVideoRef.current.srcObject = stream;
          setRemoteConnected(true);
          setRtcStatus("Connected to live WebRTC media stream");
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "connected") {
          setRtcStatus("WebRTC Peer Connection Active");
        } else if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
          setRemoteConnected(false);
          setRtcStatus("Waiting for instructor stream...");
        }
      };

      peersRef.current.set(peerId, pc);
      return pc;
    },
    [sendSignal]
  );

  // Create a live presentation canvas stream fallback if no physical camera is available
  const createPresentationStream = useCallback(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext("2d");

    const drawSlide = () => {
      if (!ctx) return;
      ctx.fillStyle = "#0B1437";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#4C1D95";
      ctx.fillRect(0, 0, canvas.width, 84);
      ctx.fillStyle = "#F59E0B";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(`ASCENDPATH LIVE CLASSROOM  •  SLIDE ${slidePage}`, 48, 52);

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 44px sans-serif";
      ctx.fillText(liveClass.title.slice(0, 46), 60, 210);

      ctx.fillStyle = "#CBD5E1";
      ctx.font = "28px sans-serif";
      ctx.fillText(`Instructor: ${liveClass.instructor_name || "Faculty"}`, 60, 280);
      ctx.fillText(`Course: ${liveClass.course_title || ""}`, 60, 330);
      ctx.fillText(
        liveClass.presentation_url || "Interactive Live WebRTC Presentation Board",
        60,
        400
      );

      ctx.fillStyle = "#7C3AED";
      ctx.fillRect(60, 470, 360, 8);
      ctx.fillStyle = "#94A3B8";
      ctx.font = "22px sans-serif";
      ctx.fillText(`Live Timestamp: ${new Date().toLocaleTimeString("en-IN")}`, 60, 560);
    };

    drawSlide();
    const timer = window.setInterval(drawSlide, 1000);
    const stream = canvas.captureStream(10);
    stream.getTracks()[0].addEventListener("ended", () => window.clearInterval(timer));
    return stream;
  }, [liveClass.course_title, liveClass.instructor_name, liveClass.presentation_url, liveClass.title, slidePage]);

  // Attach local stream to local preview & existing peers
  const attachLocalStream = useCallback((stream: MediaStream) => {
    localStreamRef.current = stream;
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = stream;
    }
    peersRef.current.forEach((pc) => {
      const senders = pc.getSenders();
      stream.getTracks().forEach((track) => {
        const match = senders.find((s) => s.track?.kind === track.kind);
        if (match) {
          match.replaceTrack(track);
        } else {
          pc.addTrack(track, stream);
        }
      });
    });
  }, []);

  // Instructor: Start camera + mic (with presentation canvas fallback if no hardware cam)
  const startInstructorBroadcast = async () => {
    try {
      const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      attachLocalStream(media);
      setCameraOn(true);
      setMicOn(true);
      setRtcStatus("Broadcasting live camera & audio via WebRTC");
    } catch {
      const fallback = createPresentationStream();
      attachLocalStream(fallback);
      setCameraOn(true);
      setRtcStatus("No webcam detected — streaming live Presentation Board via WebRTC");
    }

    if (liveClass.status !== "live") {
      await fetch(`/api/live/${liveClass.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "live" }),
      });
      setLiveClass((prev) => ({ ...prev, status: "live" }));
    }
    setJoinedRoom(true);
    await sendSignal("join");
  };

  // Instructor: Share Screen / Presentation
  const toggleScreenShare = async () => {
    if (screenSharing) {
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      setScreenSharing(false);
      await startInstructorBroadcast();
      return;
    }
    try {
      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: true,
      });
      attachLocalStream(displayStream);
      setScreenSharing(true);
      setCameraOn(true);
      setRtcStatus("Sharing screen & presentation via WebRTC");
      displayStream.getVideoTracks()[0].onended = () => {
        setScreenSharing(false);
        setRtcStatus("Screen share stopped");
      };
      await sendSignal("screen-state", { sharing: true });
    } catch {
      setRtcStatus("Screen sharing permission cancelled");
    }
  };

  // Student (or Staff): Join room & establish WebRTC connection
  const joinClassroom = async () => {
    setJoinedRoom(true);
    setRtcStatus("Joined classroom — signaling instructor via WebRTC...");
    await fetch(`/api/live/${liveClass.id}/attendance`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ incrementSeconds: 0 }),
    });
    await sendSignal("join");
  };

  const endLiveSession = async () => {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    peersRef.current.forEach((pc) => pc.close());
    peersRef.current.clear();
    await fetch(`/api/live/${liveClass.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ended" }),
    });
    setLiveClass((prev) => ({ ...prev, status: "ended" }));
    setJoinedRoom(false);
    setCameraOn(false);
    setScreenSharing(false);
    setRtcStatus("Live class ended");
  };

  // SSE subscription for real-time signaling, chat, Q&A, and status updates
  useEffect(() => {
    const es = new EventSource(`/api/live/${liveClass.id}/stream`);

    es.onmessage = async (evt) => {
      try {
        const event = JSON.parse(evt.data);
        if (event.type === "message") {
          setMessages((prev) => {
            if (prev.some((m) => m.id === event.data.id)) return prev;
            return [...prev, event.data];
          });
        } else if (event.type === "qa_answered") {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === event.data.id
                ? { ...m, is_answered: 1, answer_text: event.data.answer_text }
                : m
            )
          );
        } else if (event.type === "status") {
          setLiveClass((prev) => ({ ...prev, status: event.data.status }));
        } else if (event.type === "signal") {
          const sig = event.data;
          if (sig.fromId === currentUser.id) return;

          if (sig.signalType === "hand-raise") {
            setRaisedHands((prev) =>
              prev.includes(sig.fromName) ? prev : [...prev, sig.fromName]
            );
          }

          // Instructor responds to student join with a WebRTC offer
          if (sig.signalType === "join" && isStaff && localStreamRef.current) {
            const pc = createPeerConnection(sig.fromId);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            await sendSignal("offer", offer, sig.fromId);
          }

          // Student receives WebRTC offer -> creates & sends answer
          if (sig.signalType === "offer" && sig.payload) {
            const pc = createPeerConnection(sig.fromId);
            await pc.setRemoteDescription(new RTCSessionDescription(sig.payload));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            await sendSignal("answer", answer, sig.fromId);
          }

          // Peer receives answer
          if (sig.signalType === "answer" && sig.payload) {
            const pc = peersRef.current.get(sig.fromId);
            if (pc) {
              await pc.setRemoteDescription(new RTCSessionDescription(sig.payload));
            }
          }

          // Peer receives ICE candidate
          if (sig.signalType === "ice" && sig.payload) {
            const pc = peersRef.current.get(sig.fromId);
            if (pc) {
              await pc.addIceCandidate(new RTCIceCandidate(sig.payload));
            }
          }
        }
      } catch {
        // ignore malformed event
      }
    };

    return () => {
      es.close();
    };
  }, [createPeerConnection, currentUser.id, isStaff, liveClass.id, sendSignal]);

  // Attendance heartbeat every 15s while inside room
  useEffect(() => {
    if (!joinedRoom) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/live/${liveClass.id}/attendance`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ incrementSeconds: 15 }),
        });
        if (res.ok) {
          const data = await res.json();
          setAttendance(data.attendance || []);
        }
      } catch (err) {
        console.error("Attendance heartbeat failed:", err);
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [joinedRoom, liveClass.id]);

  // Cleanup WebRTC on unmount
  useEffect(() => {
    return () => {
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      peersRef.current.forEach((pc) => pc.close());
    };
  }, []);

  const toggleMic = () => {
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !micOn;
    });
    setMicOn(!micOn);
  };

  const toggleCam = () => {
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !cameraOn;
    });
    setCameraOn(!cameraOn);
  };

  const sendMessage = async (type: "chat" | "qa") => {
    const text = type === "chat" ? chatInput.trim() : qaInput.trim();
    if (!text) return;
    if (type === "chat") setChatInput("");
    else setQaInput("");

    await fetch(`/api/live/${liveClass.id}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: text, type }),
    });
  };

  const submitAnswer = async (messageId: string) => {
    const answerText = (replyDrafts[messageId] || "").trim();
    if (!answerText) return;
    await fetch(`/api/live/${liveClass.id}/messages`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId, answerText }),
    });
    setReplyDrafts((prev) => ({ ...prev, [messageId]: "" }));
  };

  const chatMessages = messages.filter((m) => m.type === "chat");
  const qaMessages = messages.filter((m) => m.type === "qa");

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 8 cols: WebRTC Video Stage & Controls */}
      <div className="lg:col-span-8 space-y-4">
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#060B21] shadow-2xl">
          {/* Top Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-[#0B1437] px-5 py-3 text-white">
            <div className="flex items-center gap-3">
              {liveClass.status === "live" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                  <span className="h-2 w-2 rounded-full bg-white live-dot" />
                  LIVE NOW
                </span>
              ) : liveClass.status === "scheduled" ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
                  SCHEDULED
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-700 px-3 py-1 text-xs font-bold text-slate-300">
                  ENDED
                </span>
              )}
              <span className="text-xs font-mono text-slate-400">Room: {liveClass.room_code}</span>
            </div>
            <div className="text-xs font-semibold text-purple-300">{rtcStatus}</div>
          </div>

          {/* Video Viewport */}
          <div className="relative aspect-video w-full bg-[#060B21] flex items-center justify-center">
            {isStaff ? (
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className={`h-full w-full object-contain ${cameraOn ? "block" : "hidden"}`}
              />
            ) : (
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={`h-full w-full object-contain ${remoteConnected ? "block" : "hidden"}`}
              />
            )}

            {/* Interactive WebRTC Stage Waiting / Presentation Overlay */}
            {((isStaff && !cameraOn) || (!isStaff && !remoteConnected)) && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0B1437] via-[#1E1B4B] to-[#3B0764]">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-amber-400 backdrop-blur-md">
                  <Radio className="h-8 w-8" />
                </div>
                <h2 className="max-w-xl text-xl sm:text-2xl font-extrabold text-white">
                  {liveClass.title}
                </h2>
                <p className="mt-2 max-w-lg text-sm text-slate-300">
                  {isStaff
                    ? "Click 'Start Live Broadcast' or 'Share Screen' below to publish your live WebRTC video & audio stream to enrolled students."
                    : joinedRoom
                    ? "Connected to WebRTC signaling room. Waiting for the instructor to start camera or screen broadcast..."
                    : "Click 'Join Live Classroom' to connect via WebRTC and mark your live attendance."}
                </p>

                {liveClass.presentation_url && (
                  <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-purple-400/30 bg-purple-950/60 px-4 py-2 text-xs font-semibold text-purple-200">
                    <Presentation className="h-4 w-4 text-amber-300" />
                    {liveClass.presentation_url} (Slide {slidePage})
                  </div>
                )}

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  {isStaff ? (
                    <button
                      type="button"
                      onClick={startInstructorBroadcast}
                      className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-3 text-sm font-bold text-white shadow-lg hover:bg-rose-700"
                    >
                      <Video className="h-4 w-4" />
                      Start Live Broadcast
                    </button>
                  ) : (
                    !joinedRoom && (
                      <button
                        type="button"
                        onClick={joinClassroom}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg hover:opacity-95"
                      >
                        <Radio className="h-4 w-4 text-amber-300" />
                        Join Live Classroom
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#0B1437] px-5 py-3.5 text-white">
            <div className="flex flex-wrap items-center gap-2">
              {isStaff ? (
                <>
                  <button
                    type="button"
                    onClick={cameraOn ? toggleCam : startInstructorBroadcast}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                      cameraOn ? "bg-slate-700 text-white" : "bg-purple-600 text-white"
                    }`}
                  >
                    {cameraOn ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                    {cameraOn ? "Camera On" : "Start Camera"}
                  </button>
                  <button
                    type="button"
                    onClick={toggleMic}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                      micOn ? "bg-slate-700 text-white" : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                    {micOn ? "Mic On" : "Mic Muted"}
                  </button>
                  <button
                    type="button"
                    onClick={toggleScreenShare}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold ${
                      screenSharing ? "bg-amber-500 text-[#0B1437]" : "bg-indigo-600 text-white"
                    }`}
                  >
                    <MonitorUp className="h-4 w-4" />
                    {screenSharing ? "Stop Screen Share" : "Share Screen / Slides"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlidePage((p) => (p >= 5 ? 1 : p + 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-bold text-amber-300 hover:bg-slate-700"
                  >
                    <Presentation className="h-4 w-4" />
                    Next Slide ({slidePage}/5)
                  </button>
                  {liveClass.status !== "ended" && (
                    <button
                      type="button"
                      onClick={endLiveSession}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-rose-700"
                    >
                      <StopCircle className="h-4 w-4" />
                      End Class
                    </button>
                  )}
                </>
              ) : (
                <>
                  {!joinedRoom ? (
                    <button
                      type="button"
                      onClick={joinClassroom}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white"
                    >
                      <Radio className="h-4 w-4" />
                      Connect Audio & Video
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/20 px-3 py-2 text-xs font-bold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Attendance Active
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => sendSignal("hand-raise")}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-[#0B1437] hover:bg-amber-400"
                  >
                    <Hand className="h-4 w-4" />
                    Raise Hand
                  </button>
                </>
              )}
            </div>

            <div className="text-xs text-slate-400">
              {attendance.length} attendee{attendance.length === 1 ? "" : "s"} recorded
            </div>
          </div>
        </div>

        {/* Instructor & Class Metadata Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={
                  liveClass.instructor_avatar ||
                  `/api/media/avatar?name=${encodeURIComponent(liveClass.instructor_name || "AP")}`
                }
                alt={liveClass.instructor_name || "Instructor"}
                className="h-12 w-12 rounded-full object-cover border border-purple-200"
              />
              <div>
                <h1 className="text-lg font-extrabold text-[#0B1437]">{liveClass.title}</h1>
                <p className="text-xs text-slate-600">
                  Instructor:{" "}
                  <span className="font-bold text-[#5B21B6]">{liveClass.instructor_name}</span> •{" "}
                  {liveClass.duration_minutes} mins • Course: {liveClass.course_title}
                </p>
              </div>
            </div>
            {raisedHands.length > 0 && (
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-1.5 text-xs font-bold text-amber-800">
                ✋ Raised Hands: {raisedHands.join(", ")}
              </div>
            )}
          </div>
          <p className="mt-3 text-sm text-slate-600">{liveClass.description}</p>
        </div>
      </div>

      {/* Right 4 cols: Real-time Chat, Q&A, Attendance */}
      <div className="lg:col-span-4 flex flex-col h-[640px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50">
          {[
            { id: "chat" as const, label: `Chat (${chatMessages.length})`, icon: MessageSquare },
            { id: "qa" as const, label: `Q&A (${qaMessages.length})`, icon: HelpCircle },
            { id: "attendance" as const, label: `Joined (${attendance.length})`, icon: Users },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center justify-center gap-1.5 py-3.5 text-xs font-bold transition-colors ${
                activeTab === t.id
                  ? "border-b-2 border-[#5B21B6] bg-white text-[#5B21B6]"
                  : "text-slate-600 hover:text-[#0B1437]"
              }`}
            >
              <t.icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          ))}
        </div>

        {/* Chat Tab */}
        {activeTab === "chat" && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl p-3 text-xs ${
                    msg.user_role === "instructor" || msg.user_role === "admin"
                      ? "bg-purple-50 border border-purple-200"
                      : "bg-slate-50 border border-slate-100"
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-[#0B1437]">
                      {msg.user_name}
                      {(msg.user_role === "instructor" || msg.user_role === "admin") && (
                        <span className="ml-1.5 rounded bg-[#5B21B6] px-1.5 py-0.5 text-[10px] text-white">
                          FACULTY
                        </span>
                      )}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(msg.created_at).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{msg.message}</p>
                </div>
              ))}
              {chatMessages.length === 0 && (
                <p className="text-center text-xs text-slate-400 py-8">
                  No chat messages yet. Say hello!
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage("chat");
              }}
              className="border-t border-slate-200 p-3 flex gap-2"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Send a live message..."
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#5B21B6] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#5B21B6] px-3.5 py-2 text-white hover:bg-[#4C1D95]"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}

        {/* Q&A Tab */}
        {activeTab === "qa" && (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {qaMessages.map((q) => (
                <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#0B1437]">{q.user_name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        q.is_answered
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {q.is_answered ? "Answered" : "Pending"}
                    </span>
                  </div>
                  <p className="font-medium text-slate-800">{q.message}</p>
                  {q.answer_text && (
                    <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-900 border border-emerald-200">
                      <span className="font-bold">Faculty Answer: </span>
                      {q.answer_text}
                    </div>
                  )}
                  {isStaff && !q.is_answered && (
                    <div className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={replyDrafts[q.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Write official answer..."
                        className="flex-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => submitAnswer(q.id)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Reply
                      </button>
                    </div>
                  )}
                </div>
              ))}
              {qaMessages.length === 0 && (
                <p className="text-center text-xs text-slate-400 py-8">
                  Ask a subject doubt below for the instructor!
                </p>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage("qa");
              }}
              className="border-t border-slate-200 p-3 flex gap-2"
            >
              <input
                type="text"
                value={qaInput}
                onChange={(e) => setQaInput(e.target.value)}
                placeholder="Ask a doubt in Q&A..."
                className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#5B21B6] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#0B1437] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#5B21B6]"
              >
                Ask
              </button>
            </form>
          </>
        )}

        {/* Attendance Tab */}
        {activeTab === "attendance" && (
          <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
            {attendance.map((a) => (
              <div
                key={a.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-bold text-[#0B1437]">{a.user_name}</p>
                  <p className="text-[11px] text-slate-500 capitalize">{a.user_role}</p>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    Present
                  </span>
                  <p className="mt-0.5 text-[10px] text-slate-500">
                    {Math.max(1, Math.round(a.duration_seconds / 60))} min tracked
                  </p>
                </div>
              </div>
            ))}
            {attendance.length === 0 && (
              <p className="text-center text-xs text-slate-400 py-8">
                Attendance records appear as learners join the live room.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
