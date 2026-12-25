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
  stats: string;
  /** The words after a number. The number itself is not in them. */
  membersJoined: (count: number) => string;
  eventsHeld: (count: number) => string;
  eventViews: (count: number) => string;
  certificateViews: (count: number) => string;
  certificatesIssued: (count: number) => string;
  emptySeat: string;
  yourSeat: string;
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
    stats: "In numbers",
    membersJoined: (count) => (count === 1 ? "person has joined" : "people have joined"),
    eventsHeld: (count) => (count === 1 ? "event held" : "events held"),
    eventViews: (count) => (count === 1 ? "event page view" : "event page views"),
    certificateViews: (count) => (count === 1 ? "certificate view" : "certificate views"),
    certificatesIssued: (count) => (count === 1 ? "certificate issued" : "certificates issued"),
    emptySeat: "The empty seat is yours",
    yourSeat: "You are here",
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
    stats: "Rəqəmlərlə",
    membersJoined: () => "nəfər icmaya qoşulub",
    eventsHeld: () => "tədbir keçirilib",
    eventViews: () => "tədbir səhifələrinə baxış",
    certificateViews: () => "sertifikatlara baxış",
    certificatesIssued: () => "sertifikat verilib",
    emptySeat: "Boş yer sənindir",
    yourSeat: "Sən buradasan",
  },
};
