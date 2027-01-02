
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://lgzbzcjxawzeidjybtit.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_e9tT_4WHqzUG8y_qC6PPXg_eUoZ8V0o";

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
