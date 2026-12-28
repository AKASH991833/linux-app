# Linux Prep 2.0

[Download Android APK](https://github.com/AKASH991833/linux-app/raw/refs/heads/main/downloads/Linux-Prep-2.0.apk) · [SHA-256](downloads/SHA256SUMS)

![Topics, Q&A and a flashcard in the mobile browser](Linux-Prep-2.0.jpg)

Linux Prep is an offline Linux system administration study app for Android and the web. Its Android package is in.linuxprep.study. Install it separately from the retired com.akash.linuxapp quiz. The previous quiz's data does not migrate automatically.

## New in 2.0

- Tap **Aa** to adjust reading size, switch appearance or set a goal of 5, 10, 20 or 30 MCQ attempts per day.
- Search for a command such as **chmod 640** to open the matching explanation.
- Study 370 flashcards across 37 topics. Global rounds prefer due cards, then new cards. **Got it** uses intervals of 1, 3, 7 and 14 days. **Review again** keeps a card available immediately. Topic review includes every card in that topic.
- Keep bookmarks and scores by updating over the signed 1.1 build without uninstalling. The signing certificate was compared with 1.1. Real-device migration remains untested.


## Android
Install the supplied self-signed APK on Android 6 or newer with a modern Android System WebView. The APK bundles the web app locally and requests no Internet permission. This build has been signature checked but has not run on physical devices. Older WebViews may not support the layout or JavaScript. Keep the original installed if you need its local progress. Rebuilding with a different signing key requires a different package name or uninstalling the previous app.

## iPhone / web
Deploy the contents of web/ as a static HTTPS site.  No server-side code or build step is needed. For local development run python -m http.server 8787 --directory web and open http://localhost:8787 on that computer.
On iPhone, open the hosted URL in Safari, use Share, Add to Home Screen and Add. Launch from the new icon while online, then check Progress for offline readiness. Opening a zip from Files does not install the app. Data stays in the current browser or standalone app storage and may be cleared by the OS. No account or cross-device sync.
Increment the cache version in sw.js before each deployment.

## Study design
37 topics, 370 base examples, 37 guided study tasks. Each topic contains 20 direct or reverse prompts, 45 pairs and 35 three-part combinations. Q&A and MCQ use the same bank. Difficulty reflects the number of matches required. Tasks are independent. No real commands run inside the app. Use a disposable VM. Some examples require additional software, configured services, admin rights, or specific paths. Do not test on production systems.

## Build and verification
Use JRE 21, Eclipse ECJ 3.38, Android platform 35 and Linux build tools 35. Set SDK to a folder containing ecj-3.38.0.jar, android-35/android.jar and android-15/ (extracted build tools). Export KEYSTORE pointing to your own keystore with one key, PASS for its password, and OUT as an absolute output APK path. Run bash build.sh. No private signing key is included.
From this directory install Python Playwright and its Chromium browser, then run python test.py. Optionally set CHROME to a Chromium executable path on Linux. Tests cover four unique choices, answer mapping, daily challenge, bookmark, persistence, offline reload with server stopped, and viewport overflow on sample pages. They do not independently validate every technical fact.
Font and icon licenses are included in web/.
