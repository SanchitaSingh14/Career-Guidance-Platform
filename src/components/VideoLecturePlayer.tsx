"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  FileText,
  Gauge,
  Lock,
  PlayCircle,
} from "lucide-react";
import type { Chapter, Course, Lecture } from "@/types";

interface Props {
  course: Course;
  chapters: Chapter[];
  hasFullAccess: boolean;
  initialProgressPercent: number;
}

export function VideoLecturePlayer({
  course,
  chapters: initialChapters,
  hasFullAccess,
  initialProgressPercent,
}: Props) {
  const [chapters, setChapters] = useState<Chapter[]>(initialChapters);
  const allLectures = chapters.flatMap((c) => c.lectures || []);
  const firstAccessible =
    allLectures.find((l) => !l.completed && (hasFullAccess || l.is_free_preview === 1)) ||
    allLectures[0];

  const [activeLecture, setActiveLecture] = useState<Lecture | undefined>(firstAccessible);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [progressPercent, setProgressPercent] = useState<number>(initialProgressPercent);
  const [savingMsg, setSavingMsg] = useState<string>("");
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastSavedRef = useRef<number>(0);

  const canWatchActive = Boolean(
    activeLecture && (hasFullAccess || activeLecture.is_free_preview === 1)
  );

  // Resume playback from saved timestamp when activeLecture changes
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !activeLecture) return;
    vid.playbackRate = playbackRate;
    const savedPos = activeLecture.last_position_seconds || 0;

    const onLoaded = () => {
      if (savedPos > 0 && savedPos < vid.duration - 2) {
        vid.currentTime = savedPos;
      }
      vid.playbackRate = playbackRate;
    };

    vid.addEventListener("loadedmetadata", onLoaded);
    return () => vid.removeEventListener("loadedmetadata", onLoaded);
  }, [activeLecture, playbackRate]);

  const saveProgress = async (lectureId: string, seconds: number, completed: boolean) => {
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lectureId, positionSeconds: seconds, completed }),
      });
      if (res.ok) {
        const data = await res.json();
        setProgressPercent(data.progressPercent ?? progressPercent);
        setChapters((prev) =>
          prev.map((ch) => ({
            ...ch,
            lectures: ch.lectures?.map((l) =>
              l.id === lectureId
                ? {
                    ...l,
                    last_position_seconds: seconds,
                    completed: completed || l.completed === 1 ? 1 : 0,
                  }
                : l
            ),
          }))
        );
        setSavingMsg(completed ? "Marked complete & progress saved" : "Timestamp saved");
        setTimeout(() => setSavingMsg(""), 2500);
      } else {
        setSavingMsg("Could not save progress");
        setTimeout(() => setSavingMsg(""), 3000);
      }
    } catch {
      setSavingMsg("Offline — progress not saved");
      setTimeout(() => setSavingMsg(""), 3000);
    }
  };

  const handleTimeUpdate = () => {
    const vid = videoRef.current;
    if (!vid || !activeLecture || !canWatchActive) return;
    const sec = Math.floor(vid.currentTime);
    if (Math.abs(sec - lastSavedRef.current) >= 5) {
      lastSavedRef.current = sec;
      saveProgress(activeLecture.id, sec, false);
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackRate(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left 8 cols: Video Player & Notes */}
      <div className="lg:col-span-8 space-y-5">
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#060B21] shadow-2xl">
          {canWatchActive && activeLecture ? (
            <video
              key={activeLecture.id}
              ref={videoRef}
              controls
              onTimeUpdate={handleTimeUpdate}
              onPause={() => {
                if (videoRef.current) {
                  saveProgress(activeLecture.id, Math.floor(videoRef.current.currentTime), false);
                }
              }}
              onEnded={() => {
                if (videoRef.current) {
                  saveProgress(activeLecture.id, Math.floor(videoRef.current.duration || 42), true);
                }
              }}
              className="aspect-video w-full bg-black"
              src={activeLecture.video_url}
            />
          ) : (
            <div className="aspect-video flex flex-col items-center justify-center p-8 text-center text-white bg-gradient-to-br from-[#0B1437] to-[#4C1D95]">
              <Lock className="h-12 w-12 text-amber-400 mb-3" />
              <h3 className="text-xl font-bold">Lecture Locked</h3>
              <p className="mt-2 max-w-md text-sm text-slate-300">
                Purchase this course to unlock all chapter-wise recorded lectures, resume tracking, and downloadable notes.
              </p>
              <a
                href={`/courses/${course.slug}`}
                className="mt-5 rounded-xl bg-amber-400 px-6 py-2.5 text-sm font-extrabold text-[#0B1437] hover:bg-amber-300"
              >
                Unlock Full Course (₹{course.price.toLocaleString("en-IN")})
              </a>
            </div>
          )}

          {/* Speed & Completion Bar */}
          {activeLecture && canWatchActive && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 bg-[#0B1437] px-5 py-3 text-white">
              <div className="flex items-center gap-2">
                <Gauge className="h-4 w-4 text-amber-400" />
                <span className="text-xs font-semibold text-slate-300">Speed:</span>
                {[0.5, 0.75, 1, 1.25, 1.5, 2].map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => handleSpeedChange(spd)}
                    className={`rounded-lg px-2 py-1 text-xs font-bold transition-colors ${
                      playbackRate === spd
                        ? "bg-[#7C3AED] text-white"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                {savingMsg && <span className="text-xs text-emerald-400">{savingMsg}</span>}
                <button
                  type="button"
                  onClick={() =>
                    saveProgress(
                      activeLecture.id,
                      Math.floor(videoRef.current?.currentTime || activeLecture.duration_seconds),
                      true
                    )
                  }
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold transition-colors ${
                    activeLecture.completed === 1
                      ? "bg-emerald-600 text-white"
                      : "bg-amber-400 text-[#0B1437] hover:bg-amber-300"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {activeLecture.completed === 1 ? "Completed" : "Mark as Completed"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Active Lecture Description & Study Notes */}
        {activeLecture && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-xl font-extrabold text-[#0B1437]">{activeLecture.title}</h1>
                <p className="mt-1 text-sm text-slate-600">{activeLecture.description}</p>
              </div>
              {canWatchActive && (
                <a
                  href={activeLecture.notes_file_url || `/api/resources/${activeLecture.id}/download`}
                  className="inline-flex items-center gap-2 rounded-xl border border-purple-200 bg-purple-50 px-4 py-2.5 text-xs font-bold text-[#5B21B6] hover:bg-purple-100"
                >
                  <Download className="h-4 w-4" />
                  Download Study Notes
                </a>
              )}
            </div>

            {activeLecture.notes_content && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#5B21B6] mb-2">
                  <FileText className="h-4 w-4" />
                  {activeLecture.notes_title || "Lecture Notes & Summary"}
                </div>
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
                  {activeLecture.notes_content}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right 4 cols: Progress + Chapter-wise Playlist */}
      <div className="lg:col-span-4 space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-sm font-bold text-[#0B1437] mb-2">
            <span>Course Learning Progress</span>
            <span className="text-[#5B21B6]">{progressPercent}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#5B21B6] to-emerald-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Resume automatically from where you stopped. Complete 100% to unlock your certificate.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
          <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
            <h2 className="text-sm font-extrabold text-[#0B1437]">Course Curriculum</h2>
          </div>

          <div className="divide-y divide-slate-200 max-h-[540px] overflow-y-auto">
            {chapters.map((chapter) => (
              <div key={chapter.id} className="p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7C3AED]">
                  {chapter.subject}
                </p>
                <h3 className="text-sm font-bold text-[#0B1437] mb-2.5">{chapter.title}</h3>
                <div className="space-y-1.5">
                  {chapter.lectures?.map((lec) => {
                    const isCurrent = activeLecture?.id === lec.id;
                    const unlocked = hasFullAccess || lec.is_free_preview === 1;
                    return (
                      <button
                        key={lec.id}
                        type="button"
                        onClick={() => setActiveLecture(lec)}
                        className={`flex w-full items-start gap-2.5 rounded-xl p-2.5 text-left text-xs transition-all ${
                          isCurrent
                            ? "bg-purple-50 border border-purple-300 text-[#5B21B6]"
                            : "hover:bg-slate-50 text-slate-700"
                        }`}
                      >
                        {lec.completed === 1 ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                        ) : unlocked ? (
                          <PlayCircle className="h-4 w-4 shrink-0 text-[#7C3AED] mt-0.5" />
                        ) : (
                          <Lock className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-semibold leading-snug">{lec.title}</p>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                            <span>{Math.ceil(lec.duration_seconds / 60)} min</span>
                            {lec.is_free_preview === 1 && !hasFullAccess && (
                              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                Free Preview
                              </span>
                            )}
                            {(lec.last_position_seconds || 0) > 2 && lec.completed !== 1 && (
                              <span className="text-[#7C3AED] font-semibold">
                                Resume {lec.last_position_seconds}s
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
