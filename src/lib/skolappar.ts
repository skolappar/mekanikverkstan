// Events for skolappar.org's kotten.js (loaded in index.html). Safe when the script is missing.
type SkolapparEvent = 'round_start' | 'round_done' | 'level' | 'hint' | 'sound_off';

export function skolapparEvent(name: SkolapparEvent, value?: number): void {
  try {
    const w = window as unknown as { skolappar?: { event?: (n: string, v?: number) => void } };
    if (value === undefined) w.skolappar?.event?.(name);
    else w.skolappar?.event?.(name, value);
  } catch {
    // never let the catalogue's script break the game
  }
}
