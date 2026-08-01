/**
 * login.js — Balloon intro + Login page
 */
(function () {

const STUDENTS = [
    { name: "Javliyev Islombek",         dob: "20.02.2008" },
    { name: "Rahmatullayev Abdulaziz",    dob: "10.03.2008" },
    { name: "Oybekova Shirina",           dob: "18.03.2009" },
    { name: "Qurbonov Faxriyor",          dob: "02.04.2008" },
    { name: "Qayumova Nurafshona",        dob: "02.05.2008" },
    { name: "O'roqov Mirjalol",           dob: "02.05.2008" },
    { name: "Keldiyev Javohir",           dob: "14.05.2008" },
    { name: "Egamberdiyev Ozodbek",       dob: "11.06.2009" },
    { name: "Sa'dullayev Samandar",       dob: "06.07.2008" },
    { name: "Sardorbek",                  dob: "26.07.2008" },
    { name: "Nosirov Muhammadali",        dob: "04.08.2008" },
    { name: "Abdixalilova Shahrizoda",    dob: "14.09.2008" },
    { name: "Islomov Asilbek",            dob: "15.10.2008" },
    { name: "Rahmonov Ruslan",            dob: "01.11.2008" },
    { name: "Habibullayev Komronbek",     dob: "15.11.2008" },
    { name: "Murodov Asadbek",            dob: "24.11.2008" },
    { name: "Maxmatmurodov Husan",        dob: "02.12.2008" },
    { name: "Olimov Sodiqjon",            dob: "08.12.2008" },
];

function normalize(str) {
    return str.trim().toLowerCase()
        .replace(/ʼ|'/g, "'")
        .replace(/o'|o'/g, "o'");
}

// ── BALLOON BURST SOUND ───────────────────────────────────
function playBalloonPop() {
    try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ctx = new AC();

        // Sharp pop noise burst
        const bufLen = Math.floor(ctx.sampleRate * 0.08);
        const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufLen, 0.5);
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        const g = ctx.createGain();
        g.gain.setValueAtTime(1.2, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        src.connect(g); g.connect(ctx.destination);
        src.start(); src.stop(ctx.currentTime + 0.2);

        // Thud bass
        const osc = ctx.createOscillator();
        const og  = ctx.createGain();
        osc.connect(og); og.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, ctx.currentTime + 0.18);
        og.gain.setValueAtTime(0.6, ctx.currentTime);
        og.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.22);
        osc.start(); osc.stop(ctx.currentTime + 0.25);
    } catch(e) {}
}

// Expose DOB map for profile
window._studentDob = {};
STUDENTS.forEach(s => { window._studentDob[s.name] = s.dob; });

// ── BALLOON SECTION ───────────────────────────────────────
function createBalloon() {
    const wrapper = document.getElementById('balloon-wrapper');
    if (!wrapper) return;

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 200 260');
    svg.setAttribute('width', '180');
    svg.setAttribute('height', '234');
    svg.style.filter = 'drop-shadow(0 8px 32px rgba(80,160,255,0.45))';
    svg.style.cursor = 'pointer';

    svg.innerHTML = `
      <defs>
        <radialGradient id="balloonGrad" cx="38%" cy="35%" r="65%">
          <stop offset="0%"   stop-color="#ffffff"/>
          <stop offset="30%"  stop-color="#b8d8ff"/>
          <stop offset="65%"  stop-color="#4a9fff"/>
          <stop offset="85%"  stop-color="#f0b8d8"/>
          <stop offset="100%" stop-color="#2d5fc8"/>
        </radialGradient>
        <radialGradient id="shineGrad" cx="35%" cy="30%" r="40%">
          <stop offset="0%"   stop-color="rgba(255,255,255,0.8)"/>
          <stop offset="100%" stop-color="rgba(255,255,255,0)"/>
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      <ellipse cx="100" cy="108" rx="82" ry="98" fill="url(#balloonGrad)"/>
      <ellipse cx="78"  cy="72"  rx="30" ry="22" fill="url(#shineGrad)"/>
      <path d="M94 202 Q100 215 106 202 Q100 208 94 202Z" fill="#1a5fc8"/>
      <path d="M100 215 Q95 232 100 250 Q105 232 100 215" 
            stroke="#5ba3f5" stroke-width="1.5" fill="none" opacity="0.7"/>
      <path d="M100 148 C100 148 78 132 78 118 C78 108 86 104 92 106 
               C96 107 100 112 100 112 
               C100 112 104 107 108 106 
               C114 104 122 108 122 118 
               C122 132 100 148 100 148Z" 
            fill="white" opacity="0.9" filter="url(#glow)"/>
    `;

    wrapper.appendChild(svg);

    let t = 0;
    let animId;
    function breathe() {
        t += 0.018;
        const y = Math.sin(t) * 12;
        wrapper.style.transform = `translateY(${y}px)`;
        animId = requestAnimationFrame(breathe);
    }
    animId = requestAnimationFrame(breathe);

    svg.addEventListener('click', () => {
        cancelAnimationFrame(animId);
        playBalloonPop();
        burstBalloon(wrapper, svg);
    });
}

function burstBalloon(wrapper, svg) {
    svg.style.transition = 'opacity 0.12s, transform 0.12s';
    svg.style.opacity = '0';
    svg.style.transform = 'scale(1.18)';

    // Spawn LOTS of hearts that fill the screen
    spawnBurstHearts();

    // Show LOGIN SCREEN behind the hearts immediately (not after delay)
    setTimeout(() => {
        const balloonScreen = document.getElementById('balloon-screen');
        const loginScreen   = document.getElementById('login-screen');
        if (balloonScreen) {
            balloonScreen.style.transition = 'opacity 0.4s';
            balloonScreen.style.opacity = '0';
            setTimeout(() => {
                balloonScreen.style.display = 'none';
                if (loginScreen) {
                    loginScreen.style.display = 'flex';
                    requestAnimationFrame(() => {
                        loginScreen.style.opacity = '1';
                    });
                }
            }, 400);
        }
    }, 200); // login screen appears quickly behind hearts
}

function spawnBurstHearts() {
    const container = document.getElementById('burst-hearts');
    if (!container) return;
    container.style.display = 'block';

    // Many colors — pink, blue, white, purple, light pink
    const colors = [
        '#ff6eb4','#ff9ecf','#ffb3d9','#2d7fff','#7ec8ff',
        '#a8d8ff','#c084fc','#e879f9','#ffffff','#ffd6ec',
        '#ff4da6','#60a5fa','#f0abfc','#fce7f3'
    ];

    const TOTAL = 200; // lots of hearts

    for (let i = 0; i < TOTAL; i++) {
        setTimeout(() => {
            const h = document.createElement('div');
            h.className = 'burst-heart';
            const size  = 8 + Math.random() * 30;
            // Start from various positions across screen (not just center)
            const x = Math.random() * window.innerWidth;
            const startY = -size - Math.random() * window.innerHeight * 0.3;
            const color  = colors[Math.floor(Math.random() * colors.length)];
            const dur    = 1.5 + Math.random() * 2.0;
            const delay  = Math.random() * 0.8;
            const sway   = (Math.random() - 0.5) * 80;

            h.style.cssText = `
                position:fixed;
                left:${x - size/2}px;
                top:${startY}px;
                width:${size}px;
                height:${size}px;
                background:${color};
                clip-path:path('M10,3 C10,3 7,0 5,0 C2,0 0,2 0,5 C0,8 5,12 10,16 C15,12 20,8 20,5 C20,2 18,0 15,0 C13,0 10,3 10,3Z');
                animation: heartFallScreen ${dur}s ease-in ${delay}s forwards;
                --sway:${sway}px;
                pointer-events:none;
                z-index:9999;
                border-radius:0;
                opacity:0.9;
                filter: drop-shadow(0 2px 4px rgba(0,0,0,0.2));
            `;
            document.body.appendChild(h);
            setTimeout(() => h.remove(), (dur + delay) * 1000 + 200);
        }, i * 12);
    }
}

// ── LOGIN SECTION ─────────────────────────────────────────
function initLogin() {
    const nameInput = document.getElementById('login-name');
    const dobInput  = document.getElementById('login-dob');
    const suggest   = document.getElementById('login-suggestions');
    const enterBtn  = document.getElementById('login-enter');
    const errName   = document.getElementById('err-name');
    const errDob    = document.getElementById('err-dob');

    let selectedStudent = null;

    // Autocomplete — suggest name BUT never reveal DOB
    nameInput.addEventListener('input', () => {
        const val = normalize(nameInput.value);
        suggest.innerHTML = '';
        selectedStudent = null;
        errName.textContent = '';

        // Reset DOB placeholder to generic when name changes
        dobInput.placeholder = 'DD.MM.YYYY';

        if (!val) { suggest.style.display = 'none'; return; }

        const matches = STUDENTS.filter(s =>
            normalize(s.name).startsWith(val) ||
            normalize(s.name).includes(val)
        );

        if (matches.length === 0) { suggest.style.display = 'none'; return; }

        suggest.style.display = 'block';
        matches.forEach(s => {
            const item = document.createElement('div');
            item.className = 'suggest-item';
            item.textContent = s.name;
            item.addEventListener('click', () => {
                nameInput.value = s.name;
                selectedStudent = s;
                suggest.style.display = 'none';
                dobInput.focus();
                // ONLY show DD.MM.YYYY format — no date hint!
                dobInput.placeholder = 'DD.MM.YYYY';
                errName.textContent = '';
            });
            suggest.appendChild(item);
        });
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('#login-name') && !e.target.closest('#login-suggestions')) {
            suggest.style.display = 'none';
        }
    });

    // DOB format mask
    dobInput.addEventListener('input', e => {
        let v = dobInput.value.replace(/\D/g, '');
        if (v.length > 2) v = v.slice(0,2) + '.' + v.slice(2);
        if (v.length > 5) v = v.slice(0,5) + '.' + v.slice(5);
        if (v.length > 10) v = v.slice(0,10);
        dobInput.value = v;
        errDob.textContent = '';
    });

    enterBtn.addEventListener('click', attemptLogin);
    dobInput.addEventListener('keydown', e => { if (e.key === 'Enter') attemptLogin(); });

    function vibrate(el) {
        el.classList.remove('shake');
        void el.offsetWidth;
        el.classList.add('shake');
    }

    function attemptLogin() {
        let valid = true;

        const nameVal = nameInput.value.trim();
        const match   = STUDENTS.find(s =>
            normalize(s.name) === normalize(nameVal)
        );

        if (!match) {
            errName.textContent = 'Name not found. Please select from suggestions.';
            vibrate(nameInput);
            valid = false;
        } else {
            selectedStudent = match;
        }

        const dobVal = dobInput.value.trim();
        if (valid && dobVal !== selectedStudent.dob) {
            errDob.textContent = 'Date of birth does not match. Try again.';
            vibrate(dobInput);
            valid = false;
        }

        if (valid) {
            // Set chat user
            if (window.ChatModule) window.ChatModule.setUser(selectedStudent.name);
            const loginScreen = document.getElementById('login-screen');
            loginScreen.style.transition = 'opacity 0.5s';
            loginScreen.style.opacity = '0';
            setTimeout(() => {
                loginScreen.style.display = 'none';
                document.getElementById('startOverlay').style.display = 'flex';
                requestAnimationFrame(() => {
                    document.getElementById('startOverlay').style.opacity = '1';
                });
            }, 500);
        }
    }
}

// ── INIT ──────────────────────────────────────────────────
function init() {
    const startOverlay = document.getElementById('startOverlay');
    if (startOverlay) {
        startOverlay.style.display = 'none';
        startOverlay.style.opacity = '0';
        startOverlay.style.transition = 'opacity 0.5s';
    }

    createBalloon();
    initLogin();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

})();
