import type { ClubLanguage } from "~/modules/club-site/model/club-content";

/** Errors under the fields of the join form. */
export type JoinFieldMessages = {
  nameTooShort: string;
  surnameTooShort: string;
  invalidEmail: string;
  passwordTooShort: string;
  passwordNeedsUppercase: string;
  passwordNeedsLowercase: string;
  passwordNeedsNumber: string;
  communityIdRequired: string;
};

/** What the join and signup actions can answer, exactly as they send it. */
type ServerMessage =
  | "Missing community ID"
  | "You must be logged in to join or leave a community"
  | "You are already a member!"
  | "Failed to join community"
  | "Successfully joined the community!"
  | "Failed to leave community"
  | "You have left the community"
  | "Invalid intent"
  | "Email is required."
  | "An account with this email already exists"
  | "Failed to create user account"
  | "Password is required"
  | "Password must be at least 8 characters"
  | "Password must contain at least one uppercase letter"
  | "Password must contain at least one lowercase letter"
  | "Password must contain at least one number";

export type JoinTexts = {
  joined: string;
  joinTrigger: string;
  joinTitle: (community: string) => string;
  leaveTitle: (community: string) => string;
  verifyTitle: string;
  memberDescription: string;
  confirmDescription: string;
  consent: (community: string) => string;
  welcome: (community: string) => string;
  success: string;
  leaveQuestion: (community: string) => string;
  leaving: string;
  leave: string;
  cancel: string;
  yourEmail: string;
  joining: string;
  join: string;
  continueWithGoogle: string;
  or: string;
  email: string;
  name: string;
  surname: string;
  password: string;
  continueWithEmail: string;
  continueToVerify: string;
  enterValidEmail: string;
  /** For screen readers, on the spinner. */
  loading: string;
  fieldErrors: JoinFieldMessages;
  serverMessages: Record<ServerMessage, string>;
};

export const JOIN_TEXTS: Record<ClubLanguage, JoinTexts> = {
  en: {
    joined: "Joined",
    joinTrigger: "Join Our Community",
    joinTitle: (community) => `Join ${community}`,
    leaveTitle: (community) => `Leave ${community}`,
    verifyTitle: "Verify your email",
    memberDescription: "You are currently a member of this community.",
    confirmDescription: "Review the details below and confirm to join our community.",
    consent: (community) =>
      `By joining ${community}, you agree to email notifications. Unsubscribe anytime.`,
    welcome: (community) => `Welcome to ${community}!`,
    success: "Success!",
    leaveQuestion: (community) =>
      `Are you sure you want to leave ${community}? You will no longer receive updates about events and announcements.`,
    leaving: "Leaving...",
    leave: "Leave Community",
    cancel: "Cancel",
    yourEmail: "Your Email",
    joining: "Joining...",
    join: "Join Community",
    continueWithGoogle: "Continue with Google",
    or: "or",
    email: "Email",
    name: "Name",
    surname: "Surname",
    password: "Password",
    continueWithEmail: "Continue with Email",
    continueToVerify: "Continue to Verify",
    enterValidEmail: "Please enter a valid email address.",
    loading: "Loading",
    fieldErrors: {
      nameTooShort: "Name must be at least 2 characters",
      surnameTooShort: "Surname must be at least 2 characters",
      invalidEmail: "Invalid email address",
      passwordTooShort: "Password must be at least 8 characters",
      passwordNeedsUppercase: "Password must contain at least one uppercase letter",
      passwordNeedsLowercase: "Password must contain at least one lowercase letter",
      passwordNeedsNumber: "Password must contain at least one number",
      communityIdRequired: "Community ID is required",
    },
    serverMessages: {
      "Missing community ID": "Missing community ID",
      "You must be logged in to join or leave a community":
        "You must be logged in to join or leave a community",
      "You are already a member!": "You are already a member!",
      "Failed to join community": "Failed to join community",
      "Successfully joined the community!": "Successfully joined the community!",
      "Failed to leave community": "Failed to leave community",
      "You have left the community": "You have left the community",
      "Invalid intent": "Invalid intent",
      "Email is required.": "Email is required.",
      "An account with this email already exists": "An account with this email already exists",
      "Failed to create user account": "Failed to create user account",
      "Password is required": "Password is required",
      "Password must be at least 8 characters": "Password must be at least 8 characters",
      "Password must contain at least one uppercase letter":
        "Password must contain at least one uppercase letter",
      "Password must contain at least one lowercase letter":
        "Password must contain at least one lowercase letter",
      "Password must contain at least one number": "Password must contain at least one number",
    },
  },
  az: {
    joined: "Üzvsən",
    joinTrigger: "İcmaya qoşul",
    joinTitle: (community) => `İcmaya qoşul: ${community}`,
    leaveTitle: (community) => `İcmadan çıx: ${community}`,
    verifyTitle: "E-poçtunu təsdiqlə",
    memberDescription: "Sən bu icmanın üzvüsən.",
    confirmDescription: "Məlumatlarını yoxla və icmaya qoşulmağı təsdiqlə.",
    consent: (community) =>
      `${community} icmasına qoşulmaqla e-poçt bildirişləri almağa razılıq verirsən. İstədiyin vaxt abunəlikdən çıxa bilərsən.`,
    welcome: (community) => `${community} icmasına xoş gəldin!`,
    success: "Hazırdır!",
    leaveQuestion: (community) =>
      `${community} icmasından çıxmaq istədiyinə əminsən? Tədbirlər və elanlar barədə artıq xəbər almayacaqsan.`,
    leaving: "Çıxılır...",
    leave: "İcmadan çıx",
    cancel: "Ləğv et",
    yourEmail: "E-poçtun",
    joining: "Qoşulursan...",
    join: "İcmaya qoşul",
    continueWithGoogle: "Google ilə davam et",
    or: "və ya",
    email: "E-poçt",
    name: "Ad",
    surname: "Soyad",
    password: "Şifrə",
    continueWithEmail: "E-poçtla davam et",
    continueToVerify: "Təsdiqə keç",
    enterValidEmail: "Düzgün e-poçt ünvanı yaz.",
    loading: "Yüklənir",
    fieldErrors: {
      nameTooShort: "Ad ən azı 2 hərfdən ibarət olmalıdır",
      surnameTooShort: "Soyad ən azı 2 hərfdən ibarət olmalıdır",
      invalidEmail: "E-poçt ünvanı düzgün deyil",
      passwordTooShort: "Şifrə ən azı 8 simvol olmalıdır",
      passwordNeedsUppercase: "Şifrədə ən azı bir böyük hərf olmalıdır",
      passwordNeedsLowercase: "Şifrədə ən azı bir kiçik hərf olmalıdır",
      passwordNeedsNumber: "Şifrədə ən azı bir rəqəm olmalıdır",
      communityIdRequired: "İcma tapılmadı",
    },
    serverMessages: {
      "Missing community ID": "İcma tapılmadı",
      "You must be logged in to join or leave a community":
        "İcmaya qoşulmaq və ya icmadan çıxmaq üçün hesabına daxil ol",
      "You are already a member!": "Sən artıq üzvsən!",
      "Failed to join community": "İcmaya qoşulmaq alınmadı",
      "Successfully joined the community!": "İcmaya qoşuldun!",
      "Failed to leave community": "İcmadan çıxmaq alınmadı",
      "You have left the community": "İcmadan çıxdın",
      "Invalid intent": "Nəsə səhv getdi",
      "Email is required.": "E-poçt ünvanını yaz.",
      "An account with this email already exists": "Bu e-poçtla artıq hesab var",
      "Failed to create user account": "Hesab yaratmaq alınmadı",
      "Password is required": "Şifrəni yaz",
      "Password must be at least 8 characters": "Şifrə ən azı 8 simvol olmalıdır",
      "Password must contain at least one uppercase letter":
        "Şifrədə ən azı bir böyük hərf olmalıdır",
      "Password must contain at least one lowercase letter":
        "Şifrədə ən azı bir kiçik hərf olmalıdır",
      "Password must contain at least one number": "Şifrədə ən azı bir rəqəm olmalıdır",
    },
  },
  ru: {
    joined: "Ты в сообществе",
    joinTrigger: "Вступить в сообщество",
    joinTitle: (community) => `Вступить в «${community}»`,
    leaveTitle: (community) => `Выйти из сообщества «${community}»`,
    verifyTitle: "Подтверди эл. почту",
    memberDescription: "Ты уже в этом сообществе.",
    confirmDescription: "Проверь данные и подтверди вступление в сообщество.",
    consent: (community) =>
      `Вступая в сообщество «${community}», ты соглашаешься получать уведомления по эл. почте. Отписаться можно в любой момент.`,
    welcome: (community) => `Добро пожаловать в сообщество «${community}»!`,
    success: "Готово!",
    leaveQuestion: (community) =>
      `Точно хочешь выйти из сообщества «${community}»? Новости о событиях и объявления больше не будут приходить.`,
    leaving: "Выходим...",
    leave: "Выйти из сообщества",
    cancel: "Отмена",
    yourEmail: "Твоя эл. почта",
    joining: "Вступаем...",
    join: "Вступить в сообщество",
    continueWithGoogle: "Продолжить с Google",
    or: "или",
    email: "Эл. почта",
    name: "Имя",
    surname: "Фамилия",
    password: "Пароль",
    continueWithEmail: "Продолжить по эл. почте",
    continueToVerify: "Перейти к подтверждению",
    enterValidEmail: "Введи правильный адрес эл. почты.",
    loading: "Загрузка",
    fieldErrors: {
      nameTooShort: "В имени должно быть не меньше 2 букв",
      surnameTooShort: "В фамилии должно быть не меньше 2 букв",
      invalidEmail: "Неверный адрес эл. почты",
      passwordTooShort: "В пароле должно быть не меньше 8 символов",
      passwordNeedsUppercase: "Добавь в пароль хотя бы одну заглавную букву",
      passwordNeedsLowercase: "Добавь в пароль хотя бы одну строчную букву",
      passwordNeedsNumber: "Добавь в пароль хотя бы одну цифру",
      communityIdRequired: "Сообщество не найдено",
    },
    serverMessages: {
      "Missing community ID": "Сообщество не найдено",
      "You must be logged in to join or leave a community":
        "Войди в аккаунт, чтобы вступить в сообщество или выйти из него",
      "You are already a member!": "Ты уже в сообществе!",
      "Failed to join community": "Не получилось вступить в сообщество",
      "Successfully joined the community!": "Теперь ты в сообществе!",
      "Failed to leave community": "Не получилось выйти из сообщества",
      "You have left the community": "Ты больше не в сообществе",
      "Invalid intent": "Что-то пошло не так",
      "Email is required.": "Введи эл. почту.",
      "An account with this email already exists": "Аккаунт с этой эл. почтой уже есть",
      "Failed to create user account": "Не получилось создать аккаунт",
      "Password is required": "Введи пароль",
      "Password must be at least 8 characters": "В пароле должно быть не меньше 8 символов",
      "Password must contain at least one uppercase letter":
        "Добавь в пароль хотя бы одну заглавную букву",
      "Password must contain at least one lowercase letter":
        "Добавь в пароль хотя бы одну строчную букву",
      "Password must contain at least one number": "Добавь в пароль хотя бы одну цифру",
    },
  },
};

/** The server answers in English. Unknown messages stay as they are. */
export function translateJoinMessage(message: string, language: ClubLanguage) {
  if (language === "en") return message;
  const known = JOIN_TEXTS[language].serverMessages;
  return Object.hasOwn(known, message) ? known[message as ServerMessage] : message;
}
