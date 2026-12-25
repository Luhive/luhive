import type { ClubLanguage } from "~/modules/club-site/model/club-content";

export type ProfileMenuTexts = {
  accountMenu: string;
  yourAccount: string;
  yourCommunities: string;
  viewProfile: string;
  signOut: string;
};

export const PROFILE_MENU_TEXTS: Record<ClubLanguage, ProfileMenuTexts> = {
  en: {
    accountMenu: "Account menu",
    yourAccount: "Your account",
    yourCommunities: "Your communities",
    viewProfile: "View Profile",
    signOut: "Sign Out",
  },
  az: {
    accountMenu: "Hesab menyusu",
    yourAccount: "Hesabın",
    yourCommunities: "İcmaların",
    viewProfile: "Profilə bax",
    signOut: "Çıx",
  },
  ru: {
    accountMenu: "Меню аккаунта",
    yourAccount: "Твой аккаунт",
    yourCommunities: "Твои сообщества",
    viewProfile: "Открыть профиль",
    signOut: "Выйти",
  },
};
