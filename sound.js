/**
 * sound.js — All sounds for the heartbeat app
 * - Background music: river.mp3 (fade in, volume 0.25)
 * - Heartbeat: synthetic "lub-dub" synced to heart animation
 * - SFX: soft click for all interactions
 */
(function () {

    /* ── SHARED AUDIO CONTEXT ──────────────────────────── */
    let ctx = null;
    function getCtx() {
        if (!ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) ctx = new AC();
        }
        return ctx;
    }
    function resumeCtx() {
        const c = getCtx();
        if (c && c.state === 'suspended') c.resume();
    }
    document.addEventListener('pointerdown', resumeCtx);
    document.addEventListener('keydown', resumeCtx);

    /* ── BACKGROUND MUSIC ── */
    let bgAudio = null;
    function startBgMusic() {
        try {
            const el = document.getElementById('bgMusic');
            if (!el) return;
            bgAudio = el;
            bgAudio.loop = true;
            bgAudio.volume = 0;
            bgAudio.play().then(() => {
                let step = 0;
                const iv = setInterval(() => {
                    bgAudio.volume = Math.min(0.25, step/80*0.25);
                    if (++step >= 80) { bgAudio.volume = 0.25; clearInterval(iv); }
                }, 50);
            }).catch(()=>{});
        } catch(e) {}
    }
    function attachMusicTrigger() {
        const btn = document.getElementById('startBtn');
        if (btn) btn.addEventListener('click', () => setTimeout(startBgMusic, 900), { once: true });
        else setTimeout(attachMusicTrigger, 200);
    }
    attachMusicTrigger();

    /* ── BALLOON POP SOUND ───────────────────────────── */
    function playBalloonPop() {
        try {
            const c = getCtx(); if (!c) return;
            const t = c.currentTime;

            // Sharp transient — pop click
            const bufLen = Math.floor(c.sampleRate * 0.003);
            const buf    = c.createBuffer(1, bufLen, c.sampleRate);
            const data   = buf.getChannelData(0);
            for (let i = 0; i < bufLen; i++)
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 0.3);
            const src = c.createBufferSource();
            src.buffer = buf;
            const g1 = c.createGain();
            g1.gain.setValueAtTime(1.4, t);
            g1.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
            src.connect(g1); g1.connect(c.destination);
            src.start(t); src.stop(t + 0.1);

            // Low thud after pop
            const osc = c.createOscillator();
            const g2  = c.createGain();
            osc.connect(g2); g2.connect(c.destination);
            osc.type = 'sine';
            osc.frequency.setValueAtTime(120, t + 0.005);
            osc.frequency.exponentialRampToValueAtTime(40, t + 0.18);
            g2.gain.setValueAtTime(0.5, t + 0.005);
            g2.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
            osc.start(t + 0.005); osc.stop(t + 0.25);

            // Air release hiss
            const bufLen2 = Math.floor(c.sampleRate * 0.15);
            const buf2    = c.createBuffer(1, bufLen2, c.sampleRate);
            const d2      = buf2.getChannelData(0);
            for (let i = 0; i < bufLen2; i++)
                d2[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen2, 1.2);
            const src2 = c.createBufferSource();
            src2.buffer = buf2;
            const filt = c.createBiquadFilter();
            filt.type = 'bandpass'; filt.frequency.value = 2000; filt.Q.value = 0.8;
            const g3 = c.createGain();
            g3.gain.setValueAtTime(0.35, t + 0.01);
            g3.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
            src2.connect(filt); filt.connect(g3); g3.connect(c.destination);
            src2.start(t + 0.01); src2.stop(t + 0.22);
        } catch(e) {}
    }

    /* ── HEARTBEAT SOUND ──────────────────────────────── */
    // Synthetic "lub-dub" — two thumps per beat cycle
    // Called from script_blue.js via window.SoundManager.playHeartbeat()
    let lastBeat = 0;

    function playHeartbeat() {
        try {
            const now = Date.now();
            if (now - lastBeat < 400) return; // debounce
            lastBeat = now;

            const c = getCtx(); if (!c) return;

            function thump(t, freq, gain, dur) {
                // Low sine "thud"
                const osc = c.createOscillator();
                const g   = c.createGain();
                osc.connect(g); g.connect(c.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t);
                osc.frequency.exponentialRampToValueAtTime(freq * 0.4, t + dur);
                g.gain.setValueAtTime(0, t);
                g.gain.linearRampToValueAtTime(gain, t + 0.01);
                g.gain.exponentialRampToValueAtTime(0.001, t + dur);
                osc.start(t); osc.stop(t + dur + 0.02);

                // Sub-bass body
                const osc2 = c.createOscillator();
                const g2   = c.createGain();
                osc2.connect(g2); g2.connect(c.destination);
                osc2.type = 'sine';
                osc2.frequency.setValueAtTime(freq * 0.5, t);
                g2.gain.setValueAtTime(0, t);
                g2.gain.linearRampToValueAtTime(gain * 0.5, t + 0.015);
                g2.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.7);
                osc2.start(t); osc2.stop(t + dur);
            }

            const t0 = c.currentTime + 0.01;
            thump(t0,        72, 0.55, 0.12); // "lub"
            thump(t0 + 0.14, 58, 0.44, 0.10); // "dub"
        } catch(e) {}
    }

    /* ── SOFT CLICK (all interactions) ────────────────── */
    function playSoftClick() {
        try {
            const c = getCtx(); if (!c) return;
            const t = c.currentTime;
            // Very gentle wind-chime — barely audible, airy
            [528, 660, 792].forEach((freq, i) => {
                const o = c.createOscillator();
                const g = c.createGain();
                o.connect(g); g.connect(c.destination);
                o.type = 'sine';
                o.frequency.value = freq;
                const t0 = t + i * 0.045;
                g.gain.setValueAtTime(0.04, t0);
                g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.4);
                o.start(t0); o.stop(t0 + 0.42);
            });
        } catch(e) {}
    }

    /* ── LETTER OPEN ──────────────────────────────────── */
    function playLetterOpen() {
        try {
            const c = getCtx(); if (!c) return;
            const t = c.currentTime;
            [660, 880, 1100].forEach((freq, i) => {
                const o = c.createOscillator();
                const g = c.createGain();
                o.connect(g); g.connect(c.destination);
                o.type = 'sine';
                o.frequency.value = freq;
                const t0 = t + i * 0.08;
                g.gain.setValueAtTime(0.06, t0);
                g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.45);
                o.start(t0); o.stop(t0 + 0.48);
            });
        } catch(e) {}
    }

    /* ── TYPING TICK ──────────────────────────────────── */
    let lastTick = 0;
    function playTypingTick() {
        try {
            const now = Date.now();
            if (now - lastTick < 65) return;
            lastTick = now;
            const c = getCtx(); if (!c) return;
            const osc  = c.createOscillator();
            const gain = c.createGain();
            osc.connect(gain); gain.connect(c.destination);
            osc.type = 'square';
            osc.frequency.value = 180 + Math.random() * 40;
            gain.gain.setValueAtTime(0.05, c.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.04);
            osc.start(); osc.stop(c.currentTime + 0.05);
        } catch(e) {}
    }

    /* ── EXPOSE ───────────────────────────────────────── */
    window.SoundManager = {
        playSoftClick,
        playBalloonPop,
        playLetterOpen,
        playTypingTick,
        playHeartbeat,
    };

})();
