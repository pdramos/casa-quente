# Casa Quente — Winter Emergency Companion

Hackstead Winterfest · theme: **Winter Emergency Services**

An installable, offline-capable web app that helps people, communities and first responders **prepare for, manage and respond to** winter emergencies anywhere in the world.

## What it does
- **Personalized onboarding**: country, city, age, health, household and heating. Sets the right emergency number (911, 112, 999, 000…), units and risk level.
- **Live cold risk** from the real forecast (Open-Meteo): feels-like temperature, snow, freezing rain, wind and thaw/flood signals, raised one level for vulnerable households.
- **SOS**: one-tap call to your country's emergency number, share your GPS location by text, full-screen emergency card for responders.
- **Emergency tools**: screen light, Morse S.O.S. flash, siren.
- **9 quick guides**: hypothermia, frostbite, carbon monoxide, power outage, stuck in a car, driving, ice and shoveling, thaw and flooding, babies/older adults/pets, heater and fire safety.
- **72-hour plan** generated from your profile, with progress tracking and print/PDF.
- **Circle**: check in on neighbors and relatives; get told who to call when they go quiet.
- **Responder view**: prioritizes who to reach first (demo data is fictional and marked as such).
- **Ask Casa Quente**: type a situation, get the matching verified guide. Red-flag phrases (e.g. "unconscious") go straight to "call now". No AI is used, so it cannot invent advice.
- **Training**: two scenarios (Blackout night, Stuck in the snow) that teach when to call, visit or dial emergency services, and why carbon monoxide changes everything.
- **Offline** (service worker) and **private** (no accounts, data stays on the device).

## Run
Serve this folder over HTTP (needed for the service worker) and open it on a phone:

    python -m http.server 8766

On iPhone: Safari → Share → **Add to Home Screen**.

## Built with
Plain HTML, CSS and JavaScript (no frameworks, no build step), Open-Meteo API (weather + geocoding), Web Audio, Wake Lock, Geolocation, Service Worker, Web App Manifest.

## Honest notes (edit before submitting)
- Code written with the help of Claude (AI) and reviewed and tested by me. Guide texts are simplified from widely published winter-safety and first-aid advice. **Check them against official sources before submitting.**
- Web apps on iPhone cannot switch on the camera flashlight, so "Screen light" uses the display.
- Emergency numbers are in `js/data.js`: verify those for your country.
- The responder view does not sync between devices; it demonstrates the prioritization logic with fictional data.
