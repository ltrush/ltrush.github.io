---
title: Reliable file transfer over UDP
description: A file transfer protocol that survives lost, corrupted, and out-of-order packets.
image: /images/archive/Sliding-Window-Protocol.jpg
alt: Sliding window protocol diagram showing a lost frame being resent
start: 2025-05
tech: C, UDP sockets
links:
  - label: Source on GitHub
    url: https://github.com/ltrush/udp-reliable-transfer
---

UDP doesn't guarantee that packets arrive, arrive in order, or arrive intact. I wrote a client and server in C that add those guarantees back, similar to what TCP does.

## How it works

- A **selective-reject sliding window** keeps several packets in flight at once.
- **Cumulative acknowledgments** (RR) move the window forward, and **targeted retransmissions** (SREJ) resend only the packets that were lost or corrupted.
- A **checksum** catches bit errors.
- An **EOF/ACK handshake** makes sure both sides agree that the transfer is done.

The server forks a process for each client and keeps a circular send window. The client buffers packets that arrive out of order, asks for the missing ones, and writes the rebuilt file to disk.

I tested it by injecting packet loss and corruption, and checked that files came through correctly across different error rates, window sizes, and file sizes.
