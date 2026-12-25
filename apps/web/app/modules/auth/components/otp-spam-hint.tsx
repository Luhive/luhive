import React from "react";
import { AUTH_TEXTS } from "~/modules/auth/model/auth-texts";
import { useClubLanguage } from "~/modules/club-site/hooks/use-club-language";

export function OtpSpamHint() {
  const t = AUTH_TEXTS[useClubLanguage()];
  const [shrunk, setShrunk] = React.useState(false);

  React.useEffect(() => {
    const timeout = setTimeout(() => setShrunk(true), 1000);
    return () => clearTimeout(timeout);
  }, []);

  return (
    <p
      className={`text-center text-muted-foreground transition-[font-size] duration-700 ease-[cubic-bezier(0.25,0.1,0.25,1)] 
        ${shrunk ? "text-xs" : "text-sm"}`}
      style={{ willChange: "font-size" }}
    >
      {t.spamBefore}<span className="font-bold text-orange-500">{t.spamHighlight}</span>{" "}
      {t.spamAfter}
    </p>
  );
}
