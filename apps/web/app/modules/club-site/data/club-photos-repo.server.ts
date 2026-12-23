import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "~/shared/models/database.types";

const PHOTO_BUCKET = "club-site-photos";
const PHOTO_LIMIT = 24;

/**
 * Stand-in for the table added by migration 0027, which the generated types do not
 * have yet. Remove it once codegen has run after the migration reaches production.
 */
type DatabaseWithClubPhotos = Database & {
  public: {
    Tables: {
      club_site_photos: {
        Row: {
          id: string;
          club_site_id: string;
          storage_path: string;
          alt: string;
          caption: string | null;
          taken_on: string | null;
          width: number;
          height: number;
          sort_order: number;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [
          {
            foreignKeyName: "club_site_photos_club_site_id_fkey";
            columns: ["club_site_id"];
            isOneToOne: false;
            referencedRelation: "club_sites";
            referencedColumns: ["id"];
          },
        ];
      };
    };
  };
};

/** The club page's photos in the owner's order. Needs the service role. */
export async function listClubPhotos(
  serviceClient: SupabaseClient<Database>,
  communityId: string,
) {
  const client = serviceClient as unknown as SupabaseClient<DatabaseWithClubPhotos>;
  const { data, error } = await client
    .from("club_site_photos")
    .select("id, storage_path, alt, caption, taken_on, width, height, club_sites!inner(community_id)")
    .eq("club_sites.community_id", communityId)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
    .limit(PHOTO_LIMIT);
  if (error) throw new Error(error.message);

  return data.map((row) => ({
    id: row.id,
    url: client.storage.from(PHOTO_BUCKET).getPublicUrl(row.storage_path).data.publicUrl,
    alt: row.alt,
    caption: row.caption,
    takenOn: row.taken_on,
    width: row.width,
    height: row.height,
  }));
}
