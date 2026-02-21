// =============================================
//  HAND CRICKET — cricket.js
// =============================================

let totalScore  = 0;
let ballsPlayed = 0;
let detailsLog  = [];
let isGameActive = false;
let isGameOver   = false;

// ─── Quick-pick helper ────────────────────
function setShot(n) {
    if (!isGameActive || isGameOver) return;
    document.getElementById('ch_num').value = n;
    document.getElementById('ch_num').focus();
}

// ─── Start game ───────────────────────────
function startGame() {
    isGameActive = true;
    isGameOver   = false;
    totalScore   = 0;
    ballsPlayed  = 0;
    detailsLog   = [];

    const input = document.getElementById('ch_num');
    input.disabled = false;
    input.value    = '';
    input.focus();

    document.getElementById('bat-btn').style.display  = 'none';
    document.getElementById('play-btn').style.display = 'inline-block';
    document.getElementById('hints').style.display    = 'flex';
    document.getElementById('game-over').style.display = 'none';
    document.getElementById('last-ball').style.display = 'none';
    document.getElementById('details-box').style.display = 'none';

    setStatus('🏏 Game on — enter your shot (0–6)!');
    updateScore();

    // Enter key support (replace listener to avoid stacking)
    input.onkeydown = function (e) {
        if (e.key === 'Enter' && isGameActive && !isGameOver) playBall();
    };
}

// ─── Play a ball ──────────────────────────
function playBall() {
    if (!isGameActive || isGameOver) return;

    const inputField  = document.getElementById('ch_num');
    const playerShot  = Number(inputField.value);

    // Validation
    if (inputField.value === '' || isNaN(playerShot) || playerShot < 0 || playerShot > 6) {
        inputField.style.borderColor = '#e74c3c';
        inputField.focus();
        setTimeout(() => { inputField.style.borderColor = ''; }, 700);
        return;
    }

    const aiBowl = Math.floor(Math.random() * 7);
    ballsPlayed++;

    // Show last ball panel
    document.getElementById('your-shot').textContent = playerShot;
    document.getElementById('ai-ball').textContent   = aiBowl;
    document.getElementById('last-ball').style.display = 'block';

    const resultEl = document.getElementById('ball-result');
    resultEl.className = 'result-text';

    if (playerShot === aiBowl) {
        // ── OUT ──
        resultEl.textContent = '🚫 OUT! Numbers matched!';
        resultEl.classList.add('out');
        setStatus('🚫 OUT! You\'re dismissed!', 'status-out');
        detailsLog.push({ ball: ballsPlayed, you: playerShot, ai: aiBowl, result: 'OUT', score: totalScore });
        updateScore();
        endGame();

    } else if (playerShot === 0) {
        // ── DOT BALL ──
        resultEl.textContent = '⚪ Dot Ball — no runs scored';
        resultEl.classList.add('dot');
        setStatus('Dot ball! Try to score some runs...');
        detailsLog.push({ ball: ballsPlayed, you: playerShot, ai: aiBowl, result: 'DOT BALL', score: totalScore });
        updateScore();

    } else {
        // ── RUNS ──
        totalScore += playerShot;
        const runsWord  = playerShot === 1 ? 'run' : 'runs';
        const boundary  = playerShot === 6 ? ' 🎉 SIX!' : playerShot === 4 ? ' 🎊 FOUR!' : '';
        resultEl.textContent = `✅ ${playerShot} ${runsWord} scored!${boundary}`;
        resultEl.classList.add('runs');

        const statusCls = playerShot === 6 ? 'status-six' : playerShot === 4 ? 'status-four' : '';
        const statusMsg = playerShot === 6
            ? '🎉 SIX! Massive hit!'
            : playerShot === 4
            ? '🎊 FOUR! Great shot!'
            : `✅ ${playerShot} ${runsWord} added. Keep going!`;

        setStatus(statusMsg, statusCls);
        detailsLog.push({ ball: ballsPlayed, you: playerShot, ai: aiBowl, result: `${playerShot} RUNS`, score: totalScore });
        updateScore();
    }

    inputField.value = '';
    inputField.focus();
}

// ─── Update scoreboard ────────────────────
function updateScore() {
    document.getElementById('scr').textContent          = totalScore;
    document.getElementById('balls-played').textContent = ballsPlayed;
}

// ─── Status bar helper ────────────────────
function setStatus(text, cls) {
    const el  = document.getElementById('game-status');
    el.textContent = text;
    el.className   = 'game-status' + (cls ? ' ' + cls : '');
}

// ─── End game ─────────────────────────────
function endGame() {
    isGameOver   = true;
    isGameActive = false;

    document.getElementById('ch_num').disabled        = true;
    document.getElementById('play-btn').style.display = 'none';
    document.getElementById('hints').style.display    = 'none';

    // Populate summary (kept for backward compat)
    const ballsText = ballsPlayed === 1 ? 'ball' : 'balls';
    document.getElementById('final-score').innerHTML =
        `Final Score: <strong>${totalScore}</strong><br>Balls Played: <strong>${ballsPlayed}</strong>`;

    // Populate stat boxes if they exist
    const finalRuns = document.getElementById('final-runs');
    const finalBalls = document.getElementById('final-balls-stat');
    const finalSR   = document.getElementById('final-sr');
    if (finalRuns)  finalRuns.textContent  = totalScore;
    if (finalBalls) finalBalls.textContent = ballsPlayed;
    if (finalSR)    finalSR.textContent    = ballsPlayed > 0 ? Math.round((totalScore / ballsPlayed) * 100) : 0;

    setTimeout(() => {
        document.getElementById('game-over').style.display = 'block';
    }, 500);
}

// ─── Reset / New game ─────────────────────
function resetGame() {
    totalScore   = 0;
    ballsPlayed  = 0;
    detailsLog   = [];
    isGameActive = false;
    isGameOver   = false;

    const input = document.getElementById('ch_num');
    input.value    = '';
    input.disabled = true;

    document.getElementById('bat-btn').style.display   = 'inline-block';
    document.getElementById('play-btn').style.display  = 'none';
    document.getElementById('hints').style.display     = 'none';
    document.getElementById('game-over').style.display = 'none';
    document.getElementById('last-ball').style.display = 'none';
    document.getElementById('details-box').style.display = 'none';

    setStatus('🏏 Ready to bat — press Start Game');
    updateScore();
}

// ─── Toggle match details ─────────────────
function toggleDetails() {
    const box = document.getElementById('details-box');

    if (box.style.display === 'block') {
        box.style.display = 'none';
        return;
    }

    if (detailsLog.length === 0) {
        box.innerHTML = '<p>No match data yet. Start playing to see ball-by-ball details!</p>';
    } else {
        let html = '<h3>📋 Ball-by-Ball Commentary</h3>';
        detailsLog.forEach(log => {
            let cls   = '';
            let emoji = '🏏';

            if (log.result === 'OUT')       { cls = 'out-ball';  emoji = '🚫'; }
            else if (log.result === 'DOT BALL') { cls = 'dot-ball'; emoji = '⚪'; }
            else if (log.result.includes('6'))  { emoji = '🎉'; }
            else if (log.result.includes('4'))  { emoji = '🎊'; }

            html += `<p class="${cls}">
                ${emoji} <strong>Ball ${log.ball}:</strong>
                You: ${log.you} | AI: ${log.ai} → ${log.result}
                (Total: ${log.score})
            </p>`;
        });
        box.innerHTML = html;
    }

    box.style.display = 'block';
}

// ─── Init ─────────────────────────────────
console.log('🏏 Digital AI Hand Cricket — Game Ready!');
console.log('Click "Start Game" to begin batting!');