"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AsmrShort } from "@/data/shorts";
import { getDailyShortFor, getNextReleaseAt } from "@/lib/getDailyShort";

const RELEASE_HOUR = 13;

const formatDiff = (diffMs: number) => {
  if (diffMs <= 0) {
    return { hours: 0, minutes: 0, seconds: 0 };
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { hours, minutes, seconds };
};

const formatTimeValue = (value: number) => value.toString().padStart(2, "0");

export function DailyAgent() {
  const [currentShort, setCurrentShort] = useState<AsmrShort | null>(null);
  const [releaseKey, setReleaseKey] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [diffMs, setDiffMs] = useState(0);
  const [releaseLive, setReleaseLive] = useState(false);

  const computeReleaseState = useCallback(() => {
    const now = new Date();
    const todayRelease = new Date(now);
    todayRelease.setHours(RELEASE_HOUR, 0, 0, 0);
    const live = now >= todayRelease;
    const nextRelease = live ? getNextReleaseAt(now) : todayRelease;
    const diff = nextRelease.getTime() - now.getTime();
    const scheduleKey = getDailyShortFor(now).scheduleKey;

    return { live, diff, scheduleKey };
  }, []);

  const loadShort = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch("/api/daily-short", {
        cache: "no-store"
      });

      if (!res.ok) {
        throw new Error(`Failed to load daily short: ${res.status}`);
      }

      const data = (await res.json()) as {
        releaseDate: string;
        short: AsmrShort;
      };

      setCurrentShort(data.short);
      setReleaseKey(data.releaseDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to fetch daily drop");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const prime = computeReleaseState();
    setReleaseLive(prime.live);
    setDiffMs(prime.diff);
    if (prime.live && prime.scheduleKey !== releaseKey) {
      void loadShort();
    } else if (!prime.live && prime.scheduleKey !== releaseKey && !currentShort) {
      // Preload yesterday's short for immediate playback at release time
      void loadShort();
    }

    const interval = setInterval(() => {
      const next = computeReleaseState();
      setReleaseLive(next.live);
      setDiffMs(next.diff);
      if (next.live && next.scheduleKey !== releaseKey) {
        void loadShort();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [computeReleaseState, currentShort, loadShort, releaseKey]);

  const countdown = useMemo(() => formatDiff(diffMs), [diffMs]);

  return (
    <main>
      <h1>Daily ASMR Drops</h1>
      <p>
        Your autonomous calming agent curates a new, ad-free ASMR short every afternoon at 1:00 PM.
        Tune in daily for a minute of weightless serenity.
      </p>

      {releaseLive ? (
        <div className="status-ready">
          <span aria-hidden>🫧</span>
          Today&apos;s drop is ready.
        </div>
      ) : (
        <div className="countdown" role="timer" aria-live="polite">
          <span aria-hidden>🌙</span>
          Next drop in
          <strong>
            {formatTimeValue(countdown.hours)}:{formatTimeValue(countdown.minutes)}:{formatTimeValue(countdown.seconds)}
          </strong>
        </div>
      )}

      <section className="asmr-card" aria-live="polite">
        {isLoading && !currentShort && <p>Preparing your soundscape...</p>}
        {error && <p role="alert">{error}</p>}
        {currentShort && (
          <>
            <h2>{currentShort.title}</h2>
            <p>{currentShort.description}</p>
            <iframe
              className="video-embed"
              src={currentShort.source}
              title={currentShort.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
            <p>
              Duration: <strong>{currentShort.duration}</strong>
            </p>
          </>
        )}
      </section>

      <div className="timeline">
        <div className="timeline-item">
          <strong>Auto Curated</strong>
          <span>
            The agent rotates through handpicked ASMR shorts so you always receive a fresh sensation.
          </span>
        </div>
        <div className="timeline-item">
          <strong>Daily Rhythm</strong>
          <span>
            Every day at 1 PM local time, a new drop unlocks automatically, no subscriptions or logins needed.
          </span>
        </div>
        <div className="timeline-item">
          <strong>Mindful Minute</strong>
          <span>
            Each short runs under 65 seconds—designed for a quick reset in the middle of your day.
          </span>
        </div>
      </div>
    </main>
  );
}
