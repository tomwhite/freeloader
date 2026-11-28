// Players on one keyboard: keys 1-6 are the buttons for seats 1-6.
// Returns an EventTarget that dispatches the events game.js listens for.

const numSeats = 6;

// Seat for a key event: the 1-6 keys on the top row ('Digit1'...'Digit6'), otherwise null.
function seatForKey(evt) {
    const seat = Number(evt.code.match(/^Digit([1-9])$/)?.[1]);
    return seat >= 1 && seat <= numSeats ? seat : null;
}

export function keyboardPlayers() {
    const players = new EventTarget();
    const emit = (type, seat) => players.dispatchEvent(new CustomEvent(type, {detail: {seat}}));

    document.addEventListener('keydown', (evt) => {
        const seat = seatForKey(evt);
        if (seat) {
            emit('press', seat);
        }
    });
    document.addEventListener('keyup', (evt) => {
        const seat = seatForKey(evt);
        if (seat) {
            emit('release', seat);
        }
    });

    // Every seat is taken and the game starts straight away, as in the original version.
    // Deferred so the game has added its listeners before these are sent.
    setTimeout(() => {
        for (let seat = 1; seat <= numSeats; seat++) {
            emit('join', seat);
        }
        players.dispatchEvent(new Event('start'));
    });

    return players;
}
