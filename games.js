(function(){
const TOTAL_PHOTOS = 141;
const LB_KEY_PFX   = 'lb-';
const LB_MAX       = 100;

/* ── helpers ── */
function randPhoto() { return Math.floor(Math.random()*TOTAL_PHOTOS)+1; }
function photoSrc(n){ return `rasmlar/photo (${n}).jpg`; }
function fmtMs(ms){ const s=Math.floor(ms/1000),m=Math.floor(s/60); return `${m}:${String(s%60).padStart(2,'0')}`; }
function sfx(n){ if(window.SoundManager&&window.SoundManager[n]) window.SoundManager[n](); }

/* ── Leaderboard storage ── */
async function lbLoad(key){
    try{ const r=await window.storage.get(LB_KEY_PFX+key,true); return r?JSON.parse(r.value):[]; }catch(e){return [];}
}
async function lbSave(key,data){
    try{ await window.storage.set(LB_KEY_PFX+key,JSON.stringify(data),true); }catch(e){}
}
async function lbAdd(key,entry){
    let data=await lbLoad(key);
    data.push(entry);
    data.sort((a,b)=>a.ms-b.ms);
    // Keep top3 permanent + latest up to LB_MAX
    const top3=data.slice(0,3);
    let rest=data.slice(3);
    if(rest.length>LB_MAX-3) rest=rest.slice(-LB_MAX+3);
    await lbSave(key,[...top3,...rest]);
    return [...top3,...rest];
}

/* ══════════════════════════════════
   BUILD
══════════════════════════════════ */
function buildGames(){
    const sec=document.createElement('div'); sec.id='games-section';
    sec.style.cssText='position:fixed;inset:0;z-index:500;opacity:0;pointer-events:none;transition:opacity 0.18s ease;display:flex;flex-direction:column;padding-top:64px;background:radial-gradient(ellipse at 50% 30%,#0d1f4a 0%,#050d1a 100%);overflow:hidden;';

    sec.innerHTML=`
    <div id="games-lobby">
      <h2 style="font-family:system-ui;font-size:22px;color:#e8f4ff;margin:0 0 4px;font-weight:800;letter-spacing:-0.02em;">🎮 Games</h2>
      <p style="font-family:system-ui;font-size:13px;color:rgba(150,200,255,0.55);margin:0 0 16px;text-align:center;">Challenge your memory and skills</p>
      <div class="game-card" id="open-puzzle">
        <div class="game-card-icon">🧩</div>
        <div class="game-card-info">
          <h3>Puzzle</h3>
          <p>Piece together a class photo</p>
        </div>
      </div>
      <div class="game-card" id="open-memory">
        <div class="game-card-icon">🧠</div>
        <div class="game-card-info">
          <h3>Memory</h3>
          <p>Place photos in the right order</p>
        </div>
      </div>
    </div>

    <div id="game-screen">
      <div id="game-header">
        <button id="game-back">←</button>
        <span id="game-title">Puzzle</span>
        <span id="game-timer">0:00</span>
        <button id="game-hint-btn">💡 Hint (3)</button>
      </div>
      <div id="diff-picker">
        <h2 id="diff-title">Choose Difficulty</h2>
        <button class="diff-btn" data-diff="easy">
          <span class="diff-icon">🌱</span>
          <div class="diff-info">Easy <small>3×2 grid · 6 pieces</small></div>
        </button>
        <button class="diff-btn" data-diff="medium">
          <span class="diff-icon">⚡</span>
          <div class="diff-info">Medium <small>4×3 grid · 12 pieces</small></div>
        </button>
        <button class="diff-btn" data-diff="hard">
          <span class="diff-icon">🔥</span>
          <div class="diff-info">Hard <small>5×4 grid · 20 pieces</small></div>
        </button>
      </div>

      <!-- PUZZLE AREA -->
      <div id="puzzle-area">
        <div style="position:relative;flex:1;display:flex;flex-direction:column;gap:8px;padding:0 4px;">
          <div id="puzzle-board"></div>
          <div id="puzzle-pieces"></div>
          <div id="leaderboard-panel" style="display:none"></div>
        </div>
        <div id="game-start-overlay">
          <div id="puzzle-preview" style="width:min(260px,70vw);border-radius:12px;overflow:hidden;box-shadow:0 8px 32px rgba(0,0,0,0.5);">
            <img id="puzzle-preview-img" style="width:100%;display:block;" src="">
          </div>
          <h2 id="game-start-title">Ready?</h2>
          <button id="game-start-btn">Start Game</button>
        </div>
        <div id="game-result">
          <div class="result-score">🎉</div>
          <h2 id="result-title">Puzzle Solved!</h2>
          <div class="result-detail" id="result-detail"></div>
          <button id="game-play-again">Play Again</button>
        </div>
        <button id="game-check-btn" style="display:none">✓ Check Answer</button>
      </div>

      <!-- MEMORY AREA -->
      <div id="memory-area">
        <div style="position:relative;flex:1;display:flex;flex-direction:column;gap:8px;padding:0 4px;">
          <div id="memory-top"></div>
          <div id="memory-bottom"></div>
          <div id="leaderboard-panel-mem" style="display:none"></div>
        </div>
        <div id="game-start-overlay-mem" style="position:absolute;inset:0;z-index:10;background:rgba(4,10,22,0.88);backdrop-filter:blur(8px);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;">
          <h2 style="font-family:system-ui;font-size:22px;color:#e8f4ff;margin:0;">Ready?</h2>
          <button id="game-start-btn-mem" style="padding:13px 36px;background:linear-gradient(135deg,#2d7fff,#7b3ff5);border:none;border-radius:16px;color:#fff;font-size:15px;font-weight:700;font-family:system-ui;cursor:pointer;">Start Game</button>
        </div>
        <div id="game-result-mem" style="position:absolute;inset:0;z-index:11;background:rgba(4,10,22,0.92);backdrop-filter:blur(12px);display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;">
          <div style="font-size:40px;">🧠</div>
          <h2 style="font-family:system-ui;font-size:24px;color:#e8f4ff;margin:0;" id="mem-result-title">Memory Complete!</h2>
          <div class="result-detail" id="mem-result-detail"></div>
          <button id="mem-play-again" style="padding:12px 32px;background:linear-gradient(135deg,#2d7fff,#1a5fc8);border:none;border-radius:14px;color:#fff;font-size:14px;font-weight:600;font-family:system-ui;cursor:pointer;margin-top:4px;">Play Again</button>
        </div>
        <button id="game-check-btn-mem" style="display:none;margin:0 8px 8px;padding:13px;background:linear-gradient(135deg,#2d7fff,#1a5fc8);border:none;border-radius:16px;color:#fff;font-size:15px;font-weight:600;font-family:system-ui;cursor:pointer;flex-shrink:0;">✓ Check Answer</button>
      </div>
    </div>`;

    document.body.appendChild(sec);
    bindGames();
}

/* ══ BIND ══ */
let currentGame=null, currentDiff=null, timerInterval=null, startTime=0, hintCount=3;
let selectedPiece=null;

function bindGames(){
    document.getElementById('open-puzzle').onclick=()=>openGameScreen('puzzle');
    document.getElementById('open-memory').onclick=()=>openGameScreen('memory');
    document.getElementById('game-back').onclick=()=>{
        stopTimer(); showLobby();
    };
    document.querySelectorAll('.diff-btn').forEach(btn=>{
        btn.onclick=()=>startDiff(btn.dataset.diff);
    });
    document.getElementById('game-hint-btn').onclick=useHint;
    document.getElementById('game-start-btn').onclick=beginPuzzle;
    document.getElementById('game-check-btn').onclick=checkPuzzle;
    document.getElementById('game-play-again').onclick=()=>{
        document.getElementById('game-result').classList.remove('show');
        showDiffPicker();
    };
    document.getElementById('game-start-btn-mem').onclick=beginMemory;
    document.getElementById('game-check-btn-mem').onclick=checkMemory;
    document.getElementById('mem-play-again').onclick=()=>{
        document.getElementById('game-result-mem').style.display='none';
        showDiffPicker();
    };
}

function showLobby(){
    document.getElementById('games-lobby').style.display='flex';
    document.getElementById('game-screen').classList.remove('active');
    currentGame=null; currentDiff=null;
}
function openGameScreen(game){
    currentGame=game;
    document.getElementById('games-lobby').style.display='none';
    document.getElementById('game-screen').classList.add('active');
    document.getElementById('game-title').textContent=game==='puzzle'?'🧩 Puzzle':'🧠 Memory';
    document.getElementById('game-hint-btn').style.display=game==='puzzle'?'':'none';
    showDiffPicker();
}
function showDiffPicker(){
    document.getElementById('diff-picker').style.display='flex';
    document.getElementById('puzzle-area').classList.remove('active');
    document.getElementById('memory-area').classList.remove('active');
    stopTimer(); resetTimer();
}
function startDiff(diff){
    currentDiff=diff; hintCount=3;
    document.getElementById('game-hint-btn').textContent=`💡 Hint (${hintCount})`;
    document.getElementById('game-hint-btn').disabled=false;
    document.getElementById('diff-picker').style.display='none';
    if(currentGame==='puzzle') setupPuzzle(diff);
    else setupMemory(diff);
}

/* ══ TIMER ══ */
function startTimer(){
    startTime=Date.now();
    timerInterval=setInterval(()=>{
        document.getElementById('game-timer').textContent=fmtMs(Date.now()-startTime);
    },500);
}
function stopTimer(){ clearInterval(timerInterval); timerInterval=null; }
function resetTimer(){ stopTimer(); document.getElementById('game-timer').textContent='0:00'; }
function elapsedMs(){ return Date.now()-startTime; }

/* ══════════════════════════════════
   PUZZLE
══════════════════════════════════ */
const DIFF_CFG={easy:{cols:3,rows:2},medium:{cols:4,rows:3},hard:{cols:5,rows:4}};
let puzzlePhoto=0, puzzleOrder=[], puzzleSlots=[], puzzleSolved=[];

function setupPuzzle(diff){
    puzzlePhoto=randPhoto();
    const img=document.getElementById('puzzle-preview-img');
    img.src=photoSrc(puzzlePhoto);
    document.getElementById('game-start-title').textContent='Memorize the image!';
    document.getElementById('game-start-btn').textContent='Start Game';
    document.getElementById('game-start-overlay').style.display='flex';
    document.getElementById('game-result').classList.remove('show');
    document.getElementById('game-check-btn').style.display='none';
    document.getElementById('puzzle-area').classList.add('active');
    renderLeaderboard('puzzle-'+diff, document.getElementById('leaderboard-panel'));
}

function beginPuzzle(){
    const {cols,rows}=DIFF_CFG[currentDiff];
    const total=cols*rows;
    puzzleOrder=shuffle([...Array(total).keys()]);
    puzzleSolved=Array(total).fill(false);
    selectedPiece=null;

    // 5 second countdown then scatter
    document.getElementById('game-start-title').textContent='Get ready…';
    document.getElementById('game-start-btn').style.display='none';
    let cd=5;
    const iv=setInterval(()=>{
        cd--;
        document.getElementById('game-start-title').textContent=cd>0?`${cd}…`:'Go!';
        if(cd<=0){
            clearInterval(iv);
            setTimeout(()=>{
                document.getElementById('game-start-overlay').style.display='none';
                document.getElementById('game-start-btn').style.display='';
                renderPuzzleBoard(cols,rows,total);
                document.getElementById('game-check-btn').style.display='';
                // Timer starts 1s after scatter
                setTimeout(startTimer,1000);
            },600);
        }
    },1000);
}

function renderPuzzleBoard(cols,rows,total){
    const board=document.getElementById('puzzle-board');
    const piecesEl=document.getElementById('puzzle-pieces');
    board.innerHTML=''; piecesEl.innerHTML='';
    board.style.gridTemplateColumns=`repeat(${cols},1fr)`;
    board.style.gridTemplateRows=`repeat(${rows},1fr)`;
    puzzleSlots=[];

    for(let i=0;i<total;i++){
        const slot=document.createElement('div');
        slot.className='puzzle-slot'; slot.dataset.idx=i;
        slot.onclick=()=>dropOnSlot(i);
        board.appendChild(slot);
        puzzleSlots.push(slot);
    }

    // Create shuffled pieces
    puzzleOrder.forEach((origIdx,pos)=>{
        const piece=makePuzzlePiece(origIdx,cols,rows);
        piece.onclick=()=>selectPiece(piece,origIdx);
        piecesEl.appendChild(piece);
    });
}

function makePuzzlePiece(origIdx,cols,rows){
    const piece=document.createElement('div');
    piece.className='puzzle-piece'; piece.dataset.orig=origIdx;
    const slotW=puzzleSlots[0]?.clientWidth||60;
    const slotH=puzzleSlots[0]?.clientHeight||80;
    piece.style.width=slotW+'px'; piece.style.height=slotH+'px';
    const wrap=document.createElement('div');
    wrap.style.cssText=`width:100%;height:100%;overflow:hidden;position:relative;`;
    const img=document.createElement('img');
    const col=origIdx%cols, row=Math.floor(origIdx/cols);
    img.src=photoSrc(puzzlePhoto);
    img.style.cssText=`position:absolute;width:${cols*100}%;height:${rows*100}%;left:-${col*100}%;top:-${row*100}%;pointer-events:none;`;
    wrap.appendChild(img); piece.appendChild(wrap);
    return piece;
}

function selectPiece(el,origIdx){
    document.querySelectorAll('.puzzle-piece').forEach(p=>p.classList.remove('selected'));
    if(selectedPiece===origIdx){selectedPiece=null;return;}
    selectedPiece=origIdx; el.classList.add('selected');
    sfx('playSoftClick');
}

function dropOnSlot(slotIdx){
    if(selectedPiece===null) return;
    const slot=puzzleSlots[slotIdx];
    const {cols,rows}=DIFF_CFG[currentDiff];
    const col=selectedPiece%cols, row=Math.floor(selectedPiece/cols);
    slot.innerHTML='';
    const wrap=document.createElement('div');
    wrap.style.cssText='width:100%;height:100%;overflow:hidden;position:relative;';
    const img=document.createElement('img');
    img.src=photoSrc(puzzlePhoto);
    img.style.cssText=`position:absolute;width:${cols*100}%;height:${rows*100}%;left:-${col*100}%;top:-${row*100}%;pointer-events:none;`;
    wrap.appendChild(img); slot.appendChild(wrap);
    slot.dataset.placed=selectedPiece;
    document.querySelectorAll('.puzzle-piece').forEach(p=>p.classList.remove('selected'));
    selectedPiece=null;
    sfx('playSoftClick');
}

function useHint(){
    if(hintCount<=0) return;
    hintCount--;
    document.getElementById('game-hint-btn').textContent=`💡 Hint (${hintCount})`;
    if(hintCount===0) document.getElementById('game-hint-btn').disabled=true;
    // Flash the correct position for 2s
    const {cols,rows}=DIFF_CFG[currentDiff];
    const total=cols*rows;
    for(let i=0;i<total;i++){
        const slot=puzzleSlots[i];
        if(!slot.dataset.placed){
            slot.style.transition='background 0.3s';
            slot.style.background='rgba(255,220,0,0.15)';
            setTimeout(()=>{slot.style.background='';},1800);
            break;
        }
    }
    sfx('playSoftClick');
}

async function checkPuzzle(){
    stopTimer(); const ms=elapsedMs();
    const {cols,rows}=DIFF_CFG[currentDiff]; const total=cols*rows;
    let correct=0;
    puzzleSlots.forEach((slot,i)=>{
        const placed=parseInt(slot.dataset.placed??'-1');
        if(placed===i){ slot.classList.add('correct'); correct++; }
    });
    const pct=Math.round(correct/total*100);
    const user=window.ChatModule?._user||sessionStorage.getItem('chatUser')||'Player';
    let lbData=null;
    if(pct===100) lbData=await lbAdd('puzzle-'+currentDiff,{name:user,ms,date:new Date().toLocaleDateString()});
    document.getElementById('result-title').textContent=pct===100?'Puzzle Solved! 🎉':`${pct}% Correct`;
    document.getElementById('result-detail').textContent=`Time: ${fmtMs(ms)} · ${correct}/${total} pieces`;
    document.getElementById('game-result').classList.add('show');
    if(lbData) renderLeaderboard('puzzle-'+currentDiff,document.getElementById('leaderboard-panel'));
}

/* ══════════════════════════════════
   MEMORY
══════════════════════════════════ */
const MEM_CFG={easy:{count:4,cols:2},medium:{count:6,cols:3},hard:{count:9,cols:3}};
let memPhotos=[], memOrder=[], memSelected=null;

function setupMemory(diff){
    const {count,cols}=MEM_CFG[diff];
    memPhotos=[]; const used=new Set();
    while(memPhotos.length<count){const n=randPhoto();if(!used.has(n)){used.add(n);memPhotos.push(n);}}
    memOrder=shuffle([...Array(count).keys()]);
    memSelected=null;

    const top=document.getElementById('memory-top');
    const bot=document.getElementById('memory-bottom');
    top.innerHTML=''; bot.innerHTML='';
    top.style.gridTemplateColumns=`repeat(${cols},1fr)`;

    // Show slots (top)
    for(let i=0;i<count;i++){
        const slot=document.createElement('div');
        slot.className='mem-slot'; slot.dataset.idx=i;
        slot.innerHTML='<span>?</span>';
        slot.onclick=()=>dropOnMemSlot(i);
        top.appendChild(slot);
    }

    // Show preview images for 7s then scatter to bottom shuffled
    memPhotos.forEach((n,i)=>{
        const slot=top.children[i];
        const img=document.createElement('img');
        img.src=photoSrc(n); img.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:6px;display:block;';
        slot.innerHTML=''; slot.appendChild(img);
    });

    document.getElementById('game-start-overlay-mem').style.display='flex';
    document.getElementById('game-result-mem').style.display='none';
    document.getElementById('game-check-btn-mem').style.display='none';
    document.getElementById('memory-area').classList.add('active');
    renderLeaderboard('memory-'+diff, document.getElementById('leaderboard-panel-mem'));
}

function beginMemory(){
    document.getElementById('game-start-btn-mem').style.display='none';
    const h=document.querySelector('#game-start-overlay-mem h2');
    h.textContent='Memorize!';
    let cd=7;
    const iv=setInterval(()=>{
        cd--;
        if(cd>0){ h.textContent=`Memorizing… ${cd}s`; }
        else{
            clearInterval(iv);
            h.textContent='Scattering…';
            setTimeout(()=>{
                document.getElementById('game-start-overlay-mem').style.display='none';
                document.getElementById('game-start-btn-mem').style.display='';
                scatterMemory();
                document.getElementById('game-check-btn-mem').style.display='';
                setTimeout(startTimer,1000);
            },600);
        }
    },1000);
}

function scatterMemory(){
    const top=document.getElementById('memory-top');
    const bot=document.getElementById('memory-bottom');
    // Reset slots
    Array.from(top.children).forEach(s=>{s.innerHTML='<span>?</span>';s.dataset.placed='';});
    bot.innerHTML='';
    memOrder.forEach(origIdx=>{
        const piece=document.createElement('div');
        piece.className='mem-piece'; piece.dataset.orig=origIdx;
        const sz=Math.min(80,bot.clientHeight-16||80);
        piece.style.width=sz+'px'; piece.style.height=sz+'px';
        const img=document.createElement('img'); img.src=photoSrc(memPhotos[origIdx]);
        img.draggable=false; piece.appendChild(img);
        piece.onclick=()=>selectMemPiece(piece,origIdx);
        bot.appendChild(piece);
    });
}

function selectMemPiece(el,origIdx){
    document.querySelectorAll('.mem-piece').forEach(p=>p.classList.remove('selected'));
    if(memSelected===origIdx){memSelected=null;return;}
    memSelected=origIdx; el.classList.add('selected');
    sfx('playSoftClick');
}

function dropOnMemSlot(slotIdx){
    if(memSelected===null) return;
    const top=document.getElementById('memory-top');
    const slot=top.children[slotIdx];
    slot.innerHTML='';
    const img=document.createElement('img');
    img.src=photoSrc(memPhotos[memSelected]);
    img.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:6px;display:block;';
    slot.appendChild(img); slot.dataset.placed=memSelected;
    document.querySelectorAll('.mem-piece').forEach(p=>p.classList.remove('selected'));
    memSelected=null; sfx('playSoftClick');
}

async function checkMemory(){
    stopTimer(); const ms=elapsedMs();
    const top=document.getElementById('memory-top');
    let correct=0;
    Array.from(top.children).forEach((slot,i)=>{
        const placed=parseInt(slot.dataset.placed??'-1');
        if(placed===i){ slot.classList.add('correct'); correct++; }
        else if(slot.dataset.placed) slot.classList.add('wrong');
    });
    const total=memPhotos.length, pct=Math.round(correct/total*100);
    const user=sessionStorage.getItem('chatUser')||'Player';
    if(pct===100) await lbAdd('memory-'+currentDiff,{name:user,ms,date:new Date().toLocaleDateString()});
    document.getElementById('mem-result-title').textContent=pct===100?'Perfect Memory! 🧠':`${pct}% Correct`;
    document.getElementById('mem-result-detail').textContent=`Time: ${fmtMs(ms)} · ${correct}/${total} correct`;
    document.getElementById('game-result-mem').style.display='flex';
    renderLeaderboard('memory-'+currentDiff,document.getElementById('leaderboard-panel-mem'));
}

/* ══ LEADERBOARD ══ */
async function renderLeaderboard(key,container){
    if(!container) return;
    container.style.display='flex';
    const data=await lbLoad(key);
    const medals=['🥇','🥈','🥉'];
    const cls=['gold','silver','bronze'];
    container.innerHTML=`<h4>🏆 Leaderboard</h4>`;
    if(!data.length){ container.innerHTML+=`<div style="font-size:12px;color:rgba(150,200,255,0.4);text-align:center;padding:10px;">No records yet</div>`; return; }
    data.slice(0,10).forEach((e,i)=>{
        const row=document.createElement('div');
        row.className='lb-row'+(i<3?' '+cls[i]:'');
        row.innerHTML=`<span class="lb-medal">${i<3?medals[i]:i+1}</span><span class="lb-name">${e.name}</span><span class="lb-time">${fmtMs(e.ms)}</span>`;
        container.appendChild(row);
    });
}

/* ══ PROFILE ══ */
function buildProfile(){
    const sec=document.createElement('div'); sec.id='profile-section';
    sec.style.cssText='position:fixed;inset:0;z-index:500;opacity:0;pointer-events:none;transition:opacity 0.18s ease;display:flex;align-items:center;justify-content:center;padding-top:64px;';
    document.body.appendChild(sec);

    const card=document.createElement('div');
    card.style.cssText='background:rgba(255,255,255,0.06);backdrop-filter:blur(28px);-webkit-backdrop-filter:blur(28px);border:1px solid rgba(100,180,255,0.15);border-radius:28px;padding:32px 28px;width:min(320px,85vw);display:flex;flex-direction:column;align-items:center;gap:14px;box-shadow:0 20px 60px rgba(0,0,0,0.5);font-family:system-ui,sans-serif;';
    card.innerHTML=`
      <div id="profile-avatar" style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#2d7fff,#7b3ff5);display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:800;color:#fff;box-shadow:0 4px 20px rgba(45,127,255,0.4);letter-spacing:-0.02em;"></div>
      <div style="text-align:center;">
        <div id="profile-name" style="font-size:20px;font-weight:700;color:#e8f4ff;"></div>
        <div id="profile-dob"  style="font-size:13px;color:rgba(150,200,255,0.55);margin-top:4px;"></div>
      </div>
      <div style="width:100%;background:rgba(255,255,255,0.05);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;color:rgba(150,200,255,0.5);">Member since</span>
          <span id="profile-since" style="font-size:12px;color:#e8f4ff;font-weight:600;">2024</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;color:rgba(150,200,255,0.5);">My best puzzle</span>
          <span id="profile-best-puzzle" style="font-size:12px;color:#e8f4ff;font-weight:600;">—</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span style="font-size:12px;color:rgba(150,200,255,0.5);">My best memory</span>
          <span id="profile-best-memory" style="font-size:12px;color:#e8f4ff;font-weight:600;">—</span>
        </div>
      </div>`;
    sec.appendChild(card);
}

async function refreshProfile(){
    const name=sessionStorage.getItem('chatUser')||'';
    if(!name) return;
    const inits=name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
    document.getElementById('profile-avatar').textContent=inits;
    document.getElementById('profile-name').textContent=name;
    // DOB from STUDENTS list in login.js — expose via window
    const dob=window._studentDob?.[name]||'';
    document.getElementById('profile-dob').textContent=dob||'';
    // Best times
    const diffs=['easy','medium','hard'];
    let bestP='—',bestM='—';
    for(const d of diffs){
        const pd=await lbLoad('puzzle-'+d);
        const me=pd.find(e=>e.name===name);
        if(me&&(bestP==='—'||me.ms<parseInt(bestP))) bestP=fmtMs(me.ms)+' ('+d+')';
        const md=await lbLoad('memory-'+d);
        const me2=md.find(e=>e.name===name);
        if(me2&&(bestM==='—'||me2.ms<parseInt(bestM))) bestM=fmtMs(me2.ms)+' ('+d+')';
    }
    document.getElementById('profile-best-puzzle').textContent=bestP;
    document.getElementById('profile-best-memory').textContent=bestM;
}

/* ══ SHUFFLE ══ */
function shuffle(a){ for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a; }

/* ══ INIT ══ */
function init(){ buildGames(); buildProfile(); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
else init();

// Expose for navbar.js
window.GameModule={ refreshProfile };
})();
