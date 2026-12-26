import type { BlogLanguage } from "~/modules/blog/model/blog.types";

type NewsletterLabels = {
  headline: string;
  hint: string;
  email: string;
  emailPlaceholder: string;
  submit: string;
  success: string;
  invalidEmail: string;
  serverError: string;
  minimize: string;
  close: string;
};

export const NEWSLETTER_LABELS: Record<BlogLanguage, NewsletterLabels> = {
  en: {
    headline: "Couldn't make it? Get the recap by email",
    hint: "An email when a new recap is out. Unsubscribe any time",
    email: "Email",
    emailPlaceholder: "Your email address",
    submit: "Send it to me",
    success: "You're in. See you after the next event",
    invalidEmail: "Check your email address",
    serverError: "That didn't work. Try again in a moment",
    minimize: "Minimize",
    close: "Close",
  },
  az: {
    headline: "Gələ bilmədin? Tədbirdən qeydləri e-poçtuna göndərək",
    hint: "Yeni qeyd çıxanda e-poçt alacaqsan. İstədiyin vaxt imtina edə bilərsən",
    email: "E-poçt",
    emailPlaceholder: "E-poçt ünvanın",
    submit: "Mənə göndər",
    success: "Hazırdı. Növbəti tədbirdən sonra görüşərik",
    invalidEmail: "E-poçt ünvanını yoxla",
    serverError: "Alınmadı. Bir azdan yenidən yoxla",
    minimize: "Kiçilt",
    close: "Bağla",
  },
};
