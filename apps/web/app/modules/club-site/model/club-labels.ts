import type { ClubLanguage } from "~/modules/club-site/model/club-content";

/**
 * Words Luhive itself puts on a club's address. The club's own texts are in its content.
 * Used by the shared header and footer and by the `deck` template. The `club` template
 * still has its English words in its components.
 */
export type ClubLabels = {
  mainNavigation: string;
  insideTheClub: string;
  dashboard: string;
  login: string;
  whatsappGroup: string;
  /** Around the Luhive logo or name. One of them may be empty. */
  poweredByBefore: string;
  poweredByAfter: string;
  online: string;
  nextEvent: string;
  events: string;
  pastEvents: string;
  gallery: string;
  seeEvents: string;
  allEvents: string;
  register: string;
  registrationFull: string;
  seatsLeft: (count: number) => string;
  noDateYetTitle: string;
  noDateYetText: string;
  soon: string;
  happeningNow: string;
  join: string;
  joinWithYourIdea: string;
  member: string;
  you: string;
  closingTitle: string;
  previousPhoto: string;
  nextPhoto: string;
};

export const CLUB_LABELS: Record<ClubLanguage, ClubLabels> = {
  en: {
    mainNavigation: "Main",
    insideTheClub: "Inside the club",
    dashboard: "Dashboard",
    login: "Login",
    whatsappGroup: "WhatsApp group",
    poweredByBefore: "Powered by",
    poweredByAfter: "",
    online: "Online",
    nextEvent: "Next event",
    events: "Events",
    pastEvents: "Past events",
    gallery: "Photos",
    seeEvents: "See events",
    allEvents: "All events",
    register: "Register",
    registrationFull: "Full",
    seatsLeft: (count) => (count === 1 ? "1 seat left" : `${count} seats left`),
    noDateYetTitle: "No date yet",
    noDateYetText: "Join the community and hear about the next event first.",
    soon: "Soon",
    happeningNow: "Happening now",
    join: "Join the community",
    joinWithYourIdea: "Join the community with your own idea",
    member: "You're a member",
    you: "@you",
    closingTitle: "The next card is yours.",
    previousPhoto: "Previous photo",
    nextPhoto: "Next photo",
  },
  az: {
    mainNavigation: "Əsas menyu",
    insideTheClub: "Fotolar",
    dashboard: "İdarə paneli",
    login: "Daxil ol",
    whatsappGroup: "WhatsApp qrupu",
    poweredByBefore: "",
    poweredByAfter: "ilə hazırlanıb",
    online: "Onlayn",
    nextEvent: "Növbəti tədbir",
    events: "Tədbirlər",
    pastEvents: "Keçmiş tədbirlər",
    gallery: "Fotolar",
    seeEvents: "Tədbirlərə bax",
    allEvents: "Bütün tədbirlər",
    register: "Qeydiyyatdan keç",
    registrationFull: "Yer qalmayıb",
    seatsLeft: (count) => `${count} yer qalıb`,
    noDateYetTitle: "Tarix hələ açıqlanmayıb",
    noDateYetText: "İcmaya qoşul, növbəti tədbir elan olunan kimi xəbər tut.",
    soon: "Tezliklə",
    happeningNow: "İndi keçirilir",
    join: "İcmaya qoşul",
    joinWithYourIdea: "Öz ideyanla icmaya qoşul",
    member: "Üzvsən",
    you: "@sən",
    closingTitle: "Növbəti kart sənindir.",
    previousPhoto: "Əvvəlki foto",
    nextPhoto: "Növbəti foto",
  },
};
