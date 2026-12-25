---
title: Wireless RGB for NZXT
description: My internship project, a prototype that controls the lights inside a PC over Bluetooth instead of cables.
image: /images/nzxt.webp
alt: PC case glowing red from an LED strip and two RGB fans
start: 2025-07
end: 2025-09
tech: Bluetooth Low Energy, nRF52840, Arduino, Raspberry Pi Pico
---

RGB fans and light strips normally need data cables running back to the motherboard, which take up headers and add clutter. During my summer internship at NZXT, I built a proof of concept that replaces those cables with Bluetooth Low Energy. One controller drives a 100-LED strip and a set of F420 RGB fans, all inside a PC case.

I designed the hardware, wrote all of the firmware, measured the radio noise inside the case, and wrote a report on what it would take to turn the prototype into a product.

## How it works

Controller
: Arduino Nano 33 BLE. It manages the connections, generates the RGB frames, and cycles lighting modes with a button.

LED strip
: A second Nano 33 BLE receives frames and drives an SK9822 strip over SPI through a 3.3V to 5V level shifter.

Fans
: A third Nano 33 BLE receives frames and forwards them over UART to a Raspberry Pi Pico, which generates the WS2812B signal.

Modes
: Live streaming at about 19 Hz, or preset animations that run from a single command

## Design decisions

- **SK9822 for the strip.** WS2812B LEDs need precise 800 kHz timing, and the Nano's Bluetooth stack interrupts the CPU too often to do that reliably in software. SK9822 uses plain SPI.
- **A Pico for the fans.** The fans only speak WS2812B, so I gave that job to a second chip that has nothing else to do.
- **A star topology.** Bluetooth Mesh adds overhead that two or three devices in one case don't need.
- **Two kinds of modes.** Streaming is more flexible, but presets use far less airtime and cause less interference.

## Measurements

A metal PC case acts like a Faraday cage and traps noise from the GPU and power supply. I measured average signal levels with an nRF52840 dongle:

| Location | Average |
| --- | --- |
| Outside the case | −91.7 dBm |
| 3 inches above the GPU | −85.9 dBm |
| Directly on the GPU | −83.9 dBm |
| Above the GPU, with my system running | −76.1 dBm |

So the inside of the case is noisier, and my own system raises the noise floor even more. Kind of obvious!

With one device connected I could send about 40 frames per second, and about 19 with two. A third device never connected reliably. The chip supports it, but the ArduinoBLE library doesn't expose the setting.

## What I recommended to NZXT

1. Move from ArduinoBLE to Nordic's nRF Connect SDK for control over connection interval, MTU, PHY, and transmit power.
2. Prefer presets over streaming, and only consider Bluetooth Mesh beyond a single case.
3. Design the antenna into the case from the start, and schedule EMC pre-compliance testing early.

## Lessons and regrets

I'm proud of the work I did on this project, but there are a few decisions I'd make differently.

Sticking with Arduino was the biggest one. Its libraries hid the parts of the chip I needed most, and I would have learned more by working at a lower level. To be clear on why I stuck with it: the goal was to prove the concept was feasible, not to ship a product, and Arduino got me to a working prototype much faster than Nordic's SDK would have.

I also wish I had looked into synchronization, like packaging an animation start time with the data. BLE's connectionless mode would have helped too. The controller puts the RGB data in its advertising packets, and the lights just listen for it without ever connecting.
