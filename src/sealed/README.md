# SealedCheck

Three banks find out whether one customer's cash deposits reach a limit **together**. They learn that one yes or no. They do not learn the total or each other's amounts.

**Live demo: https://63shivendra.github.io/portfolio/sealed/**

The problem is called structuring, or smurfing: a customer splits a large sum across banks to stay under the limit at each. No bank can see it alone, and none may hand its records to the others.

A personal project. All amounts are invented, and nothing here comes from NPCI systems.

## How a run works

1. **Connect.** Each pair of banks agrees on keys with X25519 and ML-KEM-768 together. ML-DSA-65 signatures prove who is on the other end. Messages use ChaCha20-Poly1305 with counters, so replays fail. (`link.ts`)
2. **Split.** Each amount is 10 bits, in thousands of rupees. Every bit is Shamir-shared among the three banks and committed to with a Pedersen commitment. (`shamir.ts`, `bank.ts`)
3. **Check.** For every bit, a zero-knowledge OR-proof shows the hidden value is 0 or 1. Each bank also checks that its private share matches the public commitment (Pedersen verifiable secret sharing). (`bit-proof.ts`, `bank.ts`)
4. **Calculate.** The banks run a binary adder and a comparison on shares only. Each multiplication is one round of re-sharing (Ben-Or, Goldwasser and Wigderson, with the Gennaro, Rabin and Rabin simplification). (`circuit.ts`)
5. **Open.** Fresh sharings of zero are added, then only the answer bit is rebuilt. If the three shares are not on one line, the banks discard it. (`protocol.ts`)

## What is written from scratch

Secret sharing, commitments, proofs, the circuit and the protocol. The primitives underneath (ristretto255, X25519, ML-KEM, ML-DSA, ChaCha20-Poly1305, SHA-2, HKDF) come from the [noble](https://paulmillr.com/noble/) libraries. Writing those by hand would be a mistake.

## What it protects against, and what it does not

| Threat | Result |
| --- | --- |
| One curious bank that follows the rules | Learns its own amount and the answer |
| A negative or out-of-range amount | Refused: the proof fails |
| A message changed, repeated or reordered on the way | Refused by the link |
| A false share announced at the end | Noticed, though not who sent it |
| Traffic recorded now and attacked by a quantum computer later | Should stay hidden: the links use ML-KEM, and the commitments and proofs hide perfectly |
| **Two banks working together** | **Not protected.** Two shares reveal the secret |
| **A bank that cheats during the calculation** | **Not detected.** It could spoil the answer and may learn a little from the result |
| **A quantum computer during a run** | **Not protected.** It could forge the proofs |

A bank can also lie about its amount by entering a valid but false number. No cryptography fixes that.

All three banks run inside one browser tab in the demo. The code has not been audited and is not for production use.

## Tests

```bash
npm test
```

The tests compare the shared calculation with ordinary arithmetic in 311 cases, forge proofs, replay and reorder messages, swap identities, and run each attack from the demo. They run before every deployment.
