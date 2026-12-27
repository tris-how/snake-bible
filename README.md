# Snake Bible, Android app

Every snake species known to science: 4,251 of them, with a drawn picture, four meters,
and the facts the scientific databases hold. Everything is bundled, so the app works with
no signal and sends nothing anywhere.

## Build the APK

You need Android Studio (which brings the Android SDK and a Java runtime). Nothing else.

    npm install
    npx cap sync android

Then either:

**Android Studio** — open the `android` folder, wait for Gradle, press Run with a phone
plugged in, or Build > Build Bundle(s) / APK(s) > Build APK(s).

**Command line** — `npm run apk`
The file lands at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Put it on a phone

Copy the APK to the phone and open it. Android asks once for permission to install from
this source. That is all: no Play Store, no developer account, no expiry.

For your stepfather, send the APK by email or a shared drive link and he taps it.

## Changing it

The whole app is three files in `www/`:

- `index.html` — the app: list, search, filters, profile pages, meters
- `snakes.js` — the 50 hand-researched species (descriptions, measured venom figures, artwork)
- `draw.js` — the drawing engine, which builds each snake scale by scale
- `all.json` — all 4,251 species with their traits and scored meters

Edit, then `npx cap sync android` and build again.

## Updating the species list

The Reptile Database publishes a new release around three times a year. The pipeline that
built `all.json` pulls from these, all openly licensed:

- The Reptile Database checklist (CC BY 4.0), via the `reptiledb.data` R package on GitHub
- Indian Snake Database (CC BY-SA 4.0) for venom status, common names and country lists
- SquamBase and ReptTraits for size, habitat, activity, breeding and conservation status

## The live panel

Each profile has a "Latest from the web" section that only appears when the app runs inside
claude.ai. In this APK it stays hidden, which is why the app needs no API key and costs nothing
to run. To switch it on for everyone, point it at a small server of your own holding your API
key, and change the one `SAMPLE(...)` call in `index.html` to fetch from it. Never put an API
key in the APK: anyone can unzip one and read it.

## Release build

The debug APK is fine for family. For a signed release:

    keytool -genkey -v -keystore snakebible.keystore -alias snakebible -keyalg RSA -keysize 2048 -validity 10000

Add the signing config to `android/app/build.gradle`, then `npm run release`.
Keep the keystore safe: you need the same one to update the app later.

## Credit

Taxonomy: The Reptile Database (Uetz, P., Freed, P., Aguilar, R., Reyes, F., Kudera, J. &
Hošek, J., eds.), reptile-database.org, CC BY 4.0.
Species data: Indian Snake Database by Shashwat, CC BY-SA 4.0, adapted.
Traits: SquamBase (Meiri 2024), ReptTraits (Oskyrko et al. 2024). Occurrences: GBIF.org.
This app's data is shared under CC BY-SA 4.0. The credits are also inside the app, in the
footer under "Where the facts come from".

## Easiest route: let GitHub build the APK

No Android Studio, no SDK, nothing installed. All in a browser.

1. Go to github.com/new and make a repository. Call it `snake-bible`. Private is fine.
2. On the empty repo page click **uploading an existing file**.
3. Drag in everything from this folder, including the hidden `.github` folder.
   (On a Mac press Cmd+Shift+. in Finder to see hidden folders first.)
4. Commit. The build starts on its own. Watch it on the **Actions** tab.
5. After about four minutes, open the **Releases** section on the right of the repo page
   and download `snake-bible.apk`.

Send that file to the phone and tap it. If you make the repo public, you can send the
release link straight to the phone and install from there.

Every time you change anything and commit, a fresh APK is built and the release updated.
