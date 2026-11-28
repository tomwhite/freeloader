// Players on their phones, connected peer-to-peer with Trystero.
// Returns an EventTarget that dispatches the events game.js listens for, plus:
//   players.code     the room code, e.g. "K3XQ"
//   players.joinUrl  the link (or QR code) a phone opens to join
//
// Phones send messages on the 'input' action: {button: 'press' | 'release' | 'start'}.
// Each phone is told its seat through the shared 'seats' state: {userId: seat, ...}.

import {joinRoom} from 'https://esm.run/trystero@0.27.0';

export const numSeats = 6;
// Shared with controller.html, so the screen and the phones join the same room.
// identity: 'none' gives each tab its own id, so you can test with several tabs.
export const roomConfig = {appId: 'freeloader-game', identity: 'none', maxUsers: numSeats + 1};
const allSeats = Array.from({length: numSeats}, (_, i) => i + 1);  // [1, 2, ..., 6]

export function phonePlayers({controllerUrl = 'controller.html'} = {}) {
    const players = new EventTarget();
    const emit = (type, seat) => players.dispatchEvent(new CustomEvent(type, {detail: {seat}}));

    // Keep the room code in the URL, so reloading the screen reopens the same room.
    if (!location.hash) {
        location.hash = Math.random().toString(36).slice(2, 6).toUpperCase();
    }
    players.code = location.hash.slice(1);
    players.joinUrl = new URL(`${controllerUrl}#${players.code}`, location.href).href;

    const room = joinRoom(roomConfig, players.code);
    addEventListener('pagehide', () => room.leave());  // tell the phones right away when the screen closes
    room.onError((err) => console.error('room error:', err.code || err.message));

    // Which phone is in which seat. Only the screen writes it; every phone receives it.
    const seats = room.makeState('seats', {});
    const seatOf = (userId) => seats.get()[userId];

    room.onUserJoin(async ({userId}) => {
        let seat;
        await seats.set((s) => {
            seat = s[userId] ?? allSeats.find((n) => !Object.values(s).includes(n));
            return seat && !s[userId] ? {...s, [userId]: seat} : s;
        });
        if (seat) {
            emit('join', seat);
        }  // otherwise all seats are taken and this phone is ignored
    });
    room.onUserLeave(async ({userId}) => {
        const seat = seatOf(userId);
        if (seat) {
            await seats.set(({[userId]: _, ...rest}) => rest);
            emit('leave', seat);
        }
    });

    const input = room.makeAction('input');
    input.onMessage((data, {userId}) => {
        const seat = seatOf(userId);
        if (!seat) {
            return;
        }
        if (data?.button === 'press' || data?.button === 'release') {
            emit(data.button, seat);
        } else if (data?.button === 'start') {
            players.dispatchEvent(new Event('start'));
        }
    });

    return players;
}
