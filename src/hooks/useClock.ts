import { useEffect, useState } from 'react';

type ClockListener = (now: number) => void;

// Centralized 1-second clock service for all active trade countdowns & candle timers
class CentralizedClock {
  private listeners = new Set<ClockListener>();
  private intervalId: number | null = null;
  private now = Date.now();

  public getNow(): number {
    return this.now;
  }

  public subscribe(listener: ClockListener): () => void {
    this.listeners.add(listener);
    if (this.intervalId === null && typeof window !== 'undefined') {
      this.now = Date.now();
      this.intervalId = window.setInterval(() => {
        this.now = Date.now();
        for (const cb of this.listeners) {
          cb(this.now);
        }
      }, 1000);
    }
    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0 && this.intervalId !== null) {
        window.clearInterval(this.intervalId);
        this.intervalId = null;
      }
    };
  }
}

export const sharedClock = new CentralizedClock();

export function useSharedClock(enabled = true): number {
  const [now, setNow] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!enabled) return;
    setNow(Date.now());
    return sharedClock.subscribe(setNow);
  }, [enabled]);

  return now;
}
