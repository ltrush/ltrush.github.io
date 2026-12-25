---
title: PlayTennisMarin
description: An iOS app for my mom’s tennis league in Marin County. Players enroll, pay, and report match scores.
image: /images/playtennismarin.png
alt: PlayTennisMarin app icon, white PTM lettering on a bright green rounded square
start: 2026-03
end: present
tech: React Native, Expo, Node.js, Stripe, Airtable
links:
  - label: App Store
    url: https://apps.apple.com/us/app/playtennismarin/id6792872050
  - label: playtennismarin.com
    url: https://playtennismarin.com
---

PlayTennisMarin is an iOS app for a recreational tennis league in Marin County. Players enroll in a season, pay with Apple Pay or Venmo, and report their match scores. My mom runs the league and was doing all of it by hand over email.

I built it using AI coding tools.

## What I did

- Worked with my mom to understand how she actually runs the league, where her process could be improved, and where it couldn't. She handles payments by hand, so the app writes new enrollments to a simple spreadsheet.
- Designed the app. I've always been interested in graphic design, so this part was very fun. I used one main green, one accent color, Montserrat throughout, and a fixed set of design "atoms" that get reused everywhere. There are no default iOS components in the app.
- Made decisions based on who uses it. Most players are older adults enrolling once or twice a year on their phone, so there are tooltips on the confusing fields, plain explanations of skill levels, and support for large text sizes.
- Sent TestFlight builds to my mom and her friends and fixed what they got stuck on.
- Added a loading screen with a bouncing tennis ball, and a gold scorecard that shifts as you tilt the phone after you submit a score.
- Covered the security basics: input validation on the server, verified payment webhooks, rate limiting, escaped user input in emails, and no personal data in error reports.
- Set up everything outside the app: the backend server, domain and DNS, email authentication, separate staging and production environments, Apple Pay, and App Store submission.

## How it works

The app talks to an Express backend. There's no database. Session info lives in Airtable, which my mom edits directly, and completed enrollments get written back there for her to work from.

Apple Pay enrollments finish on the server instead of on the phone. The app requests a payment intent, and a Stripe webhook completes the enrollment after the charge goes through, so someone who loses signal partway still ends up enrolled with a confirmation email. If the app can't reach live data, it falls back to the last good response, and then to a baseline shipped with the backend.

App
: React Native with Expo SDK 54, JavaScript, iOS only

Backend
: Node.js and Express on Railway

Payments
: Stripe, plus a Venmo/Zelle option

Data
: Airtable, editable by the league admin

Email
: Resend, with SPF, DKIM, and DMARC set up

Error monitoring
: Sentry

Distribution
: EAS Build, TestFlight, App Store

AI tools
: Claude for planning, Claude Code for the implementation

## What I learned

Most of my time went to things that weren't code, like whether a confirmation email asking for a Venmo payment reads as a scam, or whether the app is clear enough for an older user base.

Could I code an app from scratch by myself? Absolutely no way. This project mostly taught me how to use an agentic coding tool well: managing context windows, choosing the right model, and overseeing multiple agents. I also ended up learning a lot about DNS records, email deliverability, API rate limits, and staging environments.

## Some concepts and terms I learned

Webhook
: A webhook is triggered by a specific action in an application which will send the event details in a packet to an "endpoint" which is provided by the receiving app. The receiving app processes the information however it sees fit, and then sends back an acknowledgement.

API keys and secrets
: An API key is a sequence of characters you send with a request that proves you are who you claim to be.

SPF, DKIM, and DMARC
: SPF is a list of servers allowed to send email on your domain. DKIM attaches a signature to the email which the receiver verifies with a public key. DMARC verifies that SPF or DKIM passed and that the domain that passed matches the one in the From address, then enforces a policy on what happens when it doesn't.
