/**
 * gallery.js — Side photo galleries (Home page)
 * LEFT:  col-A (↑ up) | col-B (↓ down)
 * RIGHT: col-C (↓ down) | col-D (↑ up)
 */
(function () {

    /* ── CONFIG ──────────────────────────────────────────── */
    const CARD_W  = 128;
    const CARD_H  = 195;   // taller cards
    const GAP     = 14;    // slightly more gap
    const STEP    = CARD_H + GAP;
    const SPEED   = 0.50;
    const COPIES  = 6;
    const LOOP_H  = 15 * STEP;
    const FADE_IN_DELAY_MS = 5800;

    // Use photo (1)...photo(141) for home gallery
    const HOME_TOTAL = 141;
    const IMAGES = Array.from({ length: HOME_TOTAL }, (_, i) => ({
        src: `rasmlar/photo (${i + 1}).jpg`,
        alt: `Photo ${i + 1}`,
    }));

    /* ── STATE ───────────────────────────────────────────── */
    let frozen = false;
    const raw = { A: 0, B: 0, C: 0, D: 0 };
    const colEls = {};

    let lbOpen = false, lbSrc = '', lbOriginRect = null;
    let lbFlying = null, lbBreathRaf = null, lbOverlay = null;
    let lbHeartsCanvas = null, lbHeartsCtx = null, lbHearts = [];

    /* ── COLUMN BUILDER ──────────────────────────────────── */
    function buildColumn(id, images) {
        const col = document.createElement('div');
        col.className = 'gallery-col';

        for (let c = 0; c < COPIES; c++) {
            images.forEach(imgData => {
                const card = document.createElement('div');
                card.className = 'gallery-card';
                const img = document.createElement('img');
                img.src = imgData.src;
                img.alt = imgData.alt;
                img.loading = 'lazy';
                card.appendChild(img);
                card.addEventListener('click', e => {
                    if (!lbOpen) {
                        if (window.SoundManager) window.SoundManager.playSoftClick();
                        openLightbox(imgData.src, card.getBoundingClientRect());
                    }
                });
                col.appendChild(card);
            });
        }

        colEls[id] = col;
        return col;
    }

    /* ── DOM BUILD ───────────────────────────────────────── */
    function buildDOM() {
        // Split 141 images across 4 columns
        const sliceA = IMAGES.slice(0,   35);
        const sliceB = IMAGES.slice(35,  70);
        const sliceC = IMAGES.slice(70,  106);
        const sliceD = IMAGES.slice(106, 141);

        const left = document.createElement('div');
        left.className = 'gallery-side left';
        left.id = 'gallery-left';
        left.appendChild(buildColumn('A', sliceA));
        left.appendChild(buildColumn('B', sliceB));

        const right = document.createElement('div');
        right.className = 'gallery-side right';
        right.id = 'gallery-right';
        right.appendChild(buildColumn('C', sliceC));
        right.appendChild(buildColumn('D', sliceD));

        document.body.appendChild(left);
        document.body.appendChild(right);

        lbOverlay = document.createElement('div');
        lbOverlay.id = 'gallery-lightbox';
        lbOverlay.addEventListener('click', () => { if (lbOpen) closeLightbox(); });
        document.body.appendChild(lbOverlay);

        lbHeartsCanvas = document.createElement('canvas');
        lbHeartsCanvas.id = 'gallery-hearts-canvas';
        document.body.appendChild(lbHeartsCanvas);
        lbHeartsCtx = lbHeartsCanvas.getContext('2d');
    }

    /* ── GOLDEN STAR PARTICLES ──────────────────────────── */
    function GoldenStar(cx, cy) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 2.2;
        this.ox = cx; this.oy = cy;
        this.x  = cx + (Math.random() - 0.5) * 40;
        this.y  = cy + (Math.random() - 0.5) * 40;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size  = 6 + Math.random() * 16;
        this.alpha = 0.85 + Math.random() * 0.15;
        this.rot   = Math.random() * Math.PI * 2;
        this.rotV  = (Math.random() - 0.5) * 0.06;
        this.fadeDist  = 300 + Math.random() * 220;
        this.deadDist  = this.fadeDist + 180;
        const golds = ['#FFD700','#FFC300','#FFB300','#FFE066','#FFEC8B','#FFF0A0'];
        this.color = golds[Math.floor(Math.random() * golds.length)];
        this.lw = 1.0 + Math.random() * 1.0;
        this.dead = false;
    }
    GoldenStar.prototype.update = function () {
        this.x += this.vx; this.y += this.vy;
        this.vx *= 0.995; this.vy *= 0.995;
        this.rot += this.rotV;
        const dist = Math.hypot(this.x - this.ox, this.y - this.oy);
        if (dist >= this.deadDist) { this.alpha = 0; this.dead = true; return; }
        if (dist >= this.fadeDist) {
            this.alpha = 1 - (dist - this.fadeDist) / (this.deadDist - this.fadeDist);
        }
    };
    GoldenStar.prototype.draw = function (ctx) {
        if (this.alpha <= 0) return;
        const s = this.size / 12;
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rot);
        ctx.scale(s, s);
        const spikes = 5, outer = 10, inner = 4.2;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
            const r   = i % 2 === 0 ? outer : inner;
            const ang = (i * Math.PI) / spikes - Math.PI / 2;
            if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
            else         ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        }
        ctx.closePath();
        ctx.strokeStyle = this.color;
        ctx.lineWidth   = this.lw / s;
        ctx.shadowColor = this.color;
        ctx.shadowBlur  = 8;
        ctx.stroke();
        ctx.restore();
    };

    function spawnHearts(cx, cy, count) {
        for (let i = 0; i < count; i++) lbHearts.push(new GoldenStar(cx, cy));
    }

    function heartsLoop() {
        if (!lbOpen) return;
        const c = lbHeartsCanvas;
        lbHeartsCtx.clearRect(0, 0, c.width, c.height);
        const cx = window.innerWidth  / 2;
        const cy = window.innerHeight / 2;
        if (Math.random() < 0.8) spawnHearts(cx, cy, 1);
        lbHearts = lbHearts.filter(h => { h.update(); h.draw(lbHeartsCtx); return !h.dead && h.alpha > 0; });
        lbBreathRaf = requestAnimationFrame(heartsLoop);
    }

    /* ── LIGHTBOX OPEN ───────────────────────────────────── */
    function openLightbox(src, originRect) {
        lbOpen = true; lbSrc = src; lbOriginRect = originRect; frozen = true;

        lbHeartsCanvas.width  = window.innerWidth;
        lbHeartsCanvas.height = window.innerHeight;
        lbHeartsCanvas.classList.add('active');
        lbOverlay.classList.add('open');

        const flying = document.createElement('div');
        flying.id = 'gallery-flying-card';
        Object.assign(flying.style, {
            position: 'fixed',
            zIndex: '2002',
            left: originRect.left + 'px',
            top: originRect.top + 'px',
            width: originRect.width + 'px',
            height: originRect.height + 'px',
            overflow: 'hidden',
            borderRadius: '14px',
            boxShadow: '0 4px 18px rgba(0,0,0,0.5)',
            transition: 'none',
            pointerEvents: 'none',
        });

        const img = document.createElement('img');
        img.src = src;
        Object.assign(img.style, {
            width: '100%', height: '100%', objectFit: 'cover', display: 'block',
        });
        flying.appendChild(img);
        document.body.appendChild(flying);
        lbFlying = flying;

        function animateFly() {
            const vw = window.innerWidth, vh = window.innerHeight;
            const maxW = vw * 0.88, maxH = vh * 0.88;
            const natW = img.naturalWidth  || 300, natH = img.naturalHeight || 400;
            const ratio  = Math.min(maxW / natW, maxH / natH);
            const finalW = Math.round(natW * ratio), finalH = Math.round(natH * ratio);
            const finalX = Math.round((vw - finalW) / 2), finalY = Math.round((vh - finalH) / 2);
            flying.getBoundingClientRect();
            Object.assign(flying.style, {
                transition: [
                    'left 0.48s cubic-bezier(0.34,1.2,0.64,1)',
                    'top 0.48s cubic-bezier(0.34,1.2,0.64,1)',
                    'width 0.48s cubic-bezier(0.34,1.2,0.64,1)',
                    'height 0.48s cubic-bezier(0.34,1.2,0.64,1)',
                    'border-radius 0.48s', 'box-shadow 0.48s',
                ].join(','),
                left: finalX + 'px', top: finalY + 'px',
                width: finalW + 'px', height: finalH + 'px',
                borderRadius: '20px',
                boxShadow: '0 24px 70px rgba(0,0,0,0.75)',
            });
        }
        if (img.complete && img.naturalWidth) animateFly();
        else img.onload = animateFly;

        spawnHearts(window.innerWidth / 2, window.innerHeight / 2, 25);
        heartsLoop();

        // Photo message bar
        setTimeout(() => {
            if (window.ChatModule) window.ChatModule.showPhotoMsgBar(src);
        }, 520);

        setTimeout(() => {
            if (!lbOpen) return;
            flying.style.transition = 'none';
            flying.style.animation  = 'gallery-breathe 3s ease-in-out infinite';
            // Show photo message bar
            if (window.ChatModule) window.ChatModule.showPhotoMsgBar(lbSrc);
        }, 500);
    }

    /* ── LIGHTBOX CLOSE ──────────────────────────────────── */
    function closeLightbox() {
        lbOpen = false;
        document.dispatchEvent(new CustomEvent('lightboxClosed'));
        if (lbBreathRaf) { cancelAnimationFrame(lbBreathRaf); lbBreathRaf = null; }
        lbHearts = [];
        lbHeartsCanvas.classList.remove('active');
        setTimeout(() => lbHeartsCtx.clearRect(0, 0, lbHeartsCanvas.width, lbHeartsCanvas.height), 350);
        lbOverlay.classList.remove('open');

        document.dispatchEvent(new CustomEvent('lightboxClosed'));
        if (lbFlying && lbOriginRect) {
            const f = lbFlying;
            f.style.animation  = 'none';
            f.style.transition = [
                'left 0.42s cubic-bezier(0.4,0,1,1)',
                'top 0.42s cubic-bezier(0.4,0,1,1)',
                'width 0.42s cubic-bezier(0.4,0,1,1)',
                'height 0.42s cubic-bezier(0.4,0,1,1)',
                'border-radius 0.42s', 'box-shadow 0.42s', 'opacity 0.42s',
            ].join(',');
            f.style.left = lbOriginRect.left + 'px'; f.style.top = lbOriginRect.top + 'px';
            f.style.width = lbOriginRect.width + 'px'; f.style.height = lbOriginRect.height + 'px';
            f.style.borderRadius = '14px'; f.style.boxShadow = '0 4px 18px rgba(0,0,0,0.5)';
            f.style.opacity = '0';
            setTimeout(() => { if (f.parentNode) f.parentNode.removeChild(f); lbFlying = null; frozen = false; }, 450);
        } else {
            if (lbFlying && lbFlying.parentNode) lbFlying.parentNode.removeChild(lbFlying);
            lbFlying = null; frozen = false;
        }
    }

    /* ── SEAMLESS SCROLL LOOP ────────────────────────────── */
    let galleryDragging = false;
    let galleryLastY    = 0;
    let galleryDragVel  = 0;

    function addGalleryDrag(el) {
        el.style.cursor = 'grab';
        el.addEventListener('pointerdown', e => {
            // Don't start drag if clicking on a gallery card (let click handler work)
            if (e.target.closest('.gallery-card')) return;
            galleryDragging = true;
            galleryLastY    = e.clientY;
            galleryDragVel  = 0;
            el.style.cursor = 'grabbing';
            try { el.setPointerCapture(e.pointerId); } catch(ex){}
        });
        el.addEventListener('pointermove', e => {
            if (!galleryDragging) return;
            const dy = e.clientY - galleryLastY;
            galleryLastY = e.clientY;
            galleryDragVel = dy;
            // Drag moves all columns: up columns go with dy, down columns inverse
            raw.A = (raw.A - dy + LOOP_H * 100) % LOOP_H;
            raw.B = (raw.B + dy + LOOP_H * 100) % LOOP_H;
            raw.C = (raw.C + dy + LOOP_H * 100) % LOOP_H;
            raw.D = (raw.D - dy + LOOP_H * 100) % LOOP_H;
            applyTransforms();
        });
        el.addEventListener('pointerup',     () => { galleryDragging = false; el.style.cursor = 'grab'; });
        el.addEventListener('pointercancel', () => { galleryDragging = false; el.style.cursor = 'grab'; });
    }

    function applyTransforms() {
        colEls.A.style.transform = `translateY(-${raw.A}px)`;
        colEls.B.style.transform = `translateY(${raw.B - LOOP_H}px)`;
        colEls.C.style.transform = `translateY(${raw.C - LOOP_H}px)`;
        colEls.D.style.transform = `translateY(-${raw.D}px)`;
    }

    function tick() {
        if (!frozen && !galleryDragging) {
            raw.A = (raw.A + SPEED) % LOOP_H;
            raw.B = (raw.B + SPEED) % LOOP_H;
            raw.C = (raw.C + SPEED) % LOOP_H;
            raw.D = (raw.D + SPEED) % LOOP_H;
            applyTransforms();
        }
        requestAnimationFrame(tick);
    }

    /* ── ATTACH DRAG TO GALLERY SIDES ──────────────────────── */
    function attachGalleryDrag() {
        const left  = document.getElementById('gallery-left');
        const right = document.getElementById('gallery-right');
        if (left)  addGalleryDrag(left);
        if (right) addGalleryDrag(right);
    }

    /* ── FADE IN ─────────────────────────────────────────── */
    function waitForHeartAndShow() {
        const poller = setInterval(() => {
            if (typeof window.startTimestamp === 'number') {
                clearInterval(poller);
                const elapsed   = performance.now() - window.startTimestamp;
                const remaining = Math.max(0, FADE_IN_DELAY_MS - elapsed);
                setTimeout(() => {
                    document.getElementById('gallery-left').classList.add('visible');
                    document.getElementById('gallery-right').classList.add('visible');
                }, remaining);
            }
        }, 200);
    }

    /* ── INIT ────────────────────────────────────────────── */
    function init() {
        buildDOM();
        requestAnimationFrame(tick);
        waitForHeartAndShow();
        setTimeout(attachGalleryDrag, 400);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
