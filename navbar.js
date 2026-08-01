(function () {

const TOTAL_PHOTOS = 141;
let currentTab = 'home';

/* ══════════════════════════════════════════════
   TAB SWITCHING
══════════════════════════════════════════════ */
function switchTab(tab) {
    currentTab = tab;
    const canvas  = document.getElementById('c');
    const msg     = document.getElementById('msg');
    const gleft   = document.getElementById('gallery-left');
    const gright  = document.getElementById('gallery-right');

    ['home','photos','guide','chat','games','profile'].forEach(t => {
        const el = document.getElementById(t + '-section');
        if (el) { el.style.opacity='0'; el.style.pointerEvents='none'; }
    });

    // Carousel bg hearts — start when photos tab active, stop otherwise
    if (tab === 'photos') {
        setTimeout(() => {
            const ptab = document.querySelector('.ptab.active');
            if (!ptab || ptab.dataset.ptab === 'carousel') {
                if (window.cfBgHeartsStart) window.cfBgHeartsStart();
            }
        }, 200);
    } else {
        if (window.cfBgHeartsStop) window.cfBgHeartsStop();
    }

    const fastT = 'opacity 0.18s ease';
    if (canvas) { canvas.style.transition = fastT; canvas.style.filter = ''; canvas.style.transform = 'scale(1)'; }
    if (msg)    msg.style.transition    = fastT;
    if (gleft)  gleft.style.transition  = fastT;
    if (gright) gright.style.transition = fastT;

    if (tab === 'home') {
        if (canvas) canvas.style.opacity = '1';
        if (msg)    { msg.style.opacity='1'; msg.style.pointerEvents='auto'; }
        if (gleft)  { gleft.style.opacity='1'; gleft.style.pointerEvents='auto'; }
        if (gright) { gright.style.opacity='1'; gright.style.pointerEvents='auto'; }
    } else if (tab === 'chat') {
        if (canvas) canvas.style.opacity = '0';
        if (msg)    { msg.style.opacity='0'; msg.style.pointerEvents='none'; }
        if (gleft)  { gleft.style.opacity='0'; gleft.style.pointerEvents='none'; }
        if (gright) { gright.style.opacity='0'; gright.style.pointerEvents='none'; }
    } else {
        if (canvas) canvas.style.opacity = '0.12';
        if (msg)    { msg.style.opacity='0'; msg.style.pointerEvents='none'; }
        if (gleft)  { gleft.style.opacity='0'; gleft.style.pointerEvents='none'; }
        if (gright) { gright.style.opacity='0'; gright.style.pointerEvents='none'; }
    }

    setTimeout(() => {
        const target = document.getElementById(tab + '-section');
        if (target) {
            target.style.pointerEvents = 'auto';
            requestAnimationFrame(() => { target.style.opacity = '1'; });
        }
        if (tab === 'profile' && window.GameModule) window.GameModule.refreshProfile();
    }, 160);
}

/* ══════════════════════════════════════════════
   NAVBAR
══════════════════════════════════════════════ */
function buildNavbar() {
    const nav = document.createElement('div');
    nav.id = 'liquid-nav';
    nav.innerHTML = `
      <div class="nav-bg">
        <div id="nav-pill"></div>
        <button class="nav-btn active" data-tab="home">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
            <path d="M9 21V12h6v9"/>
          </svg>
          <span>Home</span>
        </button>
        <button class="nav-btn" data-tab="photos">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="3"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <path d="M21 15l-5-5L5 21"/>
          </svg>
          <span>Photos</span>
        </button>
        <button class="nav-btn" data-tab="chat">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
          <span>Chat</span>
        </button>
        <button class="nav-btn" data-tab="games">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="6" width="20" height="12" rx="4"/>
            <path d="M12 10v4M10 12h4"/>
          </svg>
          <span>Games</span>
        </button>
        <button class="nav-btn" data-tab="profile">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="8" r="4"/>
            <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
          </svg>
          <span>Profile</span>
        </button>
        <button class="nav-btn" data-tab="guide">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 8v4M12 16h.01"/>
          </svg>
          <span>Guide</span>
        </button>
      </div>
    `;
    document.body.appendChild(nav);

    nav.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            nav.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            movePill(btn);
            switchTab(btn.dataset.tab);
            if (window.SoundManager) window.SoundManager.playSoftClick();
        });
    });
    setTimeout(() => movePill(nav.querySelector('.nav-btn.active')), 120);
}

function movePill(btn) {
    const pill = document.getElementById('nav-pill');
    const bg   = btn ? btn.closest('.nav-bg') : null;
    if (!pill || !bg) return;
    const bgR  = bg.getBoundingClientRect();
    const btnR = btn.getBoundingClientRect();
    pill.style.left  = (btnR.left - bgR.left) + 'px';
    pill.style.width = btnR.width + 'px';
}

/* ══════════════════════════════════════════════
   PHOTOS SECTION
══════════════════════════════════════════════ */
function buildPhotos() {
    const sec = document.createElement('div');
    sec.id = 'photos-section';
    sec.style.cssText = [
        'position:fixed','inset:0','z-index:500',
        'opacity:0','pointer-events:none',
        'transition:opacity 0.25s ease',
        'display:flex','flex-direction:column','overflow:hidden',
    ].join(';');
    sec.innerHTML = `
      <div id="photos-tabs">
        <button class="ptab active" data-ptab="carousel">Carousel</button>
        <button class="ptab"        data-ptab="grid">All Photos</button>
      </div>
      <div id="carousel-view" class="photo-view active"></div>
      <div id="grid-view"     class="photo-view"></div>
    `;
    document.body.appendChild(sec);

    sec.querySelectorAll('.ptab').forEach(btn => {
        btn.addEventListener('click', () => {
            sec.querySelectorAll('.ptab').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            sec.querySelectorAll('.photo-view').forEach(v => v.classList.remove('active'));
            document.getElementById(btn.dataset.ptab + '-view').classList.add('active');
            if (btn.dataset.ptab === 'carousel') {
                if (window.cfBgHeartsStart) window.cfBgHeartsStart();
            } else {
                if (window.cfBgHeartsStop) window.cfBgHeartsStop();
            }
        });
    });

    buildCarousel();
    buildGrid();
}

/* ══════════════════════════════════════════════
   CAROUSEL (Cover Flow)
══════════════════════════════════════════════ */
function buildCarousel() {
    const container = document.getElementById('carousel-view');
    if (!container) return;

    // Vivid gradients per card (cycling)
    const GRADS = [
        'radial-gradient(ellipse at 60% 40%, #1a0533 0%, #050d1a 60%)',
        'radial-gradient(ellipse at 40% 60%, #001a40 0%, #0a0020 60%)',
        'radial-gradient(ellipse at 50% 30%, #1a0020 0%, #050d1a 60%)',
        'radial-gradient(ellipse at 70% 50%, #001a30 0%, #0a0528 60%)',
        'radial-gradient(ellipse at 30% 70%, #200a00 0%, #0a050d 60%)',
        'radial-gradient(ellipse at 55% 45%, #00201a 0%, #050a1a 60%)',
    ];

    const bgDiv = document.createElement('div');
    bgDiv.id = 'cf-bg-gradient';
    bgDiv.style.cssText = 'position:absolute;inset:0;z-index:0;transition:background 1s ease;pointer-events:none;';
    bgDiv.style.background = GRADS[0];
    container.appendChild(bgDiv);

    const track = document.createElement('div');
    track.id = 'cf-track';
    track.style.cssText = 'position:relative;width:100%;flex:1;display:flex;align-items:center;justify-content:center;perspective:1200px;transform-style:preserve-3d;z-index:1;min-height:0;overflow:hidden;';
    container.appendChild(track);

    const heartsCanvas = document.createElement('canvas');
    heartsCanvas.id = 'cf-hearts-canvas';
    heartsCanvas.style.cssText = 'position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity 0.3s;';
    container.appendChild(heartsCanvas);

    const dots = document.createElement('div');
    dots.id = 'cf-dots';
    dots.style.cssText = 'display:flex;gap:5px;justify-content:center;padding:10px 0 6px;z-index:1;flex-shrink:0;';
    container.appendChild(dots);

    // Build cards
    for (let i = 0; i < TOTAL_PHOTOS; i++) {
        const card = document.createElement('div');
        card.className = 'cf-card';
        card.dataset.idx = i;
        const img = document.createElement('img');
        img.src = `rasmlar/photo (${i+1}).jpg`;
        img.loading = 'lazy';
        img.draggable = false;
        card.appendChild(img);
        track.appendChild(card);
    }

    let current  = 0;
    let autoStep = 0;
    let autoRaf;
    let cfLbOpen = false;

    // Drag state
    let dragStart = null, dragDelta = 0, isDragging = false, lastDragX = 0, dragVel = 0, dragT = 0;

    function cardSize() {
        const vw = container.clientWidth  || window.innerWidth;
        const vh = (container.clientHeight || window.innerHeight) - 80;
        const w  = Math.min(vw * 0.75, 340);
        const h  = w * (4/3);
        return { w, h: Math.min(h, vh * 0.8) };
    }

    function updateCF(animate=true) {
        const cards = track.querySelectorAll('.cf-card');
        const { w, h } = cardSize();
        const GAP = w * 0.22;
        // Wrap current
        current = ((current % TOTAL_PHOTOS) + TOTAL_PHOTOS) % TOTAL_PHOTOS;

        cards.forEach((card, i) => {
            // Circular offset
            let offset = i - current;
            if (offset >  TOTAL_PHOTOS/2) offset -= TOTAL_PHOTOS;
            if (offset < -TOTAL_PHOTOS/2) offset += TOTAL_PHOTOS;
            const absOff = Math.abs(offset);
            const visible = absOff <= 4;

            card.style.display = visible ? '' : 'none';
            if (!visible) return;

            const x     = offset * (w + GAP);
            const scale = absOff === 0 ? 1 : absOff === 1 ? 0.76 : absOff === 2 ? 0.58 : 0.44;
            const tilt  = Math.max(-42, Math.min(42, offset * -30));
            const z     = 100 - absOff * 12;
            const alpha = absOff === 0 ? 1 : absOff === 1 ? 0.75 : absOff === 2 ? 0.5 : 0.28;
            const shadow = absOff === 0
                ? '0 28px 70px rgba(0,0,0,0.75), 0 0 50px rgba(45,127,255,0.18)'
                : '0 8px 24px rgba(0,0,0,0.5)';

            card.style.transition = animate
                ? 'transform 0.44s cubic-bezier(0.34,1.1,0.64,1),opacity 0.44s,box-shadow 0.44s'
                : 'none';
            card.style.transform  = `translateX(calc(-50% + ${x}px)) rotateY(${tilt}deg) scale(${scale})`;
            card.style.zIndex     = z;
            card.style.opacity    = alpha;
            card.style.width      = w + 'px';
            card.style.height     = h + 'px';
            card.style.boxShadow  = shadow;
        });

        bgDiv.style.background = GRADS[current % GRADS.length];
        updateDots();
    }

    function updateDots() {
        dots.innerHTML = '';
        const show = Math.min(7, TOTAL_PHOTOS);
        const half = Math.floor(show/2);
        let start  = current - half;
        for (let k = 0; k < show; k++) {
            const idx = ((start + k) % TOTAL_PHOTOS + TOTAL_PHOTOS) % TOTAL_PHOTOS;
            const d   = document.createElement('span');
            d.className = 'cf-dot' + (idx === current ? ' active' : '');
            dots.appendChild(d);
        }
    }

    // Click on each card directly via pointerup
    function attachCardClicks() {
        track.querySelectorAll('.cf-card').forEach(card => {
            card.addEventListener('pointerup', e => {
                if (Math.abs(dragDelta) > 8) return;
                const idx = parseInt(card.dataset.idx);
                if (idx !== current) {
                    current = idx; updateCF();
                } else {
                    if (!cfLbOpen) {
                        e.stopPropagation();
                        openCFLightbox(card.querySelector('img').src);
                    }
                }
            });
        });
    }

    // Drag — mouse & touch
    container.addEventListener('pointerdown', e => {
        isDragging = true; dragStart = e.clientX; dragDelta = 0;
        lastDragX = e.clientX; dragVel = 0; dragT = Date.now();
        try { container.setPointerCapture(e.pointerId); } catch(ex){}
        autoStep = 0; // pause auto on interaction
    });
    container.addEventListener('pointermove', e => {
        if (!isDragging) return;
        const now = Date.now();
        dragVel   = (e.clientX - lastDragX) / Math.max(1, now - dragT);
        dragT     = now;
        lastDragX = e.clientX;
        dragDelta = e.clientX - dragStart;
    });
    container.addEventListener('pointerup', () => {
        if (!isDragging) return; isDragging = false;
        if (dragDelta < -40 || dragVel < -0.5) { current++; updateCF(); }
        else if (dragDelta > 40 || dragVel > 0.5) { current--; updateCF(); }
        dragDelta = 0;
    });
    container.addEventListener('pointercancel', () => { isDragging = false; dragDelta = 0; });

    // Auto-scroll (right→left, looping)
    function autoLoop() {
        if (!isDragging && !cfLbOpen) {
            autoStep++;
            if (autoStep >= 130) { autoStep = 0; current++; updateCF(); }
        }
        autoRaf = requestAnimationFrame(autoLoop);
    }
    autoRaf = requestAnimationFrame(autoLoop);

    updateCF(false);
    attachCardClicks();
    window.addEventListener('resize', () => updateCF(false));

    /* ── Background heart rain (carousel ambient) ────── */
    const bgCanvas = document.createElement('canvas');
    bgCanvas.id = 'cf-bg-hearts';
    bgCanvas.style.cssText = [
        'position:absolute','inset:0','z-index:1',
        'pointer-events:none','opacity:0',
        'transition:opacity 1.2s ease',
    ].join(';');
    container.appendChild(bgCanvas);

    const bgCtx    = bgCanvas.getContext('2d');
    const bgItems  = [];
    let   bgRaf    = null;
    const bgColors = [
        '#7ec8ff','#87CEEB','#2d7fff',
        '#ff6eb4','#ff9de2','#ffd6f0',
        '#b48aff','#c084fc',
        '#fff','#f0f8ff',
    ];

    function resizeBgCanvas() {
        bgCanvas.width  = container.clientWidth  || window.innerWidth;
        bgCanvas.height = container.clientHeight || window.innerHeight;
    }
    resizeBgCanvas();
    window.addEventListener('resize', resizeBgCanvas);

    function spawnBgHeart() {
        const color = bgColors[Math.floor(Math.random() * bgColors.length)];
        bgItems.push({
            x:     Math.random() * bgCanvas.width,
            y:     -20,
            vy:    0.6 + Math.random() * 1.4,
            vx:    (Math.random() - 0.5) * 0.8,
            size:  10 + Math.random() * 24,
            alpha: 0.55 + Math.random() * 0.35,
            rot:   Math.random() * Math.PI * 2,
            rotV:  (Math.random() - 0.5) * 0.035,
            color,
            lw:    1.2 + Math.random() * 1.4,
            glow:  8 + Math.random() * 8,
        });
    }

    function bgHeartLoop() {
        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        if (Math.random() < 0.45) spawnBgHeart();
        for (let i = bgItems.length - 1; i >= 0; i--) {
            const h = bgItems[i];
            h.y   += h.vy; h.x  += h.vx;
            h.rot += h.rotV;
            h.alpha -= 0.0018;
            if (h.alpha <= 0 || h.y > bgCanvas.height) { bgItems.splice(i, 1); continue; }
            const s = h.size / 10;
            bgCtx.save();
            bgCtx.globalAlpha = h.alpha;
            bgCtx.translate(h.x, h.y);
            bgCtx.rotate(h.rot);
            bgCtx.scale(s, s);
            // Hand-drawn heart outline
            bgCtx.beginPath();
            bgCtx.moveTo(0, -3);
            bgCtx.bezierCurveTo( 5.2, -8.5,  10.5, -1.5,  0,  6.5);
            bgCtx.bezierCurveTo(-10.5, -1.5, -5.2, -8.5,  0, -3);
            bgCtx.closePath();
            bgCtx.strokeStyle = h.color;
            bgCtx.lineWidth   = h.lw / s;
            bgCtx.shadowColor = h.color;
            bgCtx.shadowBlur  = h.glow;
            bgCtx.stroke();
            bgCtx.restore();
        }
        bgRaf = requestAnimationFrame(bgHeartLoop);
    }

    // Start/stop when carousel tab is shown/hidden
    window.cfBgHeartsStart = function () {
        if (bgRaf) return;
        bgCanvas.style.opacity = '1';
        bgRaf = requestAnimationFrame(bgHeartLoop);
    };
    window.cfBgHeartsStop = function () {
        if (bgRaf) { cancelAnimationFrame(bgRaf); bgRaf = null; }
        bgCanvas.style.opacity = '0';
        bgItems.length = 0;
        bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    };

    /* ── CF Lightbox ─────────────────────────────────── */
    function openCFLightbox(src) {
        if (cfLbOpen) return;
        cfLbOpen = true;
        if (window.SoundManager) window.SoundManager.playSoftClick();

        // 1. Blur overlay — fixed, z:3000
        const lb = document.createElement('div');
        lb.style.cssText = [
            'position:fixed','inset:0','z-index:3000',
            'background:rgba(0,0,0,0)',
            'backdrop-filter:blur(0px)',
            '-webkit-backdrop-filter:blur(0px)',
            'transition:background .38s,backdrop-filter .38s,-webkit-backdrop-filter .38s',
            'pointer-events:auto',
        ].join(';');
        document.body.appendChild(lb);
        requestAnimationFrame(() => {
            lb.style.background = 'rgba(0,0,0,0.80)';
            lb.style.backdropFilter = 'blur(16px)';
            lb.style.webkitBackdropFilter = 'blur(16px)';
        });

        // 2. Hearts canvas — fixed, z:3001 (above blur, below photo)
        const hCanvas = document.createElement('canvas');
        hCanvas.style.cssText = 'position:fixed;inset:0;z-index:3001;pointer-events:none;';
        hCanvas.width  = window.innerWidth;
        hCanvas.height = window.innerHeight;
        document.body.appendChild(hCanvas);
        const hCtx   = hCanvas.getContext('2d');
        const hItems = [];
        let hRaf;
        // Shiny: blue, pink, white, purple, skyblue
        const hColors = [
            '#7ec8ff','#87CEEB','#2d7fff',   // blues
            '#ff6eb4','#ff9de2','#ffd6f0',   // pinks
            '#b48aff','#c084fc','#e0c3fc',   // purples
            '#fff','#f0f8ff',                 // white
        ];

        function spawnH() {
            const color = hColors[Math.floor(Math.random()*hColors.length)];
            hItems.push({
                x: Math.random() * window.innerWidth,
                y: -20,
                vy: 1.8 + Math.random() * 3.0,
                vx: (Math.random()-.5) * 1.8,
                size: 10 + Math.random() * 22,
                alpha: 0.8 + Math.random() * 0.2,
                rot: Math.random() * Math.PI * 2,
                rotV: (Math.random()-.5) * 0.06,
                color,
                lw: 1.2 + Math.random() * 1.4,
                glow: 8 + Math.random() * 6,
            });
        }

        function heartRain() {
            hCtx.clearRect(0, 0, hCanvas.width, hCanvas.height);
            if (Math.random() < 0.75) spawnH();
            for (let i = hItems.length-1; i >= 0; i--) {
                const h = hItems[i];
                h.y += h.vy; h.x += h.vx;
                h.rot += h.rotV; h.alpha -= 0.003;
                if (h.alpha <= 0 || h.y > hCanvas.height) { hItems.splice(i,1); continue; }
                const s = h.size / 10;
                hCtx.save();
                hCtx.globalAlpha = h.alpha;
                hCtx.translate(h.x, h.y);
                hCtx.rotate(h.rot);
                hCtx.scale(s, s);
                hCtx.beginPath();
                hCtx.moveTo(0, -3);
                hCtx.bezierCurveTo( 5.2,-8.5,  10.5,-1.5,  0, 6.5);
                hCtx.bezierCurveTo(-10.5,-1.5, -5.2,-8.5,  0,-3);
                hCtx.closePath();
                hCtx.strokeStyle = h.color;
                hCtx.lineWidth   = h.lw / s;
                hCtx.shadowColor = h.color;
                hCtx.shadowBlur  = h.glow;
                hCtx.stroke();
                hCtx.restore();
            }
            hRaf = requestAnimationFrame(heartRain);
        }
        hRaf = requestAnimationFrame(heartRain);

        // 3. Flying card — z:3002 (topmost)
        const activeCard = track.querySelector(`.cf-card[data-idx="${current}"]`);
        const rect = activeCard
            ? activeCard.getBoundingClientRect()
            : { left:window.innerWidth/2-90, top:window.innerHeight/2-120, width:180, height:240 };

        const flying = document.createElement('div');
        flying.style.cssText = [
            'position:fixed', 'z-index:3002',
            `left:${rect.left}px`, `top:${rect.top}px`,
            `width:${rect.width}px`, `height:${rect.height}px`,
            'overflow:hidden', 'border-radius:18px',
            'pointer-events:auto', 'cursor:pointer',
            'will-change:left,top,width,height',
        ].join(';');
        const fImg = document.createElement('img');
        fImg.src = src;
        fImg.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;';
        flying.appendChild(fImg);
        document.body.appendChild(flying);

        function animateFly() {
            const vw=window.innerWidth, vh=window.innerHeight;
            const nw=fImg.naturalWidth||300, nh=fImg.naturalHeight||400;
            const ratio=Math.min(vw*0.86/nw, vh*0.86/nh);
            const fw=Math.round(nw*ratio), fh=Math.round(nh*ratio);
            const fx=Math.round((vw-fw)/2), fy=Math.round((vh-fh)/2);
            flying.style.transition=[
                'left .48s cubic-bezier(.34,1.2,.64,1)',
                'top .48s cubic-bezier(.34,1.2,.64,1)',
                'width .48s cubic-bezier(.34,1.2,.64,1)',
                'height .48s cubic-bezier(.34,1.2,.64,1)',
                'border-radius .48s',
                'box-shadow .48s',
            ].join(',');
            flying.style.left=fx+'px'; flying.style.top=fy+'px';
            flying.style.width=fw+'px'; flying.style.height=fh+'px';
            flying.style.borderRadius='22px';
            flying.style.boxShadow='0 32px 80px rgba(0,0,0,0.85), 0 0 60px rgba(100,160,255,0.18)';
            setTimeout(()=>{
                if (cfLbOpen) flying.style.animation='gallery-breathe 3s ease-in-out infinite';
            }, 490);
        }
        fImg.complete && fImg.naturalWidth ? animateFly() : (fImg.onload=animateFly);

        // Close on tap anywhere (lb or flying card)
        flying.addEventListener('click', () => closeLb());
        function closeLb() {
            cfLbOpen = false;
            cancelAnimationFrame(hRaf);
            // Fade out hearts
            hCanvas.style.transition = 'opacity 0.3s';
            hCanvas.style.opacity = '0';
            setTimeout(()=>{ hCtx.clearRect(0,0,hCanvas.width,hCanvas.height); hCanvas.remove(); }, 320);
            // Fade out backdrop
            lb.style.background='rgba(0,0,0,0)';
            lb.style.backdropFilter='blur(0px)';
            lb.style.webkitBackdropFilter='blur(0px)';
            // Return photo to card
            flying.style.animation='none';
            flying.style.transition=[
                'left .44s ease','top .44s ease',
                'width .44s ease','height .44s ease',
                'border-radius .44s','opacity .44s',
            ].join(',');
            flying.style.left=rect.left+'px'; flying.style.top=rect.top+'px';
            flying.style.width=rect.width+'px'; flying.style.height=rect.height+'px';
            flying.style.borderRadius='18px'; flying.style.opacity='0';
            setTimeout(()=>{ lb.remove(); flying.remove(); }, 460);
        }
        lb.addEventListener('click', closeLb);
    }
}

/* ══════════════════════════════════════════════
   GRID
══════════════════════════════════════════════ */
function buildGrid() {
    const container = document.getElementById('grid-view');
    if (!container) return;
    const grid = document.createElement('div');
    grid.id = 'photo-grid';
    container.appendChild(grid);

    for (let i = 0; i < TOTAL_PHOTOS; i++) {
        const card = document.createElement('div');
        card.className = 'grid-card';
        const img = document.createElement('img');
        img.src = `rasmlar/photo (${i+1}).jpg`;
        img.loading = 'lazy';
        img.draggable = false;
        card.appendChild(img);
        card.addEventListener('click', ()=>openGridLightbox(img.src, card));
        grid.appendChild(card);
    }
}

function openGridLightbox(src, card) {
    if (window.SoundManager) window.SoundManager.playSoftClick();
    const rect = card.getBoundingClientRect();
    const lb   = document.createElement('div');
    lb.style.cssText='position:fixed;inset:0;z-index:3000;background:rgba(0,0,0,0);backdrop-filter:blur(0px);-webkit-backdrop-filter:blur(0px);transition:background 0.35s,backdrop-filter 0.35s;pointer-events:auto;';

    // Star rain (top to bottom, full width)
    const sc = document.createElement('canvas');
    sc.style.cssText='position:fixed;inset:0;z-index:3001;pointer-events:none;';
    sc.width=window.innerWidth; sc.height=window.innerHeight;
    document.body.appendChild(sc);
    const sCtx=sc.getContext('2d');
    let stars=[],sRaf;
    const sColors=['#FFD700','#FFC300','#FFE066','#FFEC8B','#fff8c0','#fffbe6'];

    function spawnStar(){
        stars.push({
            x:Math.random()*window.innerWidth,y:-12,
            vy:2.2+Math.random()*3,vx:(Math.random()-.5)*.6,
            size:6+Math.random()*15,alpha:.85+Math.random()*.15,
            rot:Math.random()*Math.PI*2,rotV:(Math.random()-.5)*.06,
            color:sColors[Math.floor(Math.random()*sColors.length)],
        });
    }
    function starLoop(){
        sCtx.clearRect(0,0,sc.width,sc.height);
        if(Math.random()<0.65) spawnStar();
        stars=stars.filter(s=>{
            s.y+=s.vy;s.x+=s.vx;s.rot+=s.rotV;s.alpha-=0.004;
            if(s.alpha<=0||s.y>sc.height) return false;
            const sk=s.size/12;
            sCtx.save();sCtx.globalAlpha=s.alpha;
            sCtx.translate(s.x,s.y);sCtx.rotate(s.rot);sCtx.scale(sk,sk);
            sCtx.beginPath();
            for(let i=0;i<10;i++){
                const r=i%2===0?10:4.2,ang=(i*Math.PI)/5-Math.PI/2;
                i===0?sCtx.moveTo(Math.cos(ang)*r,Math.sin(ang)*r):sCtx.lineTo(Math.cos(ang)*r,Math.sin(ang)*r);
            }
            sCtx.closePath();
            sCtx.strokeStyle=s.color;sCtx.lineWidth=1.2/sk;
            sCtx.shadowColor=s.color;sCtx.shadowBlur=6;sCtx.stroke();
            sCtx.restore();return true;
        });
        sRaf=requestAnimationFrame(starLoop);
    }
    starLoop();

    const flying=document.createElement('div');
    flying.style.cssText=`position:fixed;z-index:3002;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;overflow:hidden;border-radius:8px;pointer-events:none;`;
    const fImg=document.createElement('img');
    fImg.src=src;fImg.style.cssText='width:100%;height:100%;object-fit:cover;display:block;';
    flying.appendChild(fImg);
    document.body.appendChild(lb);document.body.appendChild(flying);
    requestAnimationFrame(()=>{lb.style.background='rgba(0,0,0,0.75)';lb.style.backdropFilter='blur(10px)';lb.style.webkitBackdropFilter='blur(10px)';});

    function animateFly(){
        const vw=window.innerWidth,vh=window.innerHeight;
        const nw=fImg.naturalWidth||300,nh=fImg.naturalHeight||400;
        const ratio=Math.min(vw*0.88/nw,vh*0.88/nh);
        const fw=Math.round(nw*ratio),fh=Math.round(nh*ratio);
        const fx=Math.round((vw-fw)/2),fy=Math.round((vh-fh)/2);
        flying.style.transition='left .45s cubic-bezier(.34,1.2,.64,1),top .45s cubic-bezier(.34,1.2,.64,1),width .45s cubic-bezier(.34,1.2,.64,1),height .45s cubic-bezier(.34,1.2,.64,1),border-radius .45s';
        flying.style.left=fx+'px';flying.style.top=fy+'px';
        flying.style.width=fw+'px';flying.style.height=fh+'px';flying.style.borderRadius='20px';
        setTimeout(()=>{flying.style.animation='gallery-breathe 3s ease-in-out infinite';},460);
    }
    fImg.complete&&fImg.naturalWidth?animateFly():(fImg.onload=animateFly);

    // Photo message bar
    setTimeout(() => {
        if (window.ChatModule) window.ChatModule.showPhotoMsgBar(src);
    }, 520);

    function close(){
        document.dispatchEvent(new CustomEvent('lightboxClosed'));
        cancelAnimationFrame(sRaf);sc.remove();
        lb.style.background='rgba(0,0,0,0)';lb.style.backdropFilter='blur(0px)';lb.style.webkitBackdropFilter='blur(0px)';
        flying.style.animation='none';
        flying.style.transition='left .4s ease,top .4s ease,width .4s ease,height .4s ease,border-radius .4s,opacity .4s';
        flying.style.left=rect.left+'px';flying.style.top=rect.top+'px';
        flying.style.width=rect.width+'px';flying.style.height=rect.height+'px';
        flying.style.borderRadius='8px';flying.style.opacity='0';
        setTimeout(()=>{lb.remove();flying.remove();},420);
    }
    lb.addEventListener('click',close);
}

/* ══════════════════════════════════════════════
   CHAT SECTION WRAPPER
══════════════════════════════════════════════ */
function buildChatSection() {
    // chat.js o'zi #chat-section yaratadi
    // Biz faqat switchTab uchun section mavjudligini ta'minlaymiz
    // ChatModule.setUser login dan keyin chaqiriladi
}

/* ══════════════════════════════════════════════
   GUIDE
══════════════════════════════════════════════ */
function buildGuide() {
    const sec = document.createElement('div');
    sec.id='guide-section';
    sec.style.cssText='position:fixed;inset:0;z-index:500;opacity:0;pointer-events:none;transition:opacity 0.25s ease;display:flex;align-items:center;justify-content:center;padding-top:70px;';
    sec.innerHTML=`
      <div class="guide-card">
        <button class="guide-close" id="guide-close">&times;</button>
        <div class="guide-icon">💙</div>
        <p class="guide-msg">
          Tap the beating heart to read a secret message.<br><br>
          Switch to <strong>Photos</strong> to explore all memories — tap any photo to open it and share what you remember.<br><br>
          Use the <strong>Chat</strong> tab to share memories, reply to photos, and stay connected with everyone.
        </p>
      </div>`;
    document.body.appendChild(sec);
    document.getElementById('guide-close').addEventListener('click',()=>{
        document.querySelector('.nav-btn[data-tab="home"]').click();
    });
}

/* ══════════════════════════════════════════════
   INIT
══════════════════════════════════════════════ */
function init() {
    // Home section wrapper
    const home=document.createElement('div');
    home.id='home-section';
    home.style.cssText='position:fixed;inset:0;z-index:1;opacity:1;pointer-events:none;transition:opacity 0.25s ease;';
    document.body.insertBefore(home,document.body.firstChild);

    buildNavbar();
    buildPhotos();
    buildGuide();
    buildChatSection();
}

document.addEventListener('heartbeatStarted',()=>{
    const nav=document.getElementById('liquid-nav');
    if(nav){
        nav.style.opacity='0';nav.style.display='flex';
        nav.style.transition='opacity 0.8s';
        setTimeout(()=>{ nav.style.opacity='1'; },700);
    }
});

if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',init);
} else { init(); }

})();
