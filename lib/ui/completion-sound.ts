/**
 * Short rising chime when a carousel finishes generating.
 * Prime it from the click that starts generation so the browser
 * still allows playback after the editor navigation.
 */

type AudioContextCtor = typeof AudioContext;

let ctx: AudioContext | null = null;

function audioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor = (window.AudioContext ||
    (window as Window & { webkitAudioContext?: AudioContextCtor }).webkitAudioContext) as
    | AudioContextCtor
    | undefined;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  return ctx;
}

/** Call synchronously inside the generate click, before any await. */
export function primeCompletionSound(): void {
  const audio = audioContext();
  if (!audio) return;
  void audio.resume().catch(() => undefined);
}

export function playCompletionSound(): void {
  const audio = audioContext();
  if (!audio) return;
  void audio.resume().then(() => {
    const now = audio.currentTime;
    const notes = [523.25, 659.25, 783.99];
    for (let index = 0; index < notes.length; index += 1) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "sine";
      osc.frequency.value = notes[index]!;
      const start = now + index * 0.07;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.07, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(start);
      osc.stop(start + 0.46);
    }
  }).catch(() => undefined);
}
