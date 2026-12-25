---
title: DuckWild
description: A trail camera that identifies animals on the device and sends the results over a LoRa mesh, so nobody has to hike out for the SD card.
image: /images/duckwild.png
alt: DuckWild logo, a mallard with radio waves for a tail
start: 2025-09
end: 2026-03
tech: Python, Raspberry Pi, computer vision, LoRa
links:
  - label: Source on GitHub
    url: https://github.com/michaelalbertslo/DuckWild
---

Most wildlife cameras save photos to an SD card that someone has to go and collect. Cellular ones are expensive and unreliable in remote areas, and most of what they capture is useless.

DuckWild is a team project that does the sorting in the field. When something moves, a Raspberry Pi takes an infrared photo, identifies the species, and sends a small packet over a LoRa mesh network. No cell service or Wi-Fi needed.

## How it works

Camera node
: Raspberry Pi with an infrared camera and a PIR motion sensor

Identification
: MegaDetector finds the animal, then SpeciesNet classifies it. About 94% accuracy on a real trail camera dataset.

Networking
: SX1262 LoRa radio running the ClusterDuck Protocol. Packets hop from node to node until they reach a gateway.

Power
: Under about 5 W on average

We rewrote ClusterDuck in Python instead of modifying the original C++, so it was easier to maintain and reuse. We also dropped hardware AI accelerators because of what they cost in power, and only run the model when motion triggers it.

## What I did

- Built the pipeline from motion sensor to camera capture
- Helped design the state machine and the overall software flow
- Wrote the setup script and the systemd service that starts everything on boot and restarts it after a crash or power loss
- Contributed to ClusterDuck packet handling and Raspberry Pi compatibility
- Made power and architecture decisions based on power measurements

## Moving to the Pi Zero 2 W

We started on a Raspberry Pi 5 and moved to the Zero 2 W to save power. It has much less memory and a slower processor, so taking and classifying a photo got a lot slower. We fixed that by keeping the SpeciesNet model loaded in memory, and by keeping one camera process running instead of starting a new one for every photo.
