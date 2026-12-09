/* ==================================================================
   LIBRARY CONFIG — this is the only file you need to edit to grow
   the library. Save it, upload it to GitHub, and the site updates.
   ================================================================== */

const CONTACT_EMAIL = "KasumiFlym@Proton.me";

/* Where the contact form sends messages (via formsubmit.co, free).
   After you confirm the activation email, FormSubmit gives you a random
   code. Put it in place of your email below to hide your address, e.g.
   "https://formsubmit.co/ajax/a1b2c3d4e5f6..."  */
const CONTACT_FORM_ENDPOINT = "https://formsubmit.co/ajax/" + CONTACT_EMAIL;

/* GAME REDEEM MENU
   Typing the secret phrase as the message in the contact form opens the
   "Redeem a game" menu. Only a scrambled fingerprint (hash) of the phrase
   is stored here, so reading this file doesn't reveal it.
   To change the phrase: open admin.html → "Secret phrase" → copy the new
   hash and paste it below.
   Codes themselves are checked by your Cloudflare Worker.
   Paste your worker's address below once it's deployed, e.g.
   "https://kflym-games.yourname.workers.dev"                          */
const GAME_PHRASE_HASH = "1fedc925de3b1f279b29eee07710bfd88cc9789a434c9c76231e3b6aa83ee2fa";
const GAME_WORKER_URL = "https://library.kasumiflym.workers.dev";

/* SUBJECTS now live in catalog.js (35 categories, 580+ subjects).
   Open catalog.js to add, remove or rename subjects and topics. */

/* ------------------------------------------------------------------
   YOUR OWN GUIDES (the "K.Flym's Guides" section of the sidebar)
   Write a page as a Markdown (.md) file, put it in the "pages" folder,
   then add a line here.
   - title: the name shown in the sidebar and search
   - file:  the file name inside the "pages" folder
   - tags:  (optional) extra words that help search find it
   ------------------------------------------------------------------ */
const MY_PAGES = [
  { title: "How to use this library",       file: "how-to-use.md",           tags: "help start guide" },
  { title: "Study guide: Linear algebra",   file: "linear-algebra-guide.md", tags: "math matrices vectors study" },
];

/* Chips on the home page ("try these"). Any Wikipedia article title works. */
const SAMPLE_TOPICS = [
  "Apple", "Apple Inc.", "Moon landing conspiracy theories", "Pretzel",
  "Circadian rhythm", "Eigenvalues and eigenvectors", "Black hole",
  "Placebo", "The Library of Babel", "Scientific method",
];
