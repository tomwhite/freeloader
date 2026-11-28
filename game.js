// Freeloader game logic for the main screen.
//
// The game knows nothing about where input comes from. It is given a `players`
// EventTarget that dispatches these events (seats are numbered 1-6):
//
//   join    {detail: {seat}}  a player took a seat
//   leave   {detail: {seat}}  a player left (also counts as a release)
//   press   {detail: {seat}}  button down
//   release {detail: {seat}}  button up
//   start                     begin the game
//
// See keyboard.js for an example source of these events.

const maxSeats = 6;
const minPlayers = 2;  // a game can't start with fewer players than this
export const circleColors = ['#fb263b', '#feba30', '#fcee36', '#b3f36a', '#1272f5', '#cf67f9'];

export function startGame(players) {
    let rounds = 0;
    let started = false;
    let gameOver = false;
    const scores = Array(maxSeats).fill(0);
    const buttons = Array(maxSeats).fill(false);
    const joined = Array(maxSeats).fill(false);   // playing in this game
    const present = Array(maxSeats).fill(false);  // in the seat right now

    const timerEl = document.querySelector('#timer');
    const messageEl = document.querySelector('#message');
    const lobbyMessageEl = document.querySelector('#lobby_message');
    const highScoreEl = document.querySelector('#high_score');
    const mostRoundsEl = document.querySelector('#most_rounds');

    // One circle per seat, hidden until a player joins that seat.
    const circlesRow = document.querySelector('#circles');
    const circleEls = [];
    const playerEls = [];
    for (let i = 0; i < maxSeats; i++) {
        const circle = document.createElement('div');
        circle.className = 'score_circle';
        circle.hidden = true;
        circle.style.setProperty('--circle-color', circleColors[i]);
        circle.innerHTML = `<span id="player${i + 1}">0</span>`;
        circlesRow.append(circle, ' ');
        circleEls.push(circle);
        playerEls.push(circle.firstElementChild);
    }

    // Seat numbers outside 1-6 are ignored.
    function onSeat(type, handler) {
        players.addEventListener(type, (evt) => {
            const i = evt.detail?.seat - 1;
            if (i >= 0 && i < maxSeats) {
                handler(i);
            }
        });
    }
    onSeat('join', (i) => {
        joined[i] = present[i] = true;
        circleEls[i].hidden = false;
        lobbyMessageEl.textContent = '';
    });
    onSeat('leave', (i) => {
        buttons[i] = present[i] = false;
        if (!started) {  // in the lobby, free the seat; during a game, keep the player's score on screen
            joined[i] = false;
            circleEls[i].hidden = true;
        }
    });
    onSeat('press', (i) => {
        buttons[i] = true;
    });
    onSeat('release', (i) => {
        buttons[i] = false;
    });
    // 'start' begins the first game from the lobby, or a new game after game over.
    players.addEventListener('start', () => {
        if (started && !gameOver) {
            return;  // a game is already running
        }
        if (present.filter(Boolean).length < minPlayers) {
            const notice = `At least ${minPlayers} players are needed to start.`;
            if (started) {
                messageEl.textContent = `Game over! ${notice}`;
            } else {
                lobbyMessageEl.textContent = notice;
            }
            return;
        }
        if (!started) {
            started = true;
            document.body.classList.add('playing');  // switch from the lobby view to the game view
            countdown(updateScores);
        } else {
            newGame();
        }
    });

    // Players who left during the last game are dropped; everyone else starts again from 0.
    function newGame() {
        gameOver = false;
        rounds = 0;
        messageEl.textContent = '';
        for (let i = 0; i < maxSeats; i++) {
            joined[i] = present[i];
            circleEls[i].hidden = !present[i];
            scores[i] = 0;
            playerEls[i].textContent = 0;
        }
        countdown(updateScores);
    }

    function today() {
        const d = new Date();
        return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    }

    // Daily records are stored as {date, <field>: value} and only count for today.
    function getDaily(key, field) {
        try {
            const saved = JSON.parse(localStorage.getItem(key));
            return saved?.date === today() ? saved[field] : 0;
        } catch {
            return 0;  // nothing saved yet, bad data, or storage blocked
        }
    }
    function updateDaily(key, field, value, el) {
        if (value > getDaily(key, field)) {
            try {
                localStorage.setItem(key, JSON.stringify({date: today(), [field]: value}));
            } catch {
                // ignore error
            }
        }
        el.textContent = getDaily(key, field);
    }

    // Re-read the records so the display resets to 0 after midnight, even between games.
    function showDailyRecords() {
        highScoreEl.textContent = getDaily('highscore', 'score');
        mostRoundsEl.textContent = getDaily('mostrounds', 'rounds');
    }
    showDailyRecords();
    setInterval(showDailyRecords, 60 * 1000);

    function showTimer(text) {
        timerEl.textContent = text;
        timerEl.classList.toggle('now', text === 'NOW!');
    }
    // Counts 5, 4, 3, 2, 1, then shows "NOW!" and calls callback.
    function countdown(callback) {
        let c = 5;
        showTimer(c);
        const interval = setInterval(() => {
            c--;
            if (c > 0) {
                showTimer(c);
            } else {
                clearInterval(interval);
                showTimer('NOW!');
                callback();
            }
        }, 1000);
    }
    function updateScores() {
        if (!buttons.some(Boolean)) {
            messageEl.textContent = 'Game over!';
            gameOver = true;
            return;
        }
        rounds++;
        buttons.forEach((pressed, i) => {
            if (joined[i]) {
                scores[i] += pressed ? 1 : 2;
                playerEls[i].textContent = scores[i];
            }
        });
        updateDaily('highscore', 'score', Math.max(...scores), highScoreEl);
        updateDaily('mostrounds', 'rounds', rounds, mostRoundsEl);
        setTimeout(() => countdown(updateScores), 1000);  // leave "NOW!" up for a second
    }
}
