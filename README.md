# Linux Prep 6.0

[Download the signed Android APK](https://github.com/AKASH991833/linux-app/raw/refs/heads/main/downloads/Linux-Prep-6.0.apk) · [Checksums](downloads/SHA256SUMS)

![Mobile browser preview of LVM, boot and permissions diagrams](Linux-Prep-6.0.jpg)

Linux Prep is an offline study app for Linux system administration. The Android package is in.linuxprep.study. Version 6.0 uses the signing certificate of Linux Prep 5.1. Update in place to retain local progress. The older com.akash.linuxapp quiz is a separate app.

## What changed in 6.0

- Home and Profile include Job preparation. Visual notes has 60 labeled SVG diagrams with Kalam lettering. The opening lesson of each topic includes its diagram. Other lessons and Q&A offer an expandable view.
- Voice interview supports English and Hindi dictation via an installed Android speech provider or a supporting browser. The app stores the transcript locally. The provider may use a network connection. You compare the answer yourself.
- Revision calendar groups rated cards into today and the next 15 days. Remembered cards return after 1, 3, 7 and 15 days. The last interval repeats. A missed card stays due today.
- The simulated terminal supports simple echo redirection, literal grep, sort, wc -l, head and tail. Five new guided server repairs have scripted responses and verification steps. Try echo red > log followed by grep red log.
- Job readiness measures study progress, not employment prospects. The checklist weights topic practice 35%, terminal labs 25%, repairs 15%, graded exercises 15% and interview self-review 10%. Unique completions earn XP. Every 250 XP gives a new level.
- Run python six_checks.py with Playwright Chromium to test the new features including a mocked speech callback. Real microphone, Android installation and iPhone behavior require physical-device testing.

![Voice practice, readiness and server repair](Linux-Prep-6.0-Features.jpg)

## What changed in 5.1

- Continue the most recent unfinished quiz on Home or choose from the latest three on Practice. Your current question and answers are saved on this device. Selecting Pause or Back freezes a practice timer. Closing the app without pausing leaves the deadline active.
- Practice → Topic revision ranks topics by the number of outstanding mistakes. Choose a topic and the number of questions to retry. A correct retry clears that mistake.
- Practice → Quiz history lets you practise questions skipped in earlier rounds.
- Run resume_checks.py alongside the existing checks to verify reload, timer expiry, scoring and retries in Chromium.

## What changed in 5.0

- Dark Liquid Glass is the default. Choose blur strength under Aa or switch to light or AMOLED. All visual assets work offline.
- The default Compact keypad has A–D in one row. Classic and Tiles retain the hand switch. Long options use rows in Tiles.
- Enter a positive whole number up to the available question count or use the 8, 10, 15 and 20 presets. A topic has 100 items before filters. The timed exam allows 1–100 questions at one minute each.
- Scores show correct, wrong, skipped, points, time and attempted accuracy. Wrong answers are expanded first with both answers and explanations. Practice → Quiz history keeps the latest ten completed rounds on the device. Retry individual items or all mistakes. The separate mistake list reflects your latest answer. Clearing app data removes history.
- Mobile Chromium checks cover custom counts, validation, scoring, persistence after reload and retries. Physical device testing is pending.

![Three quiz layouts, Classic, Tiles and Compact](Quiz-Layouts-5.0.jpg)

## What changed in 4.1

- The Learn and Q&A tabs use a book layout with Source Serif 4, chapter navigation, examples and a Hindi takeaway. Aa switches fonts. Each of the 60 topics has a new practical explanation shared across its lessons. Selected examples have output checks.
- Practice and timed exams have a fixed A–D keypad. Tap the hand label to switch sides. In portrait the next action sits below the keys. Practice supports immediate feedback and expanded explanations.
- Android confirmation dialogs are enabled for exam submission and other prompts.

## What changed in 4.0

- A weekly activity tracker and daily plan link the current lesson to practice. Change the display name, text size and line spacing in Aa. The 25/5 focus timer uses the device clock and does not send background alarms.
- The 60 topics now present ten short example-based lessons each. Mark a lesson read to advance. Review the topic's spoken interview question and compare your answer to a model response and a Hindi takeaway. These 60 prompts complement the 20 role prompts. Ten selected topics compare common RHEL and Ubuntu configurations.
- Pick a 10 or 20 question practice set. Select unseen or previously missed items, shuffle, set a time limit, optionally deduct a quarter point per error and choose when to show explanations. Expert selects the final 20 existing advanced matching items. Hindi instructions help with question format. The technical content remains primarily English with Hinglish notes.
- Post-round review separates accuracy on attempted questions from overall points. Retry incorrect or skipped items. The separate timed exam mode retains pause and review flags.
- The release has been tested in mobile Chromium layouts. No physical-device upgrade test was performed.

## Study paths

Choose a question count before a topic round, daily challenge, mock or timed exam. Topic practice prioritizes unseen items. At the end review missed answers or retry them. The full Q&A bank remains available for reading.

- **Home** has role interview practice, a searchable offline study helper, 30/60/90 day plans and career preparation tips. The helper searches existing lessons and incidents. It does not call an AI service.
- **Learn** covers 60 topics with English explanations and Hinglish tips. The 600 command or concept examples generate 6,000 practice prompts. Each topic has 20 single prompts, 45 pairs and 35 triples. These are combinations, not 6,000 independently authored questions. Q&A and MCQ share a bank. Review highlighted examples under Saved.
- **Terminal** simulates a small set of commands in memory. Type help for syntax. Ten guided exercises, ten incident tickets and five repair scenarios use simulated output and limited validation. Use a real lab VM to practice beyond these commands. No SSH connection or native shell runs. The skills lab adds 100 mode exercises, 100 subnet exercises and 100 LVM calculations.
- **Practice** has 100 generated papers with 1 to 100 questions, one minute per question, optional negative marking, review flags and pause. Quick challenges and flashcards are separate. The interview room has 20 authored prompts across ten categories, spoken prompts where supported, typed answers and models for self-review. Use keyboard dictation for speech input where available.
- **Profile** shows activity estimates, topic progress, badges and a notebook. The notebook prints via the device print dialog. Export copies private study data as JSON. Store it privately and use Restore to import on another device. A restore replaces notes, bookmarks, study records and saved scores. Appearance settings and unfinished exams are not transferred. There is no automatic cloud sync. Browser storage and app data can be cleared.
- Calendar reminders require saving the event in your calendar. Update links open GitHub. No background updater or built-in notification service. Android speech, haptics, print and calendar depend on installed device services.

## Web and iPhone

Host the contents of web/ on HTTPS. For local browser development use python -m http.server 8787 --directory web then open http://localhost:8787. On iPhone, open your hosted address in Safari and choose Share → Add to Home Screen. Launch once online and check Profile for cache status before disconnecting. Change the cache version in web/sw.js when updating assets.

## Build

Use JRE 21, Eclipse ECJ 3.38, Android platform 35 and Linux build tools 35. Set SDK to a directory containing ecj-3.38.0.jar, android-35/android.jar and android-15/ (extracted build tools). Export KEYSTORE pointing to your own single-key keystore, PASS for its password, and OUT as an absolute APK output path. Run bash build.sh. Keep signing credentials private. A different signing key cannot update an existing installation.

Android minimum SDK is 23 and a modern System WebView is required. Browser tests are not a physical device compatibility guarantee.

## Verification

From this directory install Python Playwright and its Chromium browser. Optionally set CHROME to the executable path. Run python test.py for 320 and 390 pixel mobile browser tests, choice mapping and offline reload. Run python checks.py for simulated labs, skills calculations, timed exam state, notes, export/restore and highlighting. These checks do not establish the accuracy of every lesson. Font and icon licenses are in web/.
