import { BookOpen } from "lucide-react";
import { RecapLinkStrip } from "~/modules/recaps/components/recap-link-strip";
import type { RecapListItem } from "~/modules/recaps/model/recap.types";
import { Card, CardContent, CardHeader, CardTitle } from "~/shared/components/ui/card";

/** Recaps of this community's events. Nothing while none are published. */
export function CommunityRecapsCard({ recaps }: { recaps: RecapListItem[] }) {
  if (recaps.length === 0) return null;

  return (
    <Card className="md:col-span-2 lg:col-span-4 border hover:border-primary/30 transition-colors shadow-none">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2 text-foreground">
          <BookOpen className="h-5 w-5" />
          Event Recaps
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 lg:grid-cols-2">
        {recaps.map((recap) => (
          <RecapLinkStrip key={recap.slug} recap={recap} />
        ))}
      </CardContent>
    </Card>
  );
}
