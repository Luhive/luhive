import { Suspense } from "react";
import { Await, Link } from "react-router";
import type { BlogListItem, BlogListLoaderData } from "~/modules/blog/model/blog.types";
import { Avatar, AvatarFallback, AvatarImage } from "~/shared/components/ui/avatar";
import { Routes } from "~/shared/lib/routing/routes";
import { cn } from "~/shared/lib/utils";

type BlogCommunityLinkProps = {
  community: BlogListItem["community"];
  logos: BlogListLoaderData["communityLogos"];
  className?: string;
};

/** The community's logo and name, as a link to its page. The first letter stands in for a missing logo. */
export function BlogCommunityLink({ community, logos, className }: BlogCommunityLinkProps) {
  return (
    <Link
      to={Routes.community.detail(community.slug)}
      prefetch="intent"
      title={community.name}
      className={cn(
        "-my-1 inline-flex max-w-full items-center gap-1.5 rounded-md py-1 outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
        className,
      )}
    >
      <Avatar className="size-6" aria-hidden>
        <Suspense>
          <Await resolve={logos} errorElement={null}>
            {(logoBySlug) => (
              <AvatarImage src={logoBySlug[community.slug]} alt="" className="object-cover" />
            )}
          </Await>
        </Suspense>
        <AvatarFallback className="text-xs font-medium">
          {community.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <span className="truncate">{community.name}</span>
    </Link>
  );
}
