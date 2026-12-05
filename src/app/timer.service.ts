import { Injectable, computed, effect, signal } from '@angular/core';

export interface Timer {
  id: string;
  slug: string;
  title: string;
  label: string;
  endsAt: number;
}

const STORAGE_KEY = 'pomme-banane-minuteurs';
const RING_EVERY = 5000;
const RING_FOR = 2 * 60 * 1000;

/**
 * Minuteurs des recettes, enregistrés sur l'appareil.
 * Ils comptent à partir de leur heure de fin : un minuteur reste juste même si
 * le téléphone s'est mis en veille, mais il ne sonne qu'une fois l'application rouverte.
 */
@Injectable({ providedIn: 'root' })
export class TimerService {
  readonly timers = signal<Timer[]>(this.read());
  readonly now = signal(Date.now());

  /** Minuteurs terminés, en attente de « OK ». */
  readonly ringing = computed(() => this.timers().filter((timer) => timer.endsAt <= this.now()));

  /** Minuteurs qui tournent, du plus proche au plus lointain. */
  readonly running = computed(() =>
    this.timers()
      .filter((timer) => timer.endsAt > this.now())
      .sort((a, b) => a.endsAt - b.endsAt),
  );

  private audio: AudioContext | null = null;
  private lastRing = 0;

  constructor() {
    effect((onCleanup) => {
      if (!this.timers().length) return;
      const tick = setInterval(() => this.now.set(Date.now()), 1000);
      onCleanup(() => clearInterval(tick));
    });

    effect(() => {
      const ringing = this.ringing();
      const now = this.now();
      const recent = ringing.some((timer) => now - timer.endsAt < RING_FOR);
      if (recent && now - this.lastRing >= RING_EVERY) {
        this.lastRing = now;
        this.ring();
      }
    });
  }

  find(id: string): Timer | undefined {
    return this.timers().find((timer) => timer.id === id);
  }

  /** Secondes restantes, jamais négatives. */
  remaining(timer: Timer): number {
    return Math.max(0, Math.ceil((timer.endsAt - this.now()) / 1000));
  }

  start(timer: Omit<Timer, 'endsAt'>, seconds: number): void {
    this.unlockSound();
    const now = Date.now();
    this.now.set(now);
    this.save([...this.timers().filter((t) => t.id !== timer.id), { ...timer, endsAt: now + seconds * 1000 }]);
  }

  stop(id: string): void {
    this.save(this.timers().filter((timer) => timer.id !== id));
  }

  stopRecipe(slug: string): void {
    this.save(this.timers().filter((timer) => timer.slug !== slug));
  }

  /** Bip court et vibration, si le téléphone le permet. */
  private ring(): void {
    navigator.vibrate?.([300, 150, 300, 150, 300]);
    const audio = this.audio;
    if (!audio || audio.state !== 'running') return;
    [0, 0.35, 0.7].forEach((delay) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = 880;
      gain.gain.setValueAtTime(0.25, audio.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + delay + 0.25);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(audio.currentTime + delay);
      oscillator.stop(audio.currentTime + delay + 0.25);
    });
  }

  /** Les navigateurs n'autorisent le son qu'après un geste : on le prépare au lancement. */
  private unlockSound(): void {
    try {
      this.audio ??= new AudioContext();
      void this.audio.resume();
    } catch {
      this.audio = null;
    }
  }

  private read(): Timer[] {
    try {
      const data: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (!Array.isArray(data)) return [];
      return data.filter(
        (t): t is Timer =>
          typeof t?.id === 'string' &&
          typeof t.slug === 'string' &&
          typeof t.title === 'string' &&
          typeof t.label === 'string' &&
          typeof t.endsAt === 'number',
      );
    } catch {
      return [];
    }
  }

  private save(timers: Timer[]): void {
    this.timers.set(timers);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(timers));
    } catch {
      // Stockage indisponible : les minuteurs restent valables jusqu'à la fermeture.
    }
  }
}

/** « 4:05 » ou « 1:02:30 ». */
export function formatCountdown(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = String(seconds % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`;
}
