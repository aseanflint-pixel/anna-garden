/* Cloud login switch for this site.
   Leave SUPABASE_URL or SUPABASE_ANON_KEY empty = login is OFF and the site works exactly as before (progress stays on this device).
   To switch it on, paste the Project URL and the publishable key (sb_publishable_...) or the legacy "anon public" key.
   NEVER paste a secret key (sb_secret_...) or the service_role key here: this file is public. cloud.js refuses such keys. */
window.CLOUD_CONFIG = {
  SUPABASE_URL: "https://vepfhgwfaadviemwkmfh.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable_7OSpuOMdX2M-z62rU2KBdg_CeKkyqbZ",
  SITE: "anna-garden",
  THEME: "garden",
  LEGAL_LINKS: true,   /* privacy.html + terms.html exist at the site root: link them from the login sheets */
  MOUNT: { selector: "#save-bar", before: "#last-saved" }
};
