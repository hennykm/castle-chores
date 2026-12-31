# Castle Chores: setup guide

You'll do this once, on a computer. It takes about 30–40 minutes and everything used is free.

When you're done you'll have:
- **CastleChores.apk**: the Android app for Eliana's phone (and any other Android devices).
- **A web link** that you and your husband can open on your own phones and add to the home screen.
- **One family database** that all of the devices share.

---

## Part 1: Make the family database (Firebase), about 15 minutes

1. Go to **console.firebase.google.com** and sign in with a Google account (yours is fine).
2. Click **Create a project** and name it `castle-chores`. Turn **off** Google Analytics, then click **Create project**.
3. **Turn on the database:** in the left menu, open **Build → Firestore Database → Create database**. Pick a location near you (for example `us-central`), choose **Start in production mode**, then click **Create**.
4. **Create the family login:** go to **Build → Authentication → Get started**, then click **Email/Password**, switch it **on** and click **Save**.
   - Open the **Users** tab and click **Add user**.
   - Use an email you control (for example `ourcastle@gmail.com`, or your own email) and a password.
   - This is the **family castle login**. You'll type it once on each device; the kids never need it.
5. **Lock the database to your family:** go to **Firestore Database → Rules**. Delete what's there and paste the contents of the `firestore.rules` file from this folder. Change `your-family-email@example.com` to the email from step 4, in lowercase, then click **Publish**.
6. **Get the app's settings:**
   - Click the **gear icon → Project settings**, scroll to **Your apps** and click the **web icon `</>`**.
   - Name it `Castle Chores`. Don't tick Hosting.
   - Click **Register app**. Firebase shows a block of code with `const firebaseConfig = { ... }`.
   - Open `www/firebase-config.js` in this folder and replace the `PASTE` values with yours.
   - (Or send the block to Claude and ask it to fill the file in for you.)

> It's safe for these settings to be in the app. What protects your data is the rule in step 5: only devices signed in with your family login can read or change anything.

## Part 2: Let GitHub build the app, about 15 minutes

1. Create a free account at **github.com**.
2. Click **+ → New repository**. Name it `castle-chores`, choose **Public** (that's needed for the free web link), then click **Create repository**.
3. Click **uploading an existing file** and drag in everything from this folder **except** the `.github` folder, which upload pages often skip. Then click **Commit changes**.
4. Add the build instructions by hand:
   - Click **Add file → Create new file**.
   - Name it exactly `.github/workflows/build.yml`.
   - Paste in the contents of `.github/workflows/build.yml` from this folder, then click **Commit changes**.
5. Turn on the web link: open **Settings → Pages**, and under **Source** choose **GitHub Actions**.
6. Open the **Actions** tab. A run called **Build Castle Chores** starts on its own; if it doesn't, click it and then **Run workflow**. It takes about 5–8 minutes.
7. When it shows a green check, click the run and scroll to **Artifacts**. Download **CastleChores-android**. It's a zip with **CastleChores.apk** inside.
   - The web link for parents' phones is shown on the run page next to **web**. It looks like `https://YOURNAME.github.io/castle-chores/`.

## Part 3: Put it on Eliana's phone

1. Get `CastleChores.apk` onto her phone. You can use a USB cable, Google Drive, or email it to an account on the phone and open it in the Files app.
2. Tap the file. Android will ask to allow installing from that source (Files, Drive and so on). Allow it, then tap **Install**.
   - If you use **Family Link**, approve the install from your Family Link app if it asks.
   - Once it's installed, you can turn "install unknown apps" back off.
3. Open **Castle Chores** and type the **family castle login** once. Then set up the first professor, add Eliana in the Professor's Office, and hand her the phone.

## Part 4: Parents' phones

- **Android:** install the same `.apk`, or open the web link in Chrome and use **⋮ → Add to Home screen**.
- **iPhone:** open the web link in **Safari**, then tap **Share → Add to Home Screen**.
- Sign in with the family castle login once on each phone.

## Making changes later

When Claude gives you updated files, upload them to the same GitHub repository by dragging them onto the repository's main page and clicking **Commit**. GitHub then builds a new app on its own.
- Install the new `.apk` over the old one. Nothing is lost, because all chores, points and Galleons live in the family database.
- The web link updates by itself.
