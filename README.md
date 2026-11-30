# FreeSod

Freies Android-Sudoku: offline, ohne Werbung, Konto, Tracking oder Käufe. MIT-Lizenz.

## Entwicklung

Expo SDK 58, React Native, Expo Router. `npm ci`, dann `npm start` oder `npm run android`. Android benötigt eine lokale Android-SDK-Installation. Keine EAS-Verbindung erforderlich.

`npm run check` führt Generator-Tests, Typecheck und Lint aus.

## Stand

Spielbarer erster Stand: vier Stufen, eindeutig lösbare lokal generierte Rätsel, tägliches deterministisches Rätsel, Notizen, Kandidaten, unbegrenzte Hinweise, Rückgängig, Nummer-zuerst-Eingabe, Pause, lokale Speicherung, Statistiken und dunkles Design.

Die Schwierigkeit basiert vorerst auf der Zahl der Vorgaben, nicht auf einer Bewertung logischer Lösungstechniken. Noch offen: Monatskalender, ausführlicher Spielverlauf, erklärende Strategiehinweise, Ton/Vibration und Abschlussanimationen. Noch kein geprüftes Android-Release oder F-Droid-Paket. Kein Remote konfiguriert, bis das Git-Ziel bestätigt ist.
