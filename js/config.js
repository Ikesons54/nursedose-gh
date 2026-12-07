/* NurseDose GH - public settings.
   The publishable key is meant to be public: it only lets the app talk to the database, and
   Row Level Security decides what each signed-in person can see. NEVER put the service_role or secret key here. */
window.NurseDose = window.NurseDose || {};
window.NurseDose.config = {
  supabaseUrl: 'https://xvybwtkosrqdgfenhwpg.supabase.co',
  publishableKey: 'sb_publishable_8kPItD5IZcBa7xojxFkbzg_s-Acf1hU'
};
