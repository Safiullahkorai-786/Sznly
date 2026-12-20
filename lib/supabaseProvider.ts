/**
 * @deprecated Use getSupabaseBrowserClient from ./supabaseClient in client
 * components. Server-side cookie handling belongs in a request-scoped helper
 * and will be added with the authentication phase.
 */
export { getSupabaseBrowserClient, supabaseClient as supabase } from "./supabaseClient";
