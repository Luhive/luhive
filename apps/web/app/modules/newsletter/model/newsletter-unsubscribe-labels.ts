import type { BlogLanguage } from "~/modules/blog/model/blog.types";
import type { SubscriptionStatus } from "~/modules/newsletter/model/subscription-state";

type UnsubscribeLabels = {
  pageTitle: string;
  text: Record<SubscriptionStatus, { title: string; detail: string }>;
  unsubscribe: string;
  subscribe: string;
  failed: string;
  blog: string;
};

export const UNSUBSCRIBE_LABELS: Record<BlogLanguage, UnsubscribeLabels> = {
  en: {
    pageTitle: "Recap emails",
    text: {
      ready: {
        title: "Stop the recap emails?",
        detail: "We will not write to you any more when a new recap is out",
      },
      unsubscribed: {
        title: "You're unsubscribed",
        detail: "No more recap emails. The recaps stay on the blog",
      },
      subscribed: {
        title: "You're back in",
        detail: "You will get an email when a new recap is out",
      },
      invalid: {
        title: "This link does not work",
        detail: "Part of it may be missing. Open it again from the email, or write to us at",
      },
    },
    unsubscribe: "Unsubscribe",
    subscribe: "Sign me up again",
    failed: "That didn't work. Try again in a moment",
    blog: "See the recaps",
  },
  az: {
    pageTitle: "Qeydlər barədə e-poçt",
    text: {
      ready: {
        title: "Qeydləri daha göndərməyək?",
        detail: "Yeni qeyd çıxanda sənə daha yazmayacağıq",
      },
      unsubscribed: {
        title: "Abunəlikdən çıxdın",
        detail: "Sənə daha yazmayacağıq. Qeydlər bloqda qalır",
      },
      subscribed: {
        title: "Yenidən bizimləsən",
        detail: "Yeni qeyd çıxanda sənə yazacağıq",
      },
      invalid: {
        title: "Bu link işləmir",
        detail: "Ola bilsin, link tam deyil. Onu e-poçtdan yenidən aç və ya bizə yaz:",
      },
    },
    unsubscribe: "Abunəlikdən çıx",
    subscribe: "Yenidən abunə ol",
    failed: "Alınmadı. Bir azdan yenidən yoxla",
    blog: "Qeydlərə bax",
  },
};
