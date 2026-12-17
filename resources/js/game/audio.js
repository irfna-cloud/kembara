// Bunyi dijana dengan Web Audio (tiada fail audio luaran).
import { tetapan } from './store.js';

let ctx = null;
let master = null;

function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.connect(ctx.destination);
    kemaskini();
}

export function kemaskini() {
    window.KembaraLagu?.segerak();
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

window.addEventListener('kembara:tetapan', () => { if (master) master.gain.value = tetapan().volum; });

export const bunyi = {
    mula() {
        init();
        if (ctx.state === 'suspended') ctx.resume();
    },
    klik() {
        // bunyi tekan kini dimainkan secara global oleh public/js/lagu.js untuk semua butang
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

// Muzik latar: lagu KEMBARA (public/js/lagu.js) menggantikan muzik sintetik
function mulaMuzik() {
    window.KembaraLagu?.segerak();
}
function hentiMuzik() {
    window.KembaraLagu?.segerak();
}
