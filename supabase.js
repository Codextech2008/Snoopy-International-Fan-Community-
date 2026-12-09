import { createClient } from
"https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL =
"https://wpnuaoqtcqasxzqhxbpy.supabase.co";

const SUPABASE_ANON_KEY =
"sb_publishable_6XY9wlKgHKR6lSFL5YuCbQ_FxebWbKY";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_ANON_KEY
);
