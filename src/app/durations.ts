/** Une durée trouvée dans le texte d'une étape. */
export interface Duration {
  label: string;
  seconds: number;
}

const DAY = 24 * 3600;

// « 1h30 », « 1 h 30 », ou un nombre (éventuellement « 5 à 10 ») suivi d'une unité.
const PATTERN =
  /(\d+)\s*h\s*(\d{2})(?![\d\p{L}])|(\d+(?:[.,]\d+)?)(?:\s*(?:à|-|–|ou)\s*\d+(?:[.,]\d+)?)?\s*(minutes?|min|mn|heures?|h|secondes?|sec)(?![\p{L}])/giu;

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h) return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`;
  if (m) return s ? `${m} min ${s} s` : `${m} min`;
  return `${s} s`;
}

/**
 * Trouve les durées d'une étape, par exemple « cuire 25 min ».
 * Pour un intervalle comme « 5 à 10 min », le minuteur prend la plus courte,
 * pour vérifier la cuisson à temps.
 */
export function findDurations(html: string): Duration[] {
  const text = html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;| /g, ' ');
  const found = new Map<number, Duration>();

  for (const match of text.matchAll(PATTERN)) {
    let seconds: number;
    if (match[1]) {
      seconds = Number(match[1]) * 3600 + Number(match[2]) * 60;
    } else {
      const value = Number(match[3].replace(',', '.'));
      const unit = match[4].toLowerCase();
      const factor = unit.startsWith('h') ? 3600 : unit.startsWith('s') ? 1 : 60;
      seconds = Math.round(value * factor);
    }
    if (seconds > 0 && seconds <= DAY) found.set(seconds, { label: formatDuration(seconds), seconds });
  }
  return [...found.values()];
}
