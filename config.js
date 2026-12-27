/* ==========================================================================
   Settings.
   Everything about the trip itself (villa, schedule, places) is in data/trip.js.
   supabaseUrl / supabaseKey: the database behind the Money tab and admin.html.
     The key is the PUBLISHABLE one. It is meant to be public: on its own it opens nothing.
     Never put a "secret" or "service_role" key in this file.
   siteUrl: the address used in the personal links that admin.html copies.
   googleClientId: Google sign-in, for the members (me.js) and the organiser (admin.html).
   sheetUrl: the old Google Sheet. Not used now.
   ========================================================================== */
window.APP_CONFIG = {
  "siteUrl": "https://year-end-outing.vercel.app",
  "supabaseUrl": "https://tfaxptqqduqtgrpakwro.supabase.co",
  "supabaseKey": "sb_publishable_gO3uyi2eWrBl1RIuGgpDEw_Hvl1EMEi",
  "sheetUrl": "https://script.google.com/macros/s/AKfycby2KwJv0Q5_Yy9Uk-Gs6oyPG_uqzqgk7OTcjBN5eG3rYASDmVrrCojW95eZIdMgLdWIPQ/exec",
  "googleClientId": "697249602311-eqgen5h437mlbv1ib5a004h9ap1g2unr.apps.googleusercontent.com"
};
