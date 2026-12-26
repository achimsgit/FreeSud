# Android launch widget

After updating FreeSud, open it once. Long-press an empty area on the Android
home screen, choose Widgets and drag the FreeSud widget onto the home screen.
The exact picker steps depend on the launcher. Resize the widget if needed.

- **New game** immediately creates and opens a game at the last selected difficulty
  (Easy until a difficulty has been selected). It replaces the current game, just
  like starting a new game in the app.
- **Daily challenge** immediately opens today's Medium daily puzzle. If today's
  daily game is still in progress, it is resumed with its existing entries/time.

Widget labels and light/dark appearance follow Android's language/theme. The
app's own language preference is independent. There is no game board in the
widget, no periodic background work and no additional permission or dependency.

`plugins/withLaunchWidget.cjs` registers a non-exported system widget receiver and
copies the owned Kotlin/XML sources in `plugins/launch-widget/` during prebuild.
Both direct APK and offline F-Droid build configurations include the widget.
Never edit generated Android sources by hand.

Each button holds an immutable, explicit activity PendingIntent with a distinct
`freesud:///?quickStart=new|daily&widgetId=...` URI. It opens MainActivity directly,
without a receiver/service trampoline. Expo Router consumes the command once
after storage hydration; regular navigation does not replay it. Later taps of the
same button can start another game.

Verification should include cold/warm starts, repeated taps, returning from game
to menu, saved difficulty after restart, daily resumption, both widget actions,
both languages and a launcher resize. Real launcher/device testing is required
separately from source checks and web deep-link tests.

## 0.3.4 verification

The 32 source tests, TypeScript, lint and metadata checks pass. The native release
APK builds successfully, with the same signing certificate as 0.3.3 and Android
versionCode 7. Web checks verified repeated new-game links, restored difficulty
and an unfinished daily game's entries surviving another daily launch.

The final launcher/widget interaction test remains pending: the emulator was not
ready for installation, and Computer Use was subsequently stopped with Escape.
No successful native widget interaction or real-device test is claimed.
