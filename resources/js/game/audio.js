// Bunyi dijana dengan Web Audio (tiada fail audio luaran).
import { tetapan } from './store.js';

let ctx = null;
let master = null;
let muzikTimer = null;

function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.connect(ctx.destination);
    kemaskini();
}

export function kemaskini() {
    if (!master) return;
    master.gain.value = tetapan().volum;
    if (tetapan().muzik) mulaMuzik();
    else hentiMuzik();
}

function nada(freq, dur = 0.25, type = 'sine', vol = 0.2, when = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + dur + 0.05);
}

export const bunyi = {
    mula() {
        init();
        if (ctx.state === 'suspended') ctx.resume();
    },
    klik() {
        if (tetapan().audio) nada(660, 0.08, 'triangle', 0.12);
    },
    betul() {
        if (!tetapan().audio) return;
        [523, 659, 784, 1046].forEach((f, i) => nada(f, 0.3, 'triangle', 0.18, i * 0.09));
    },
    salah() {
        if (!tetapan().audio) return;
        nada(220, 0.25, 'sawtooth', 0.08);
        nada(185, 0.35, 'sawtooth', 0.08, 0.15);
    },
    syiling() {
        if (!tetapan().audio) return;
        nada(988, 0.1, 'square', 0.06);
        nada(1319, 0.25, 'square', 0.06, 0.08);
    },
    lompat() {
        if (tetapan().audio) nada(330, 0.15, 'sine', 0.1);
    },
    peti() {
        if (!tetapan().audio) return;
        [392, 494, 587, 784, 988].forEach((f, i) => nada(f, 0.5, 'sine', 0.15, i * 0.12));
    },
};

// Muzik latar ringkas berasaskan skala pentatonik (suasana gamelan)
const SKALA = [293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
function mulaMuzik() {
    if (muzikTimer || !ctx) return;
    let langkah = 0;
    muzikTimer = setInterval(() => {
        if (!tetapan().muzik) return;
        const f = SKALA[(langkah * 3 + (langkah % 4)) % SKALA.length];
        nada(f, 0.9, 'sine', 0.05);
        if (langkah % 4 === 0) nada(SKALA[0] / 2, 1.6, 'triangle', 0.05);
        langkah++;
    }, 600);
}
function hentiMuzik() {
    clearInterval(muzikTimer);
    muzikTimer = null;
}
