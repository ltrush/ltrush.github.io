---
title: BuddyFinder
description: A pair of handheld compasses that point at each other over LoRa, for finding your friends at a music festival with no cell service.
image: /images/compass/compass-ui.jpg
alt: BuddyFinder’s screen in the dark, showing a compass needle, a distance of 8 meters, and a bearing of 282 degrees to the paired device
start: 2026-01
end: 2026-06
tech: C++, FreeRTOS, ESP32-S3, LoRa, GNSS
---

This was my senior project at Cal Poly. Each unit gets its own position from GPS, broadcasts it over 915 MHz LoRa every 3 seconds, and draws a live compass showing the distance and bearing to the other unit. An IMU provides absolute heading, so the arrow keeps pointing at your buddy no matter how you hold the device. It doesn't need Wi-Fi, cell service, or a phone.

## Why not Meshtastic

We considered building on Meshtastic and decided against it. It's monolithic firmware that controls the display, the radio, and the UI, and it only allows custom code through a module API. We would have been fitting our compass into a large, unfamiliar codebase, and two devices don't need mesh routing anyway.

Writing our own firmware let us use FreeRTOS the way we wanted to and work through the real-time design questions ourselves: what belongs in an ISR, how tasks share data, and which core each task runs on.

## Hardware

Board
: Heltec Wireless Tracker V1.1, which has an ESP32-S3FN8 dual-core MCU, SX1262 LoRa transceiver, UC6580 GNSS receiver, and ST7735 display

Heading sensor
: Adafruit BNO055 9-DOF IMU on its own I2C bus. It does the sensor fusion onboard, so the ESP32 doesn't have to.

Display
: 160 x 80 TFT on its own SPI bus, so the radio and the display never contend

{% figure "/images/compass/architecture.png", "Block diagram of two BuddyFinder units linked over 915 MHz LoRa, each with an ESP32-S3 connected to a radio, IMU, GNSS receiver, and display", "Two units and the LoRa link between them." %}

{% figure "/images/compass/pin_assignments.svg", "Pinout of the Heltec Wireless Tracker V1.1 with GPIOs color-coded by peripheral", "Pin assignments, color-coded by peripheral." %}

## Firmware

The firmware is C++ on FreeRTOS, split across the ESP32-S3's two cores.

- **Core 0** runs the radio task, which fully owns the SX1262. An interrupt sets a flag, and the task polls it every 20 ms, reads the packet over SPI, and puts the buddy's GPS fix in a queue. It also broadcasts our own fix every 3 seconds.
- **Core 1** runs the navigation task at 20 Hz, plus an idle-priority task that drains the GPS UART into TinyGPSPlus.

RadioLib's `transmit()` busy-waits until the packet is sent, so nothing else on that core can run in the meantime. Giving the radio its own core means that wait never stalls the compass.

The tasks share data through two size-1 queues using `xQueueOverwrite` and `xQueuePeek`. Writers replace the old fix and readers look without consuming it, so everyone always sees the latest value and there are no mutexes. If nothing has been heard from the other unit for 10 seconds, the display switches to "no peer" instead of pointing at a stale position.

Each navigation tick reads both GPS fixes and the current heading, computes the distance and bearing between the two with the haversine and initial bearing formulas, and subtracts our heading from the bearing to get the arrow direction.

## Testing

- **GPS:** a stationary unit at a known point gave consistent fixes with no observable drift.
- **Range:** an outdoor walk test held a stable link at festival distances. We didn't measure the maximum range.
- **Compass:** with one unit fixed, rotating the other through known headings made the arrow counter-rotate to keep pointing at it.

## What I learned

I enjoyed thinking about the high-level architecture and breaking the project down into its sub-pieces: what data needed to be shared, how long it should persist, and how to design something efficient that was still easy to understand. Testing the components individually and then integrating them was satisfying.

This was also my first major FreeRTOS project. I'd used it on smaller class projects, but this was the first time I got to apply task design, queues, core pinning, and the trade-offs between blocking and non-blocking APIs.

## What I'd do next

The clearest next step is supporting more than two people, starting with a button to cycle through a few buddies. After that, power management, since the firmware currently never sleeps. Switching to RadioLib's interrupt-driven `startTransmit()` would close the small window during each transmit when a unit can't receive. It also needs a real enclosure with a battery, because the prototypes are bare boards on breadboards.
