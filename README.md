# Casa Quente: winter emergency help

Hackstead Winterfest · theme: **Winter Emergency Services**

An installable web app that gives winter-emergency help on a phone, for people, communities and first responders anywhere in the world. It works offline.

## What it does
- **Two-screen start**: pick your place and you are in. A home card then invites you to finish your emergency card (health, household, contacts) when you have a minute. Your country sets the right emergency number (911, 112, 999, 000…), units and risk level.
- **Demo mode**: one tap on the welcome screen (or a switch in Settings) simulates a severe blizzard followed by a thaw, so every hazard and the EXTREME level can be seen on any day, anywhere. It is clearly labelled SIMULATED and works with no network.
- **Live cold risk** from the real forecast (Open-Meteo): feels-like temperature, snow, freezing rain, wind and thaw/flood signals, raised one level for vulnerable households.
- **SOS**: one-tap call to your country's emergency number, share your GPS location by text, full-screen emergency card for responders.
- **Emergency tools**: screen light, Morse S.O.S. flash, siren, and a **CPR beat** (110 pushes a minute, with sound, a pulsing target, a call button and a reminder to swap every 2 minutes).
- **Where am I?**: your coordinates in large digits to read to the operator, in two formats, with one-tap copy and a ready-written text.
- **Step-by-step mode**: every guide can run one step at a time in big type, with a timer for steps that take minutes, read-aloud, swipe to move on and a call button that is always in reach. It works offline.
- **11 quick guides**: hypothermia, frostbite, carbon monoxide, power outage, stuck in a car, driving, ice and shoveling, thin ice and falling through, thaw and flooding, babies/older adults/pets, heater and fire safety.
- **72-hour plan** generated from your profile, with progress tracking and print/PDF.
- **Circle**: check in on neighbors and relatives; get told who to call when they go quiet. "Visiting?" opens a safe call-and-visit script (never go in alone if there are fumes or a CO alarm). "Tell my circle I'm OK / ask them for help" opens a ready-written text to all your contacts.
- **Responder handover (prototype)**: turns your circle into a welfare-check list with the risk flags shown openly (age, living alone, infants, heating, hours without contact). Print it, copy it as text or export a CSV to hand to responders. Nothing is sent anywhere automatically; demo people are fictional and marked.
- **AI assistant**: ask anything about a winter situation. An AI model (Groq, through a small Netlify function that keeps the API key on the server) answers **only from our guides** and refuses anything else. Emergency phrases (no pulse, CO alarm sounding, gas smell, fire, someone through the ice, self-harm…) **never reach the AI**: the app answers instantly with "call now" and the right steps. If the AI is offline or unavailable, the app shows the matching guide instead.
- **Training**: two scenarios (Blackout night, Stuck in the snow) that teach when to call, visit or dial emergency services, and why carbon monoxide changes everything.
- **Offline** (service worker) and **private by design**: no accounts, and your profile, contacts and plan stay on the device. Sent over the internet: approximate coordinates to Open-Meteo for the forecast and, only when you use the AI assistant online, the messages you type there (to our server and Groq).

## Run
Serve this folder over HTTP (needed for the service worker) and open it on a phone:

    python -m http.server 8766

On iPhone: Safari → Share → **Add to Home Screen**.

## Design
The look is a lit window on a cold night: warm amber for home and safety, cool slate for the world outside, and red kept for calling for help. A soft light at the top of the screen takes the colour of the current cold risk. Icon squares are coloured by subject (ice blue for cold and water, red for fire and fumes, amber for power and travel, green for people). One icon set (Lucide, inline SVG) instead of emoji, Atkinson Hyperlegible Next for text and Bricolage Grotesque for headings, both self-hosted. Risk is always written in words as well as colour, buttons are at least 44 px, and the app respects reduced-motion settings. The text is written in short, plain sentences. The screens are built for someone who is stressed, tired or not used to apps: one status, one big emergency button and one way to ask on the home screen, three common situations as large buttons, and everything else (forecast details, extra tools, warning signs, sources) folded away until it is needed. A text-size button (Aa) switches between normal, large (the default) and extra large. See `THIRD-PARTY-NOTICES.txt` for icon and font licences.

## Built with
Plain HTML, CSS and JavaScript (no frameworks), one Netlify Function + Groq for the AI assistant, Open-Meteo API (weather + geocoding), Web Audio, Wake Lock, Geolocation, Service Worker, Web App Manifest.

## Honest notes (edit before submitting)
- Code, design and writing were produced with the help of Claude (AI) and reviewed and tested by me. Guide texts are simplified from widely published winter-safety and first-aid advice. Each guide links to official pages (NHS, Ready.gov, US National Weather Service, Red Cross) for further reading, but the links have not been checked line by line against the guide text, and the thin-ice guide has no link yet. **Check the advice against official sources before relying on it.**
- Web apps on iPhone cannot switch on the camera flashlight, so "Screen light" uses the display.
- Emergency numbers are in `js/data.js`: verify those for your country.
- The CPR beat is a timing aid for hands-only CPR on an adult, not training. The rate follows the 100 to 120 a minute given on the NHS CPR page; the short instructions next to it have not been reviewed by a professional.
- The handover list is not sent to anyone and nothing syncs between devices; it is made by a neighbour and handed over by paper, text or file. The ordering is illustrative, not a validated triage tool. It contains personal data, so there is a button to delete it.
- Alerts are computed when you open the app; a web app cannot push background alerts without a server.
- First load needs internet; after that the app shell, guides, plan and card work offline (the AI assistant and live forecast need a connection).
