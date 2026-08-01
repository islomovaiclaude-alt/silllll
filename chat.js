(function () {

/* ── EMOJI DATA ─────────────────────────────── */
const EMOJI_CATS = [
    { icon:'😀', label:'Smileys', emojis:['😀','😃','😄','😁','😆','😅','🤣','😂','🙂','🙃','😉','😊','😇','🥰','😍','🤩','😘','😗','😚','😙','🥲','😋','😛','😜','🤪','😝','🤑','🤗','🤭','🤫','🤔','🤐','🤨','😐','😑','😶','😏','😒','🙄','😬','🤥','😌','😔','😪','🤤','😴','😷','🤒','🤕','🤢','🤮','🤧','🥵','🥶','🥴','😵','💫','🤯','🤠','🥳','🥸','😎','🤓','🧐','😕','😟','🙁','😮','😯','😲','😳','🥺','😦','😧','😨','😰','😥','😢','😭','😱','😖','😣','😞','😓','😩','😫','🥱','😤','😡','😠','🤬','😈','👿','💀','☠️','💩','🤡','👹','👺','👻','👽','👾','🤖'] },
    { icon:'👋', label:'People', emojis:['👋','🤚','🖐','✋','🖖','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','👍','👎','✊','👊','🤛','🤜','👏','🙌','👐','🤲','🤝','🙏','✍️','💅','🤳','💪','👶','🧒','👦','👧','🧑','👱','👨','🧔','👩','🧓','👴','👵'] },
    { icon:'🐶', label:'Animals', emojis:['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦','🐤','🦆','🦅','🦉','🦇','🐺','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜','🐢','🐍','🦎','🐙','🦑','🦐','🦀','🐡','🐠','🐟','🐬','🐳','🐋','🦈','🐊','🐅','🐆','🦍','🐘','🦛','🦏','🐪','🦒','🦘','🐃','🐂','🐄','🐎','🐖','🐏','🐑','🐕','🐩','🐈','🐓','🦃','🦚','🦜','🦢','🕊','🐇','🦝','🦨','🦡','🦦','🦥','🐁','🐀','🐿','🦔'] },
    { icon:'🍔', label:'Food', emojis:['🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍆','🥑','🥦','🥬','🥒','🌶','🥕','🧄','🧅','🥔','🌽','🍱','🍘','🍙','🍚','🍛','🍜','🍝','🍢','🍣','🍤','🍥','🍡','🥟','🥠','🥡','🍦','🍧','🍨','🍩','🍪','🎂','🍰','🧁','🍫','🍬','🍭','🍮','🍯','🍼','🥛','☕','🍵','🧃','🥤','🧋','🍶','🍺','🍻','🥂','🍷','🥃','🍸','🍹','🍾'] },
    { icon:'⚽', label:'Activity', emojis:['⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱','🏓','🏸','🏒','🏑','🥍','🏏','⛳','🎿','🛷','🥌','🎯','🎣','🤿','🥊','🥋','🏆','🥇','🥈','🥉','🏅','🎖','🏵','🎗','🎫','🎟','🎪','🎭','🎨','🎬','🎤','🎧','🎼','🎹','🥁','🪘','🎷','🎺','🎸','🎻','🎲','♟','🎳','🎮','🎰','🧩'] },
    { icon:'🚗', label:'Travel', emojis:['🚗','🚕','🚙','🚌','🚎','🏎','🚓','🚑','🚒','🚐','🛻','🚚','🚛','🚜','🏍','🛵','🚲','🛴','🚁','🚀','🛸','✈️','🛩','💺','⛵','🚤','🛳','⛴','🚢','⚓','🗺','🧭','🏔','⛰','🌋','🗻','🏕','🏖','🏠','🏡','🏢','🏨','🏩','🏪','🏫','🏬','🏭','🏯','🏰','💒','🗼','🗽','⛪','🌁','🌃','🏙','🌄','🌅','🌆','🌇','🌉','🎠','🎡','🎢','🎪'] },
    { icon:'💡', label:'Objects', emojis:['💌','🧧','🎁','🎀','🎊','🎉','🎃','🪔','🎄','🎆','🎇','🧨','✨','🎋','🎍','🎑','🎠','🎡','🎢','🎪','🤹','🎭','🎨','🖼','🎰','🎲','♟','🧸','👓','🕶','🥽','🌂','💎','💍','💼','👜','👝','🎒','🧳','👒','🎓','🪖','⛑','💄','💋','💅','🛍','🛒','🎁','🎀'] },
    { icon:'❤️', label:'Symbols', emojis:['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❤️‍🔥','❤️‍🩹','❣️','💕','💞','💓','💗','💖','💘','💝','💟','☮️','✝️','☪️','🕉','☸️','✡️','🔯','☯️','☦️','🛐','♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','💯','💢','♨️','🚫','❗','❕','❓','❔','‼️','⁉️','⚠️','♻️','✅','❎','💠','💤','♿','🎦','📶','ℹ️','▶️','⏸','⏹','⏺','⏭','⏮','⏩','⏪','⏫','⏬','◀️','🔼','🔽','➡️','⬅️','⬆️','⬇️','↗️','↘️','↙️','↖️','↕️','↔️','🔀','🔁','🔂','🔄','🎵','🎶','➕','➖','➗','✖️','💲','💱','™️','©️','®️','〰️','➰','➿'] },
];

const MSG_KEY  = 'chat-messages-v1';
const MAX_MSGS = 800;

let currentUser  = null;
let messages     = [];
let replyTarget  = null;
let emojiOpen    = false;
let activeInput  = null;
let photoContext = null;

function initials(name) {
    return name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
}
function fmtTime(ts) {
    return new Date(ts).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
}
function fmtDate(ts) {
    const d=new Date(ts), today=new Date();
    const diff=Math.floor((today-d)/86400000);
    if(diff===0) return 'Today';
    if(diff===1) return 'Yesterday';
    return d.toLocaleDateString([],{month:'long',day:'numeric'});
}
function uid() { return Date.now().toString(36)+Math.random().toString(36).slice(2,6); }
function sfx(name) { if(window.SoundManager&&window.SoundManager[name]) window.SoundManager[name](); }

async function loadMessages() {
    try {
        const r = await window.storage.get(MSG_KEY, true);
        messages = r ? JSON.parse(r.value) : [];
    } catch(e) { messages=[]; }
}
async function saveMessages() {
    if(messages.length>MAX_MSGS) messages=messages.slice(-MAX_MSGS);
    try { await window.storage.set(MSG_KEY,JSON.stringify(messages),true); } catch(e){}
}
async function deleteMessage(id) {
    messages = messages.filter(m=>m.id!==id);
    await saveMessages();
    renderMessages();
}

/* ── BUILD UI ── */
function buildChat() {
    const sec = document.createElement('div');
    sec.id = 'chat-section';
    sec.style.cssText = [
        'position:fixed','inset:0','z-index:500',
        'opacity:0','pointer-events:none',
        'transition:opacity 0.25s ease',
        'display:flex','flex-direction:column',
        'overflow:hidden',
    ].join(';');

    // Ocean background layers
    const ocean  = document.createElement('div'); ocean.id  = 'chat-ocean';  sec.appendChild(ocean);
    const blob1  = document.createElement('div'); blob1.id  = 'chat-blob1';  sec.appendChild(blob1);
    const blob2  = document.createElement('div'); blob2.id  = 'chat-blob2';  sec.appendChild(blob2);
    const blob3  = document.createElement('div'); blob3.id  = 'chat-blob3';  sec.appendChild(blob3);

    // Ambient particle canvas (stars + hearts)
    const ambCanvas = document.createElement('canvas');
    ambCanvas.id = 'chat-ambient-canvas';
    sec.appendChild(ambCanvas);

    // Build DOM elements (don't use innerHTML+= as it removes appended children)
    const msgDiv = document.createElement('div'); msgDiv.id = 'chat-messages'; sec.appendChild(msgDiv);

    const replyBar = document.createElement('div'); replyBar.id = 'chat-reply-bar';
    replyBar.innerHTML = `<div class="reply-bar-content">
        <span class="reply-bar-sender" id="rbar-sender"></span>
        <img class="reply-bar-img" id="rbar-img" style="display:none">
        <span id="rbar-text"></span>
      </div>
      <button id="reply-bar-cancel">×</button>`;
    sec.appendChild(replyBar);

    const inputBar = document.createElement('div'); inputBar.id = 'chat-input-bar';
    inputBar.innerHTML = `<button class="chat-icon-btn" id="chat-emoji-btn">😊</button>
      <textarea id="chat-textarea" placeholder="Write what you remember…" rows="1"></textarea>
      <button id="chat-send-btn">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
      </button>`;
    sec.appendChild(inputBar);
    document.body.appendChild(sec);

    buildEmojiPanel();
    buildPhotoMsgBar();
    bindEvents();
    loadMessages().then(()=>renderMessages());

    // Start ambient particles
    startAmbient(ambCanvas);

    setInterval(async()=>{
        const prev=messages.length;
        await loadMessages();
        if(messages.length>prev){
            renderMessages();
            const last=messages[messages.length-1];
            if(last&&currentUser&&last.sender!==currentUser.name) sfx('playSoftClick');
        }
    },8000);
}

function buildPhotoMsgBar() {
    const pmb=document.createElement('div');
    pmb.id='photo-msg-bar';
    pmb.innerHTML=`
      <div id="photo-msg-row">
        <button class="chat-icon-btn" id="photo-emoji-btn">😊</button>
        <input type="text" id="photo-msg-input" placeholder="Write what you remember…">
        <button class="chat-icon-btn" id="photo-openchat-btn" title="Open chat">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
          </svg>
        </button>
        <button class="chat-icon-btn" id="photo-send-btn" style="background:linear-gradient(135deg,#2d7fff,#1a5fc8);color:#fff;">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>`;
    document.body.appendChild(pmb);
}

function buildEmojiPanel() {
    const panel=document.createElement('div');
    panel.id='emoji-panel';
    panel.innerHTML=`
      <div id="emoji-search-wrap">
        <input type="text" id="emoji-search" placeholder="🔍 Search…">
      </div>
      <div id="emoji-cats">
        ${EMOJI_CATS.map((c,i)=>`<button class="emoji-cat-btn${i===0?' active':''}" data-cat="${i}" title="${c.label}">${c.icon}</button>`).join('')}
      </div>
      <div id="emoji-grid"></div>`;
    document.body.appendChild(panel);
    renderEmojiCat(0);

    document.getElementById('emoji-search').addEventListener('input',e=>{
        const q=e.target.value.trim();
        if(!q){renderEmojiCat(activeCat);return;}
        renderEmojiList(EMOJI_CATS.flatMap(c=>c.emojis).filter(em=>em.includes(q)));
    });
    panel.querySelectorAll('.emoji-cat-btn').forEach(btn=>{
        btn.addEventListener('click',()=>{
            panel.querySelectorAll('.emoji-cat-btn').forEach(b=>b.classList.remove('active'));
            btn.classList.add('active');
            activeCat=parseInt(btn.dataset.cat);
            document.getElementById('emoji-search').value='';
            renderEmojiCat(activeCat);
        });
    });
}

let activeCat=0;
function renderEmojiCat(idx){ renderEmojiList(EMOJI_CATS[idx].emojis,EMOJI_CATS[idx].label); }
function renderEmojiList(emojis,label=''){
    const grid=document.getElementById('emoji-grid');
    grid.innerHTML=label?`<div id="emoji-section-label">${label}</div>`:'';
    emojis.forEach(em=>{
        const el=document.createElement('div');
        el.className='emoji-item'; el.textContent=em;
        el.addEventListener('click',()=>{insertEmoji(em);sfx('playSoftClick');});
        grid.appendChild(el);
    });
}
function insertEmoji(em){
    const inp=activeInput==='photo'
        ?document.getElementById('photo-msg-input')
        :document.getElementById('chat-textarea');
    if(!inp) return;
    const s=inp.selectionStart??inp.value.length, e=inp.selectionEnd??inp.value.length;
    inp.value=inp.value.slice(0,s)+em+inp.value.slice(e);
    inp.focus(); const p=s+em.length; inp.setSelectionRange(p,p);
}

function bindEvents(){
    document.getElementById('chat-emoji-btn').addEventListener('click',()=>{activeInput='chat';toggleEmoji();});
    document.getElementById('photo-emoji-btn')?.addEventListener('click',()=>{activeInput='photo';toggleEmoji();});
    document.getElementById('chat-send-btn').addEventListener('click',sendChatMsg);
    document.getElementById('chat-textarea').addEventListener('keydown',e=>{
        if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendChatMsg();}
    });
    document.getElementById('chat-textarea').addEventListener('input',function(){
        this.style.height='auto';
        this.style.height=Math.min(this.scrollHeight,100)+'px';
    });
    document.getElementById('reply-bar-cancel').addEventListener('click',()=>{
        replyTarget=null;
        document.getElementById('chat-reply-bar').classList.remove('active');
    });
    document.getElementById('photo-send-btn')?.addEventListener('click',sendPhotoMsg);
    document.getElementById('photo-msg-input')?.addEventListener('keydown',e=>{if(e.key==='Enter')sendPhotoMsg();});
    document.getElementById('photo-openchat-btn')?.addEventListener('click',()=>{
        hidePhotoMsgBar();
        document.querySelector('.nav-btn[data-tab="chat"]')?.click();
    });
    document.addEventListener('pointerdown',e=>{
        if(emojiOpen&&!e.target.closest('#emoji-panel')&&!e.target.closest('#chat-emoji-btn')&&!e.target.closest('#photo-emoji-btn'))
            closeEmoji();
    });
    // Close context menu on outside click
    document.addEventListener('pointerdown',e=>{
        if(!e.target.closest('.msg-ctx-menu')) closeMsgMenu();
    });
}

function toggleEmoji(){emojiOpen?closeEmoji():openEmoji();}
function openEmoji(){ emojiOpen=true; document.getElementById('emoji-panel').classList.add('open'); }
function closeEmoji(){ emojiOpen=false; document.getElementById('emoji-panel').classList.remove('open'); }

/* ── SEND ── */
async function sendChatMsg(){
    if(!currentUser) return;
    const ta=document.getElementById('chat-textarea');
    const txt=ta.value.trim(); if(!txt) return;
    ta.value=''; ta.style.height='auto';
    closeEmoji();
    const msg={id:uid(),sender:currentUser.name,initials:currentUser.initials,text:txt,ts:Date.now(),reply:replyTarget?{...replyTarget}:null};
    replyTarget=null;
    document.getElementById('chat-reply-bar').classList.remove('active');
    messages.push(msg);
    await saveMessages();
    renderMessages();
    sfx('playSoftClick');
    scrollToBottom();
}

async function sendPhotoMsg(){
    if(!currentUser||!photoContext) return;
    const inp=document.getElementById('photo-msg-input');
    const txt=inp.value.trim(); if(!txt) return;
    inp.value=''; closeEmoji();
    const msg={id:uid(),sender:currentUser.name,initials:currentUser.initials,text:txt,ts:Date.now(),
        reply:{id:'photo-'+uid(),sender:'📷 Photo',photoSrc:photoContext.src,text:''}};
    messages.push(msg);
    await saveMessages();
    sfx('playSoftClick');
    hidePhotoMsgBar();
    // Auto switch to chat to show message
}

/* ── CONTEXT MENU ── */
let openMenuId = null;
function openMsgMenu(msgId, el, isMe) {
    closeMsgMenu();
    openMenuId = msgId;
    const menu = document.createElement('div');
    menu.className = 'msg-ctx-menu';
    menu.dataset.id = msgId;

    const replyBtn = document.createElement('button');
    replyBtn.className = 'ctx-btn';
    replyBtn.innerHTML = '↩ Reply';
    replyBtn.addEventListener('click', e => {
        e.stopPropagation();
        const msg = messages.find(m=>m.id===msgId);
        if(msg) setReply(msg);
        closeMsgMenu();
    });
    menu.appendChild(replyBtn);

    if(isMe) {
        const delBtn = document.createElement('button');
        delBtn.className = 'ctx-btn ctx-delete';
        delBtn.innerHTML = '🗑 Delete';
        delBtn.addEventListener('click', e => {
            e.stopPropagation();
            deleteMessage(msgId);
            closeMsgMenu();
            sfx('playSoftClick');
        });
        menu.appendChild(delBtn);
    }

    // Position near the bubble
    const rect = el.getBoundingClientRect();
    menu.style.cssText = `position:fixed;z-index:4000;top:${rect.bottom+4}px;`;
    if(isMe) menu.style.right = (window.innerWidth - rect.right) + 'px';
    else     menu.style.left  = rect.left + 'px';

    document.body.appendChild(menu);
}
function closeMsgMenu() {
    openMenuId = null;
    document.querySelectorAll('.msg-ctx-menu').forEach(m=>m.remove());
}

/* ── RENDER ── */
function renderMessages(){
    const container=document.getElementById('chat-messages');
    if(!container) return;
    container.innerHTML='';
    let lastDate='';

    messages.forEach(msg=>{
        const dateStr=fmtDate(msg.ts);
        if(dateStr!==lastDate){
            lastDate=dateStr;
            const div=document.createElement('div');
            div.className='chat-date-divider'; div.textContent=dateStr;
            container.appendChild(div);
        }
        const isMe=currentUser&&msg.sender===currentUser.name;
        const wrap=document.createElement('div');
        wrap.className='chat-bubble-wrap '+(isMe?'me':'them');
        wrap.dataset.id=msg.id;

        if(!isMe){
            const av=document.createElement('div');
            av.className='chat-avatar';
            av.textContent=msg.initials||msg.sender[0].toUpperCase();
            wrap.appendChild(av);
        }

        const col=document.createElement('div');
        col.className='chat-col';

        if(!isMe){
            const snd=document.createElement('div');
            snd.className='chat-sender'; snd.textContent=msg.sender;
            col.appendChild(snd);
        }

        const bubble=document.createElement('div');
        bubble.className='chat-bubble';

        // 3-dot menu button
        const dots=document.createElement('button');
        dots.className='msg-dots';
        dots.innerHTML='•••';
        dots.addEventListener('click',e=>{
            e.stopPropagation();
            openMsgMenu(msg.id, dots, isMe);
        });
        bubble.appendChild(dots);

        // Reply preview
        if(msg.reply){
            const rp=document.createElement('div');
            rp.className='chat-reply-preview';
            rp.innerHTML=`<span class="reply-sender">${msg.reply.sender||''}</span>`;
            if(msg.reply.photoSrc){
                const ri=document.createElement('img');
                ri.className='reply-photo'; ri.src=msg.reply.photoSrc;
                rp.appendChild(ri);
            }
            if(msg.reply.text){
                const rt=document.createElement('div');
                rt.className='reply-text'; rt.textContent=msg.reply.text;
                rp.appendChild(rt);
            }
            bubble.appendChild(rp);
        }

        const textEl=document.createElement('div');
        textEl.className='bubble-text'; textEl.textContent=msg.text;
        bubble.appendChild(textEl);
        col.appendChild(bubble);

        const timeEl=document.createElement('div');
        timeEl.className='chat-time'; timeEl.textContent=fmtTime(msg.ts);
        col.appendChild(timeEl);

        // Swipe to reply
        let swipeStart=null,swiping=false;
        bubble.addEventListener('pointerdown',e=>{swipeStart=e.clientX;swiping=false;});
        bubble.addEventListener('pointermove',e=>{
            if(swipeStart===null) return;
            const dx=e.clientX-swipeStart;
            if(!swiping&&Math.abs(dx)>20) swiping=true;
            if(swiping&&dx>0) bubble.style.transform=`translateX(${Math.min(dx*0.4,36)}px)`;
        });
        bubble.addEventListener('pointerup',()=>{
            if(swiping&&bubble.style.transform){setReply(msg);sfx('playSoftClick');}
            bubble.style.transform=''; swipeStart=null;
        });

        wrap.appendChild(col);
        container.appendChild(wrap);
    });
    scrollToBottom();
}

function scrollToBottom(){
    const c=document.getElementById('chat-messages');
    if(c) c.scrollTop=c.scrollHeight;
}

function setReply(msg){
    replyTarget={id:msg.id,sender:msg.sender,text:msg.text,photoSrc:msg.reply?.photoSrc||null};
    document.getElementById('rbar-sender').textContent=msg.sender;
    const rimg=document.getElementById('rbar-img');
    if(msg.reply?.photoSrc){rimg.src=msg.reply.photoSrc;rimg.style.display='block';}
    else rimg.style.display='none';
    document.getElementById('rbar-text').textContent=msg.text.slice(0,60);
    document.getElementById('chat-reply-bar').classList.add('active');
    document.getElementById('chat-textarea').focus();
}

/* ── AMBIENT PARTICLES ── */
function startAmbient(canvas) {
    if (!canvas) return;
    let raf;
    const particles = [];
    const colors = [
        '#7ec8ff','#87CEEB','#2d7fff',
        '#b48aff','#c084fc',
        '#ff9de2','#ffd6f0',
        '#fff','#e8f4ff',
        '#FFD700','#ffe066',
    ];

    function resize() {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function spawn() {
        const isHeart = Math.random() < 0.55;
        particles.push({
            x:     Math.random() * canvas.width,
            y:     canvas.height + 20,
            vy:    -(0.4 + Math.random() * 0.9),
            vx:    (Math.random() - 0.5) * 0.4,
            size:  isHeart ? 8 + Math.random() * 14 : 2 + Math.random() * 4,
            alpha: 0.3 + Math.random() * 0.5,
            rot:   Math.random() * Math.PI * 2,
            rotV:  (Math.random() - 0.5) * 0.018,
            color: colors[Math.floor(Math.random() * colors.length)],
            lw:    0.8 + Math.random() * 0.8,
            isHeart,
        });
    }

    function loop() {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (Math.random() < 0.18) spawn();

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx; p.y += p.vy; p.rot += p.rotV;
            p.alpha -= 0.0006;
            if (p.alpha <= 0 || p.y < -30) { particles.splice(i, 1); continue; }

            const s = p.size / 10;
            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);

            if (p.isHeart) {
                ctx.scale(s, s);
                ctx.beginPath();
                ctx.moveTo(0, -3);
                ctx.bezierCurveTo( 5.2,-8.5,  10.5,-1.5,  0, 6.5);
                ctx.bezierCurveTo(-10.5,-1.5, -5.2,-8.5,  0,-3);
                ctx.closePath();
                ctx.strokeStyle = p.color;
                ctx.lineWidth   = p.lw / s;
                ctx.shadowColor = p.color;
                ctx.shadowBlur  = 8;
                ctx.stroke();
            } else {
                // Star
                ctx.scale(s, s);
                ctx.beginPath();
                for (let k = 0; k < 10; k++) {
                    const r = k % 2 === 0 ? 10 : 4;
                    const a = (k * Math.PI) / 5 - Math.PI / 2;
                    k === 0 ? ctx.moveTo(Math.cos(a)*r, Math.sin(a)*r)
                            : ctx.lineTo(Math.cos(a)*r, Math.sin(a)*r);
                }
                ctx.closePath();
                ctx.strokeStyle = p.color;
                ctx.lineWidth   = p.lw / s;
                ctx.shadowColor = p.color;
                ctx.shadowBlur  = 6;
                ctx.stroke();
            }
            ctx.restore();
        }
        raf = requestAnimationFrame(loop);
    }

    // Only run when chat is active
    const observer = new MutationObserver(() => {
        const sec = document.getElementById('chat-section');
        const active = sec && parseFloat(sec.style.opacity) > 0.5 && sec.style.pointerEvents !== 'none';
        if (active && !raf) { raf = requestAnimationFrame(loop); }
        else if (!active && raf) { cancelAnimationFrame(raf); raf = null; canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height); }
    });
    const sec = document.getElementById('chat-section');
    if (sec) observer.observe(sec, { attributes: true, attributeFilter: ['style'] });
}

/* ── PHOTO MSG BAR ── */
window.ChatModule={
    setUser(name){ currentUser={name,initials:initials(name)}; },
    showPhotoMsgBar(src){
        photoContext={src};
        const bar=document.getElementById('photo-msg-bar');
        if(bar){bar.classList.add('active');document.getElementById('photo-msg-input').focus();}
    },
};
function hidePhotoMsgBar(){
    photoContext=null;
    const bar=document.getElementById('photo-msg-bar');
    if(bar) bar.classList.remove('active');
    closeEmoji();
}
document.addEventListener('lightboxClosed',hidePhotoMsgBar);

function init(){ buildChat(); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else init();
})();
