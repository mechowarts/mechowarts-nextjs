let audio: AudioContext | undefined;

/** Call from a click, so the browser allows sound when the timer ends. */
export function prepareChime() {
  try {
    audio ??= new AudioContext();
    void audio.resume();
  } catch {
    // No audio support. The page and notification still show the result.
  }
}

export function playChime() {
  if (audio?.state !== "running") return;
  for (const [index, frequency] of [659.25, 880].entries()) {
    const start = audio.currentTime + index * 0.22;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(0.18, start + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.7);
    tone.connect(volume).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.75);
  }
}
