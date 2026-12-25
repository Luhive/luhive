import type { ClubLanguage } from "~/modules/club-site/model/club-content";

/**
 * Words Luhive itself puts on a club's address. The club's own texts are in its content.
 * Used by the shared header and footer and by the `deck` template. The `club` template
 * still has its English words in its components.
 */
export type ClubLabels = {
  /** Before the name of the current one, for screen readers. */
  language: string;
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

/** The Russian noun form for a number: 1, 21 take `one`, 2 to 4 `few`, 5 to 20 `many`. */
function pickRussianForm(count: number, one: string, few: string, many: string) {
  const lastTwo = count % 100;
  const last = count % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  if (last === 1) return one;
  return last >= 2 && last <= 4 ? few : many;
}

export const CLUB_LABELS: Record<ClubLanguage, ClubLabels> = {
  en: {
    language: "Language",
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
    language: "Dil",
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
  ru: {
    language: "Язык",
    mainNavigation: "Главное меню",
    insideTheClub: "Фото",
    dashboard: "Управление",
    login: "Войти",
    whatsappGroup: "Группа в WhatsApp",
    poweredByBefore: "Сделано на",
    poweredByAfter: "",
    online: "Онлайн",
    nextEvent: "Ближайшее событие",
    events: "События",
    pastEvents: "Прошедшие события",
    gallery: "Фото",
    seeEvents: "Смотреть события",
    allEvents: "Все события",
    register: "Зарегистрируйся",
    registrationFull: "Мест нет",
    seatsLeft: (count) =>
      `Осталось ${count} ${pickRussianForm(count, "место", "места", "мест")}`,
    noDateYetTitle: "Дата пока не объявлена",
    noDateYetText: "Вступай в сообщество и узнай о новом событии, как только его объявят.",
    soon: "Скоро",
    happeningNow: "Идёт сейчас",
    join: "Вступай в сообщество",
    joinWithYourIdea: "Вступай в сообщество со своей идеей",
    member: "Ты в сообществе",
    you: "@ты",
    closingTitle: "Следующая карта — твоя.",
    previousPhoto: "Предыдущее фото",
    nextPhoto: "Следующее фото",
    stats: "В цифрах",
    membersJoined: (count) =>
      pickRussianForm(count, "участник уже с нами", "участника уже с нами", "участников уже с нами"),
    eventsHeld: (count) =>
      pickRussianForm(count, "событие проведено", "события проведено", "событий проведено"),
    eventViews: (count) =>
      `${pickRussianForm(count, "просмотр", "просмотра", "просмотров")} страниц событий`,
    certificateViews: (count) =>
      `${pickRussianForm(count, "просмотр", "просмотра", "просмотров")} сертификатов`,
    certificatesIssued: (count) =>
      pickRussianForm(count, "сертификат выдан", "сертификата выдано", "сертификатов выдано"),
    emptySeat: "Свободное место — твоё",
    yourSeat: "Ты здесь",
  },
};
