import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://akhtzboyjuowdjegqknb.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFraHR6Ym95anVvd2RqZWdxa25iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjM0NDUzMjIsImV4cCI6MjA3OTAyMTMyMn0.Vl-0duy4nUMXBXH_A1pyxwEBm7XB64YuvUoe9F-Z9Zw";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
