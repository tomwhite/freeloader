# Freeloader

Re-creation of a [cooperative group game](https://www.exploratorium.edu/exhibits/freeloader) from the Exploratorium in San Francisco

More [photos](https://www.chriscerrito.work/portfolio/freeloader)

## The Rules

From: https://www.exploratorium.edu/sites/default/files/pdfs/sos/Activity_7_Freeloader.pdf

1. This game will be played in a series of rounds. In each
round, all each of you has to decide is: Should I show a
token or not?
2. Each of you has a token. Behind your backs, make a fist with
one hand, either with or without the token in your hand.
3. I’ll run each round with a countdown: “5, 4, 3, 2, 1,
Show!” When you hear “Show,” everyone shows his or
her hand, which will either be holding a token or empty.
(Demonstrate.)
4. Here’s how you score points: If you’re holding a token, you
get 1 point.
5. If you’re not holding a token, but someone else in your
group is, you get 2 points.
6. But at least one person in the group has to be holding a
token. If nobody is holding a token, the game is over!
7. Feel free to talk or negotiate with other players until I start
the countdown. Do you have any questions?

## Computer version

Instead of tokens we have buttons. Press your button instead of holding a token.

To run locally:

```shell
python -m http.server
```

Then open http://localhost:8000/ and use the QR code to connect phones as controllers.
There must be at least two players to play.

Or open http://localhost:8000/?keyboard to use keys (1-6) as buttons. This is useful
for testing.
