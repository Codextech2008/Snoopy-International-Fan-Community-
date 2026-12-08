import { createClient } from
"https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL =
"https://wpnuaoqtcqasxzqhxbpy.supabase.co";

const SUPABASE_ANON_KEY =
"PASTE_YOUR_PUBLISHABLE_KEY_HERE";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);
