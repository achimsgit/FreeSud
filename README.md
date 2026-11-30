# FreeSud

Freies Android-Sudoku: offline, ohne Werbung, Konto, Tracking oder Käufe. MIT-Lizenz.

## Entwicklung

Expo SDK 58, React Native, Expo Router. `npm ci`, dann `npm start` oder `npm run android`. Android benötigt eine lokale Android-SDK-Installation. Keine EAS-Verbindung erforderlich.

`npm run check` führt Generator-Tests, Typecheck und Lint aus.

## Stand

Spielbarer erster Stand: vier Stufen, eindeutig lösbare lokal generierte Rätsel, tägliches deterministisches Rätsel, Notizen, Kandidaten, unbegrenzte Hinweise, Rückgängig, Nummer-zuerst-Eingabe, Pause, lokale Speicherung, Statistiken und dunkles Design.

Die Schwierigkeit basiert vorerst auf der Zahl der Vorgaben, nicht auf einer Bewertung logischer Lösungstechniken. Noch offen: Monatskalender, ausführlicher Spielverlauf, Ton/Vibration und Abschlussanimationen. Lokale Android-Test-APK gebaut und im Emulator gestartet; noch kein öffentliches Release oder geprüftes F-Droid-Paket. Kein Remote konfiguriert, bis das Git-Ziel bestätigt ist.


## Lokale Android-Test-APK

`npm run build:android` verwendet `ANDROID_HOME` und `JAVA_HOME`. Optional akzeptiert `scripts/build-android.ps1` die Parameter `-AndroidSdk`, `-JavaHome` und `-GradleCache`. Benötigt werden das Android SDK und CMake 3.31.6. Expo erzeugt das ignorierte native Android-Projekt automatisch.

Die Ausgabe liegt in `artifacts/FreeSud-android.apk`. Der Release-Build enthält das JavaScript-Bundle und benötigt keinen Metro-Server. Er ist mit dem generierten Entwicklungsschlüssel signiert und für private Tests vorgesehen.

Unter Windows muss ein vollständiges JDK (inklusive bin/jlink.exe) verwendet werden. Das Build-Skript setzt den C++-Treibermodus explizit, damit Windows-Kurzpfade des NDK-Compilers korrekt linken.

## Sprachen erweitern

Die Texte liegen in `src/i18n/de.ts` und `src/i18n/en.ts`. `de.ts` definiert die gemeinsamen semantischen Textschlüssel. Neue Übersetzungen erhalten `Record<keyof typeof de, string>` als Typ und werden in `src/i18n/index.ts` unter `languages` mit Anzeigename und Datums-Locale registriert. Die Sprachwahl in den Einstellungen erweitert sich automatisch.

Platzhalter wie `{count}` müssen in jeder Sprache erhalten bleiben. `tests/i18n.test.ts` prüft vollständige Übersetzungen und übereinstimmende Platzhalter. Datumsangaben, Meldungen, Hilfetexte und Screenreader-Beschriftungen verwenden dieselbe Sprache. Beim ersten Start wird eine unterstützte Gerätesprache gewählt (sonst Englisch); die manuelle Wahl bleibt lokal gespeichert. Bestehende Spielstände und Statistikdaten sind sprachunabhängig weiter nutzbar.

## Startseite, Auszeichnungen und logische Tipps

Beim Öffnen erscheint die Startseite mit Fortsetzen, neuem Spiel, täglicher Herausforderung, Tipps, Einstellungen, Statistik und elf Auszeichnungen. Erreichte Auszeichnungen erhalten Farbe; offene Ziele bleiben grau. Fortschritt wird lokal gespeichert und bestehende Ergebnisdaten werden berücksichtigt.

Die Hinweissuche in `src/game/hints.ts` untersucht zuerst Einzelkandidaten, dann versteckte Einzelkandidaten, gebundene Kandidaten und nackte Paare. Hinweise werden schrittweise erklärt und markieren die beteiligten Felder. Sie setzen keine Zahl automatisch ein. Kandidatenausschlüsse können in die Notizen übernommen werden; weitere Tipps berücksichtigen diese logischen Ausschlüsse, solange das Brett unverändert bleibt. Nicht unterstützte Situationen werden ausdrücklich benannt, mit optionalem Aufdecken einer Lösungszahl. Ein angeforderter Tipp zählt einmal als Hinweis, unabhängig von den Erklärungsschritten.

Die Hilfeseite zeigt Beispiele für alle vier Techniken. Erweiterte Notizen berechnen aktuelle Kandidaten und fragen vor dem Ersetzen bestehender Notizen nach. Auszeichnungen und alle neuen Texte sind in Deutsch und Englisch verfügbar.
