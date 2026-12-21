## The problem

- Two people want to encrypt their conversation, so they need the same secret key.
- They have never met, and every message they send can be read by an eavesdropper.
- Diffie-Hellman (1976) lets them build a shared key in the open without ever sending it.

## Paint analogy

- Both start from the same public colour, say yellow.
- Each adds a secret colour of their own and sends the mix across.
- Each then adds their secret colour again to the mix they received.
- Both end up with yellow + Alice's colour + Bob's colour, the same final colour.
- An eavesdropper sees the yellow and both mixes, but un-mixing paint is hard, so they can't get the secret colours out.

## The maths

- Public: a prime `p` and a base `g` (a primitive root modulo `p`, so its powers cover every number from 1 to p − 1).
- Alice picks a secret `a` and sends `A = g^a mod p`.
- Bob picks a secret `b` and sends `B = g^b mod p`.
- Alice computes `B^a mod p`, Bob computes `A^b mod p`.
- Both equal `g^(ab) mod p`, because `(g^b)^a = (g^a)^b = g^(ab)`.

## Why it is secure

- Computing `g^a mod p` is fast, even for huge numbers (square-and-multiply).
- Going the other way, finding `a` from `g^a mod p`, is the discrete logarithm problem. There is no known fast way to do it.
- With `p = 23` you can just try every exponent. Real systems use primes of 2048 bits or more (about 600 digits), where trying them all is out of reach.

## What it doesn't do

- It doesn't prove who you are talking to. Someone in the middle can run one exchange with Alice and another with Bob, and relay everything.
- That's why real protocols such as TLS combine it with signatures or certificates.
- Modern systems mostly use the elliptic-curve version (ECDH), which gets the same security from much smaller keys.
