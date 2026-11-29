import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Settings } from "./content";

export const settingsQuery = queryOptions({
  queryKey: ["settings"],
  queryFn: async (): Promise<Settings> => {
    const { data, error } = await supabase.from("site_settings").select("key,value");
    if (error) throw error;
    const out: Record<string, string> = {};
    for (const row of data ?? []) out[row.key] = row.value;
    return out as Settings;
  },
  staleTime: 60_000,
});

export type Announcement = { id: string; title: string; body: string; pinned: boolean; created_at: string };

export const announcementsQuery = queryOptions({
  queryKey: ["announcements", "public"],
  queryFn: async (): Promise<Announcement[]> => {
    const { data, error } = await supabase
      .from("announcements")
      .select("id,title,body,pinned,created_at")
      .eq("published", true)
      .order("pinned", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(20);
    if (error) throw error;
    return data ?? [];
  },
  staleTime: 30_000,
});
