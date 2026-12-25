import { AUTH_TEXTS } from "~/modules/auth/model/auth-texts";
import { useClubLanguage } from "~/modules/club-site/hooks/use-club-language";

export function GoogleInAppBrowserHint({ className }: { className?: string }) {
	const t = AUTH_TEXTS[useClubLanguage()];

	return (
		<p className={className ?? "text-sm text-muted-foreground"}>
			{t.inAppBefore}{" "}
			<span className="font-medium text-orange-500">{t.inAppHighlight}</span>
			{t.inAppAfter}
		</p>
	);
}
