let _speakingUtterance: SpeechSynthesisUtterance | null = null;

export function speakText(text: string, onEnd?: () => void) {
  try {
    if (!("speechSynthesis" in window)) return false;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\n/g, " ... "));
    u.rate = 0.85;
    u.pitch = 0.95;
    u.volume = 1;
    const english = window.speechSynthesis.getVoices().filter((v) => v.lang?.startsWith("en"));
    const preferred = english.find((v) => /\b(male|david|daniel|alex)\b/i.test(v.name)) || english[0];
    if (preferred) u.voice = preferred;
    if (onEnd) {
      u.onend = onEnd;
      u.onerror = onEnd;
    }
    _speakingUtterance = u;
    window.speechSynthesis.speak(u);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking() {
  try {
    window.speechSynthesis.cancel();
  } catch {}
}
