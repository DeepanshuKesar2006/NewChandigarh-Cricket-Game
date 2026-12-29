export class AudioManager {
    constructor() {
        this.context = null;
        this.master = 0.65;
        this.effects = 0.8;
        this.muted = false;
    }

    unlock() {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        if (!this.context) this.context = new AudioContextClass();
        if (this.context.state === 'suspended') this.context.resume();
    }

    setMaster(value) { this.master = Math.max(0, Math.min(1, value)); }
    setEffects(value) { this.effects = Math.max(0, Math.min(1, value)); }
    setMuted(value) { this.muted = Boolean(value); }

    play(kind, strength = 1) {
        if (this.muted || !this.context || this.master <= 0 || this.effects <= 0) return;
        const presets = {
            bowl: [150, 0.11, 'sine'],
            bat: [190, 0.18, 'triangle'],
            power: [115, 0.30, 'sawtooth'],
            bounce: [260, 0.075, 'sine'],
            wicket: [90, 0.38, 'square'],
            boundary: [520, 0.34, 'triangle'],
            pickup: [330, 0.10, 'sine'],
            menu: [420, 0.07, 'sine']
        };
        const preset = presets[kind];
        if (!preset) return;
        const now = this.context.currentTime;
        const oscillator = this.context.createOscillator();
        const gain = this.context.createGain();
        oscillator.type = preset[2];
        oscillator.frequency.setValueAtTime(preset[0] * (0.85 + strength * 0.3), now);
        oscillator.frequency.exponentialRampToValueAtTime(Math.max(35, preset[0] * 0.48), now + preset[1]);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.16 * this.master * this.effects * strength, now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + preset[1]);
        oscillator.connect(gain);
        gain.connect(this.context.destination);
        oscillator.start(now);
        oscillator.stop(now + preset[1] + 0.02);
    }
}
