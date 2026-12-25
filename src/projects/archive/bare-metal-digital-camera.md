---
title: Bare-metal digital camera
description: A digital camera built from an STM32, a camera module, an LCD, and an SD card, with no operating system.
image: /images/archive/camera-flowchart.webp
alt: Hand-drawn flowchart of the camera firmware
start: 2025-05
end: 2025-06
tech: C, STM32, DMA, SPI, I2C
---

I wrote bare-metal firmware for an STM32 that captures images from an OV5640 camera, shows them on an LCD, and saves them to an SD card.

- An interrupt-driven DMA pipeline moves image data in real time without losing frames.
- The peripherals are connected over SPI and I2C. I configured the registers from the datasheet timing specs and checked the bus signals on an oscilloscope.
