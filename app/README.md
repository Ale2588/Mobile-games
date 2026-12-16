# Small Hours · app Android e iOS

L'app impacchetta con [Capacitor](https://capacitorjs.com) lo stesso sito che `tools/build.py` genera per GitHub Pages. Non c'è una seconda copia dei giochi: il sito e la sua pubblicazione restano come sono, e tutto ciò che riguarda l'app vive in questa cartella.

## Come nasce l'app

1. `python3 tools/build.py` genera `dist/` (identico al sito).
2. `python3 app/tools/prepare_www.py` copia `dist/` in `app/www/` e, solo lì, sostituisce Google Fonts con i font locali di `shell/fonts/` e aggiunge `shell/app-bridge.js` a ogni pagina e gioco.
3. `npx cap sync` copia `www/` nel progetto nativo (`android/`).

`app-bridge.js` fa quattro cose, e nel browser nessuna: copia di sicurezza dei salvataggi nelle Preferences native (ripristinata se il sistema svuota la memoria della WebView), `navigator.vibrate()` sull'aptica nativa, pausa dell'audio in background, tasto indietro di Android.

## Comandi (Node 24, Java 21, Android SDK 37)

```
cd app
npm ci
npm run sync                                  # sito → www → android
cd android && ./gradlew assembleDebug         # APK di prova: android/app/build/outputs/apk/debug/
```

L'APK di prova si chiama "Small Hours dev" e ha ID `games.smallhours.app.dev`, così convive con la versione dello store (`games.smallhours.app`).

## GitHub Actions

`.github/workflows/app.yml` compila l'APK nelle pull request che toccano `app/`, a mano da "Run workflow" e sui tag `app-vX.Y.Z` (che creano anche una Release). Le build firmate partono solo se esistono i segreti `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.

## Da sapere

- `server.hostname` e gli schemi in `capacitor.config.json` non vanno mai cambiati: i salvataggi sono legati a quell'origine.
- Font nuovi in un gioco: aggiornare `tools/fetch_fonts.py` e rilanciarlo. `prepare_www.py` si ferma se trova link a Google Fonts non coperti.
- Icona e splash si rigenerano da `resources/` con `npx capacitor-assets generate --android`. L'icona attuale è `assets/brand/icon-512.png` ingrandita a 1024: per gli store serve un originale 1024×1024.
