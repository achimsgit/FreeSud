# Datenschutz / Privacy — FreeSud 0.4.0

Maintainer: Achim Dannecker, https://github.com/achimsgit/FreeSud/issues.

## Deutsch

FreeSud benötigt kein Konto und enthält keine Werbung, Analyse-, Tracking- oder Zahlungsdienste. Rätsel und Hinweise entstehen auf dem Gerät. Spielstand, Notizen, Einstellungen, Statistiken und Erfolge bleiben lokal. Das gesamte Sudoku funktioniert ohne Internet. Automatische Remote-Code-Updates und Android-Backups sind ausgeschaltet.

Bei der weiteren freiwilligen Funktion «Auf neue Version prüfen» wird erst nach Tippen die öffentliche GitHub-Releases-API für achimsgit/FreeSud kontaktiert. GitHub erhält dabei Verbindungsdaten wie IP-Adresse und HTTP-Header, aber keinen Spielstand und kein Konto oder Token. Ein APK-Download öffnet sich auf Wunsch im Browser. Im F-Droid-Modus sind Internetberechtigung, Updateprüfung und Vorschlagskanal deaktiviert; dort übernimmt der Store-Client Updates.

Die freiwillige Funktion «Vorschläge» ist zunächst ungekoppelt und macht keine Netzwerkanfragen. Erst nach ausdrücklicher Kopplung mit dem persönlichen FreeSud-Code werden selbst verfasste Nachrichten auf Knopfdruck verschlüsselt an ntfy.sh übertragen. Enthalten sind Text, Kategorie, App-Version und ausgewählte Sprache. Zufällige Nachrichtenkennungen sowie ein nur für diese Kopplung erzeugter öffentlicher Geräteschlüssel und Signaturen dienen der Zuordnung und Prüfung. Keine Spielstände, Bilder oder Geräte-Werbekennungen werden automatisch beigefügt. Nach Kopplung ruft die aktive App einmal pro Minute verschlüsselte Rückfragen und Fertigmeldungen ab. Bei geschlossener App läuft kein Hintergrunddienst. Android INTERNET wird dafür benötigt; Netzwerkstatus, Kamera, Mikrofon und gemeinsamer Dateispeicher werden nicht benötigt.

ntfy.sh sieht IP-Adressen, Zeitpunkte, Grösse und zufällige Kanalnamen, aber nicht den verschlüsselten Inhalt. Die Zwischenspeicherung ist zeitlich begrenzt, normalerweise etwa zwölf Stunden. Längere Offlinezeiten können zu Verlusten führen. «Gesendet» bestätigt nur die Annahme durch den Transportdienst. Der persönliche Empfänger erhält nach Geräteprüfung den Text. Auf seinem Rechner liest der beauftragte Codex-Task die verifizierten Vorschläge für die gewünschte Prüfung; ihre Inhalte werden dadurch Bestandteil dieses Codex-Chats. Die Entschlüsselungsschlüssel gehören nicht ins Git-Repository oder in öffentliche Dateien.

Der Kopplungscode wird nur nach Tippen auf «Aus Zwischenablage koppeln» gelesen. Geräte- und Kopplungsschlüssel liegen in Expo SecureStore. Entwürfe bleiben im Arbeitsspeicher; ungesendete Nachrichten und empfangene Antworten werden verschlüsselt lokal gespeichert. «Kopplung trennen» entfernt diese lokalen Feedbackdaten und beendet Netzwerkanfragen; bereits zugestellte Nachrichten beim Empfänger werden dadurch nicht gelöscht. Die App exportiert diese Schlüssel nicht. Neuinstallation oder Datenlöschung erfordert eine neue Freigabe am Empfänger.

Lokale Spieldaten lassen sich in Android über «Speicherinhalt löschen» oder Deinstallation entfernen. Ohne separate Gerätesicherung gehen sie verloren. Es gibt keine Cloud-Synchronisierung der Spielstände. Freiwillige Besuche der GitHub-Seite unterliegen auch den Regeln dieses Dienstes.

## English

FreeSud requires no account and contains no ads, analytics, tracking or payment services. Puzzles and hints are generated on the device. Games, notes, settings, statistics and achievements stay local. All Sudoku gameplay works offline. Remote code updates and Android backups are disabled.

The other optional feature, Check for a new version, contacts the public GitHub releases API for achimsgit/FreeSud only after a tap. GitHub receives connection metadata such as IP address and HTTP headers, but no game data, account or token. An APK download opens in the browser on request. In F-Droid mode internet permission, in-app update checks and suggestions are disabled; the store client handles updates.

Suggestions start unpaired and perform no network requests. Explicit personal pairing enables encrypted messages, sent through ntfy.sh only when you tap Send. Messages include your text, category, app version and selected language. Random message identifiers, a public device key generated only for this pairing and signatures are used for matching and verification. No game boards, pictures or advertising identifiers are added automatically. After pairing, an active foreground app checks encrypted questions and completion notices once a minute. There is no background service or push notification. Android INTERNET permission is used for this feature; network-state, camera, microphone and shared-storage permissions are unnecessary.

ntfy.sh sees IP addresses, timings, sizes and random channel names, but not encrypted content. Messages are cached temporarily, normally about twelve hours; longer offline periods may cause loss. A successful send confirms relay acceptance only. The personally paired receiver can read the message after verifying device identity. On that computer, the requested Codex task reads verified suggestions for review; their contents become part of this Codex conversation. Keys must never be published or committed.

Clipboard access occurs only after you tap Pair from clipboard. Pairing and device secrets are kept in Expo SecureStore. Drafts stay in memory; pending sends and received replies are stored locally encrypted. Disconnect removes these local feedback records and stops requests; it does not delete messages already delivered to the receiver. Keys are not exported. Reinstallation or clearing app data requires new receiver approval.

Clear Android application storage or uninstall to delete local game data. Without a separate device backup, it is lost. No cloud game sync is provided. Voluntary GitHub visits are also subject to that service's rules.
