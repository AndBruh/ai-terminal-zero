// Web Audio API Synthesizer for Terminal Effects

let audioCtx = null;

function getContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playBeep(frequency = 800, type = 'square', duration = 0.05, volume = 0.05) {
  try {
    const ctx = getContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    // Ignore audio errors (e.g. if autoplay policy blocked it)
    console.warn("Audio play failed:", e);
  }
}

export function playBootSequenceBeeps() {
  // Rapid random high-tech beeps
  const interval = setInterval(() => {
    const freq = 1000 + Math.random() * 2000;
    playBeep(freq, 'sine', 0.03, 0.02);
  }, 40);
  
  return () => clearInterval(interval); // Return cleanup function
}

export function playSuccessSound() {
  try {
    const ctx = getContext();
    const t = ctx.currentTime;
    
    // Play a nice futuristic chord (e.g., C major 7th or similar high synth)
    const freqs = [523.25, 659.25, 783.99, 987.77]; // C5, E5, G5, B5
    
    freqs.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      // Stagger the notes slightly
      const startDelay = i * 0.05;
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(0.1, t + startDelay + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, t + startDelay + 1.5);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(t + startDelay);
      osc.stop(t + startDelay + 1.5);
    });
  } catch (e) {
    console.warn("Success sound failed:", e);
  }
}

export function playNotificationSound(type = 'system') {
  try {
    const ctx = getContext();
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (type === 'alert') {
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(880, t);
      osc.frequency.exponentialRampToValueAtTime(440, t + 0.1);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    } else {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, t);
      osc.frequency.exponentialRampToValueAtTime(1600, t + 0.1);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    }

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(t + 0.3);
  } catch (e) {
    console.warn("Notification sound failed:", e);
  }
}

