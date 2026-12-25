import type { ClubBrand } from "~/modules/club-site/model/club-site.types";
import type { ClubLanguage } from "~/modules/club-site/model/club-content";

export type AuthPage =
  | "login"
  | "signup"
  | "forgotPassword"
  | "newPassword"
  | "resetEmailSent";

/** Errors and messages the server actions can send in English. */
export type AuthServerMessage =
  | "invalidCredentials"
  | "emailNotConfirmed"
  | "emailTaken"
  | "emailRateLimit"
  | "tooManyRequests"
  | "tokenInvalid"
  | "codeInvalid"
  | "codeExpired"
  | "tooManyAttempts"
  | "codeFormat"
  | "codeSent"
  | "signupsNotAllowed"
  | "invalidEmail"
  | "emailSendFailed"
  | "userNotFound"
  | "userBanned"
  | "missingCredentials"
  | "network"
  | "oauthFailed"
  | "sessionExpired"
  | "samePassword"
  | "weakPassword"
  | "accountFailed"
  | "nameAndEmailRequired"
  | "emailRequired"
  | "nameRequired"
  | "nameTooShort"
  | "nameTooLong"
  | "surnameRequired"
  | "surnameTooShort"
  | "surnameTooLong"
  | "passwordRequired"
  | "passwordTooShort"
  | "passwordTooLong"
  | "passwordUppercase"
  | "passwordLowercase"
  | "passwordNumber"
  | "confirmPassword"
  | "passwordMismatch"
  | "fieldMissing"
  | "registrationFailed"
  | "alreadyRegistered"
  | "emailAlreadyRegistered"
  | "verificationAlreadySent"
  | "requiredFields"
  | "eventNotOpen"
  | "registrationClosed"
  | "eventFull"
  | "cannotRegister"
  | "noRegistration"
  | "noPaidTickets";

/**
 * A pair ending in `Before` and `After` goes around a highlighted word or an email.
 * One of the two may be empty. A list is one sentence cut where a name goes in.
 */
export type AuthTexts = {
  titles: Record<AuthPage, string>;
  descriptions: Record<AuthPage, string>;
  email: string;
  password: string;
  name: string;
  surname: string;
  emailExample: string;
  or: string;
  logIn: string;
  signUp: string;
  close: string;
  showPassword: string;
  hidePassword: string;
  forgotPasswordLink: string;
  noAccount: string;
  backToLogin: string;
  loginWithGoogle: string;
  continueWithGoogle: string;
  inAppBefore: string;
  inAppHighlight: string;
  inAppAfter: string;
  loginHeading: string;
  loginWelcome: (siteName: string) => string[];
  passwordResetDone: string;
  passwordResetDoneHint: string;
  joinHeading: (communityName: string) => string;
  welcomeHeading: string;
  joinSubheading: string;
  welcomeSubheading: string;
  joinNotice: (communityName: string) => string[];
  signUpWithEmail: string;
  alreadyWithUs: string;
  forgotHeading: string;
  forgotText: string;
  sendResetLink: string;
  dontHaveAccount: string;
  linkInvalid: string;
  linkExpired: string;
  linkMissing: string;
  checkEmailHeading: string;
  resetSentBefore: string;
  resetSentAfter: string;
  yourEmail: string;
  nextStepsTitle: string;
  nextSteps: [string, string, string];
  noEmailText: string;
  trySignUpAgain: string;
  verifyingHeading: string;
  verifyingText: string;
  newPasswordHeading: string;
  newPasswordText: string;
  newPasswordLabel: string;
  newPasswordPlaceholder: string;
  passwordRules: string;
  confirmPasswordLabel: string;
  confirmPasswordPlaceholder: string;
  resetPassword: string;
  rememberPassword: string;
  codeHeading: string;
  codeSentToBefore: string;
  codeSentToAfter: string;
  /** The same as above, for the small form inside a page, which ends the sentence. */
  codeSentInlineBefore: string;
  codeSentInlineAfter: string;
  pasteCode: string;
  sending: string;
  resendCode: string;
  resendCodeIn: (seconds: number) => string;
  newCodeSent: string;
  wrongEmail: string;
  backToSignUp: string;
  spamBefore: string;
  spamHighlight: string;
  spamAfter: string;
  overlayTitle: string;
  overlayDescription: string;
  waitSeconds: (seconds: number) => string;
  errors: Record<AuthServerMessage, string>;
};

export const AUTH_TEXTS: Record<ClubLanguage, AuthTexts> = {
  en: {
    titles: {
      login: "Sign In Page",
      signup: "Sign Up",
      forgotPassword: "Reset Password",
      newPassword: "Reset Your Password",
      resetEmailSent: "Check Your Email",
    },
    descriptions: {
      login: "Welcome to React Router!",
      signup: "Create your Luhive account",
      forgotPassword: "Reset your Luhive account password",
      newPassword: "Enter your new password",
      resetEmailSent: "Verify your email to complete password reset",
    },
    email: "Email",
    password: "Password",
    name: "Name",
    surname: "Surname",
    emailExample: "you@example.com",
    or: "or",
    logIn: "Log in",
    signUp: "Sign up",
    close: "Close",
    showPassword: "Show password",
    hidePassword: "Hide password",
    forgotPasswordLink: "Forgot your password?",
    noAccount: "No account?",
    backToLogin: "Back to Login",
    loginWithGoogle: "Login with Google",
    continueWithGoogle: "Continue with Google",
    inAppBefore: "Google sign-in isn’t available",
    inAppHighlight: "in-app",
    inAppAfter: " browser. Open this page in Safari or Chrome",
    loginHeading: "Nice to See You!",
    loginWelcome: (siteName) => ["Welcome to ", siteName, ". Please enter your details."],
    passwordResetDone: "Password reset successfully!",
    passwordResetDoneHint: "Please log in with your new password.",
    joinHeading: (communityName) => `Join ${communityName}`,
    welcomeHeading: "Welcome to Our Platform!",
    joinSubheading: "Create your account to join the community",
    welcomeSubheading: "Lets see who you are.",
    joinNotice: (communityName) => [
      "By joining ",
      communityName,
      ", you'll receive email notifications about announcements, posts, and events. You can manage your notification preferences anytime.",
    ],
    signUpWithEmail: "Sign up with Email",
    alreadyWithUs: "Already with us?",
    forgotHeading: "Forgot Password?",
    forgotText: "No worries! Enter your email and we'll send you reset instructions.",
    sendResetLink: "Send Reset Link",
    dontHaveAccount: "Don't have an account?",
    linkInvalid: "The reset link is invalid. Please request a new one.",
    linkExpired: "The reset link has expired. Please request a new one.",
    linkMissing: "No reset token found. Please use the link from your email.",
    checkEmailHeading: "Check Your Email",
    resetSentBefore: "We've sent a password reset link to ",
    resetSentAfter: "",
    yourEmail: "your email",
    nextStepsTitle: "What to do next:",
    nextSteps: [
      "Check your inbox for an email from Luhive",
      "Click the verification link in the email",
      "You'll be redirected to password reset page",
    ],
    noEmailText: "Didn't receive the email? Check your spam folder or",
    trySignUpAgain: "try signing up again",
    verifyingHeading: "Verifying Token...",
    verifyingText: "Please wait while we verify your reset link.",
    newPasswordHeading: "Reset Your Password",
    newPasswordText: "Enter your new password below.",
    newPasswordLabel: "New Password",
    newPasswordPlaceholder: "Enter new password",
    passwordRules: "Must be at least 8 characters with uppercase, lowercase, and number",
    confirmPasswordLabel: "Confirm New Password",
    confirmPasswordPlaceholder: "Confirm new password",
    resetPassword: "Reset Password",
    rememberPassword: "Remember your password?",
    codeHeading: "Enter Verification Code",
    codeSentToBefore: "We sent a 6-digit code to ",
    codeSentToAfter: "",
    codeSentInlineBefore: "We sent a 6-digit code to ",
    codeSentInlineAfter: ".",
    pasteCode: "Paste Code",
    sending: "Sending...",
    resendCode: "Resend code",
    resendCodeIn: (seconds) => `Resend code in ${seconds}s`,
    newCodeSent: "A new code was sent.",
    wrongEmail: "Wrong email?",
    backToSignUp: "Go back to sign up",
    spamBefore: "Please check your ",
    spamHighlight: "spam",
    spamAfter: "folder and mark us as safe",
    overlayTitle: "Sign in to continue",
    overlayDescription: "Free. Your Luhive account works across every page and event.",
    waitSeconds: (seconds) =>
      `For security purposes, you can only request this after ${seconds} seconds.`,
    errors: {
      invalidCredentials: "Invalid login credentials",
      emailNotConfirmed: "Email not confirmed",
      emailTaken: "An account with this email already exists",
      emailRateLimit: "Email rate limit exceeded",
      tooManyRequests: "Request rate limit reached",
      tokenInvalid: "Token has expired or is invalid",
      codeInvalid: "Invalid verification code.",
      codeExpired: "This code has expired. Request a new one.",
      tooManyAttempts: "Too many attempts. Please request a new code.",
      codeFormat: "Enter a valid 6-digit code.",
      codeSent: "A new code was sent.",
      signupsNotAllowed: "Signups not allowed for otp",
      invalidEmail: "Please enter a valid email address.",
      emailSendFailed: "Error sending confirmation email",
      userNotFound: "User not found",
      userBanned: "User is banned",
      missingCredentials: "missing email or phone",
      network: "Failed to fetch",
      oauthFailed: "Unable to start OAuth flow.",
      sessionExpired: "Your session has expired. Please request a new reset link.",
      samePassword: "New password must be different from your current password.",
      weakPassword: "Password is too weak. Please use a stronger password.",
      accountFailed: "Failed to create user account",
      nameAndEmailRequired: "Full name and email are required.",
      emailRequired: "Email is required",
      nameRequired: "Name is required",
      nameTooShort: "Name must be at least 2 characters",
      nameTooLong: "Name must be less than 50 characters",
      surnameRequired: "Surname is required",
      surnameTooShort: "Surname must be at least 2 characters",
      surnameTooLong: "Surname must be less than 50 characters",
      passwordRequired: "Password is required",
      passwordTooShort: "Password must be at least 8 characters",
      passwordTooLong: "Password must be less than 72 characters",
      passwordUppercase: "Password must contain at least one uppercase letter",
      passwordLowercase: "Password must contain at least one lowercase letter",
      passwordNumber: "Password must contain at least one number",
      confirmPassword: "Please confirm your password",
      passwordMismatch: "Passwords don't match",
      fieldMissing: "Invalid input: expected string, received null",
      registrationFailed: "Failed to create registration. Please try again.",
      alreadyRegistered: "You are already registered for this event",
      emailAlreadyRegistered: "This email is already registered for this event",
      verificationAlreadySent: "A verification email has already been sent to this address",
      requiredFields: "Please fill in all required fields",
      eventNotOpen: "This event is not open for registration.",
      registrationClosed: "Registration for this event has closed.",
      eventFull: "This event is at full capacity.",
      cannotRegister: "You cannot register for this event right now.",
      noRegistration: "This event does not support registration on Luhive",
      noPaidTickets: "Paid tickets are not available for this event right now.",
    },
  },
  az: {
    titles: {
      login: "Daxil ol",
      signup: "Qeydiyyat",
      forgotPassword: "Şifrənin yenilənməsi",
      newPassword: "Yeni şifrə",
      resetEmailSent: "E-poçtunu yoxla",
    },
    descriptions: {
      login: "Hesabına daxil ol",
      signup: "Luhive hesabını yarat",
      forgotPassword: "Luhive hesabının şifrəsini yenilə",
      newPassword: "Yeni şifrəni daxil et",
      resetEmailSent: "Şifrəni yeniləmək üçün e-poçtunu təsdiqlə",
    },
    email: "E-poçt",
    password: "Şifrə",
    name: "Ad",
    surname: "Soyad",
    emailExample: "you@example.com",
    or: "və ya",
    logIn: "Daxil ol",
    signUp: "Qeydiyyatdan keç",
    close: "Bağla",
    showPassword: "Şifrəni göstər",
    hidePassword: "Şifrəni gizlət",
    forgotPasswordLink: "Şifrəni unutmusan?",
    noAccount: "Hesabın yoxdur?",
    backToLogin: "Girişə qayıt",
    loginWithGoogle: "Google ilə daxil ol",
    continueWithGoogle: "Google ilə davam et",
    inAppBefore: "Google ilə giriş",
    inAppHighlight: "tətbiqdaxili",
    inAppAfter: " brauzerdə işləmir. Bu səhifəni Safari və ya Chrome-da aç",
    loginHeading: "Səni görmək xoşdur!",
    loginWelcome: (siteName) => ["", siteName, " səhifəsinə xoş gəldin. Məlumatlarını daxil et."],
    passwordResetDone: "Şifrən yeniləndi!",
    passwordResetDoneHint: "Yeni şifrənlə daxil ol.",
    joinHeading: (communityName) => `${communityName} icmasına qoşul`,
    welcomeHeading: "Xoş gəldin!",
    joinSubheading: "İcmaya qoşulmaq üçün hesab yarat",
    welcomeSubheading: "Gəl tanış olaq.",
    joinNotice: (communityName) => [
      "",
      communityName,
      " icmasına qoşulanda elanlar, paylaşımlar və tədbirlər barədə e-poçtla bildiriş alacaqsan. Bildiriş ayarlarını istənilən vaxt dəyişə bilərsən.",
    ],
    signUpWithEmail: "E-poçtla qeydiyyatdan keç",
    alreadyWithUs: "Artıq bizimləsən?",
    forgotHeading: "Şifrəni unutmusan?",
    forgotText: "Narahat olma! E-poçtunu yaz, şifrəni yeniləmək üçün təlimat göndərək.",
    sendResetLink: "Link göndər",
    dontHaveAccount: "Hesabın yoxdur?",
    linkInvalid: "Şifrə yeniləmə linki yanlışdır. Yenisini istə.",
    linkExpired: "Şifrə yeniləmə linkinin vaxtı bitib. Yenisini istə.",
    linkMissing: "Link natamamdır. E-poçtuna gələn linkdən istifadə et.",
    checkEmailHeading: "E-poçtunu yoxla",
    resetSentBefore: "Şifrəni yeniləmək üçün linki ",
    resetSentAfter: " ünvanına göndərdik",
    yourEmail: "sənin e-poçt",
    nextStepsTitle: "Sonra nə etməli:",
    nextSteps: [
      "Gələnlər qutunda Luhive-dan gələn məktubu tap",
      "Məktubdakı təsdiq linkinə keç",
      "Şifrəni yeniləmə səhifəsi açılacaq",
    ],
    noEmailText: "Məktub gəlməyib? Spam qovluğuna bax və ya",
    trySignUpAgain: "yenidən qeydiyyatdan keç",
    verifyingHeading: "Link yoxlanılır...",
    verifyingText: "Bir az gözlə, linkini yoxlayırıq.",
    newPasswordHeading: "Şifrəni yenilə",
    newPasswordText: "Aşağıda yeni şifrəni yaz.",
    newPasswordLabel: "Yeni şifrə",
    newPasswordPlaceholder: "Yeni şifrəni yaz",
    passwordRules: "Ən azı 8 simvol: böyük hərf, kiçik hərf və rəqəm olmalıdır",
    confirmPasswordLabel: "Yeni şifrəni təkrarla",
    confirmPasswordPlaceholder: "Yeni şifrəni təkrar yaz",
    resetPassword: "Şifrəni yenilə",
    rememberPassword: "Şifrəni xatırladın?",
    codeHeading: "Təsdiq kodunu daxil et",
    codeSentToBefore: "6 rəqəmli kodu ",
    codeSentToAfter: " ünvanına göndərdik",
    codeSentInlineBefore: "6 rəqəmli kodu ",
    codeSentInlineAfter: " ünvanına göndərdik.",
    pasteCode: "Kodu yapışdır",
    sending: "Göndərilir...",
    resendCode: "Kodu yenidən göndər",
    resendCodeIn: (seconds) => `Kodu ${seconds} san. sonra yenidən göndər`,
    newCodeSent: "Yeni kod göndərildi.",
    wrongEmail: "E-poçt səhvdir?",
    backToSignUp: "Qeydiyyata qayıt",
    spamBefore: "Zəhmət olmasa, ",
    spamHighlight: "spam",
    spamAfter: "qovluğunu yoxla və bizi etibarlı kimi işarələ",
    overlayTitle: "Davam etmək üçün daxil ol",
    overlayDescription: "Pulsuzdur. Luhive hesabın bütün səhifə və tədbirlərdə keçərlidir.",
    waitSeconds: (seconds) =>
      `Təhlükəsizlik üçün bunu yalnız ${seconds} saniyə sonra təkrar edə bilərsən.`,
    errors: {
      invalidCredentials: "E-poçt və ya şifrə yanlışdır",
      emailNotConfirmed: "E-poçtun hələ təsdiqlənməyib",
      emailTaken: "Bu e-poçtla artıq hesab var",
      emailRateLimit: "Çox sayda məktub göndərildi. Bir az sonra yenidən yoxla.",
      tooManyRequests: "Çox sayda sorğu göndərildi. Bir az sonra yenidən yoxla.",
      tokenInvalid: "Kod yanlışdır və ya vaxtı bitib",
      codeInvalid: "Təsdiq kodu yanlışdır.",
      codeExpired: "Bu kodun vaxtı bitib. Yenisini istə.",
      tooManyAttempts: "Çox sayda cəhd etdin. Yeni kod istə.",
      codeFormat: "6 rəqəmli kodu düzgün daxil et.",
      codeSent: "Yeni kod göndərildi.",
      signupsNotAllowed: "Bu e-poçta kod göndərmək mümkün deyil",
      invalidEmail: "Düzgün e-poçt ünvanı daxil et.",
      emailSendFailed: "Məktubu göndərmək alınmadı",
      userNotFound: "İstifadəçi tapılmadı",
      userBanned: "Bu hesab bloklanıb",
      missingCredentials: "E-poçtunu daxil et",
      network: "Bağlantı alınmadı. İnterneti yoxla.",
      oauthFailed: "Google ilə girişi başlatmaq alınmadı.",
      sessionExpired: "Sessiyanın vaxtı bitib. Yeni şifrə linki istə.",
      samePassword: "Yeni şifrə hazırkı şifrədən fərqli olmalıdır.",
      weakPassword: "Şifrə çox zəifdir. Daha güclü şifrə seç.",
      accountFailed: "Hesab yaratmaq alınmadı",
      nameAndEmailRequired: "Ad, soyad və e-poçt mütləqdir.",
      emailRequired: "E-poçtunu daxil et",
      nameRequired: "Adını daxil et",
      nameTooShort: "Ad ən azı 2 simvol olmalıdır",
      nameTooLong: "Ad 50 simvoldan qısa olmalıdır",
      surnameRequired: "Soyadını daxil et",
      surnameTooShort: "Soyad ən azı 2 simvol olmalıdır",
      surnameTooLong: "Soyad 50 simvoldan qısa olmalıdır",
      passwordRequired: "Şifrəni daxil et",
      passwordTooShort: "Şifrə ən azı 8 simvol olmalıdır",
      passwordTooLong: "Şifrə 72 simvoldan qısa olmalıdır",
      passwordUppercase: "Şifrədə ən azı bir böyük hərf olmalıdır",
      passwordLowercase: "Şifrədə ən azı bir kiçik hərf olmalıdır",
      passwordNumber: "Şifrədə ən azı bir rəqəm olmalıdır",
      confirmPassword: "Şifrəni təkrar daxil et",
      passwordMismatch: "Şifrələr eyni deyil",
      fieldMissing: "Bu xananı doldur",
      registrationFailed: "Qeydiyyat alınmadı. Yenidən yoxla.",
      alreadyRegistered: "Bu tədbirə artıq qeydiyyatdan keçmisən",
      emailAlreadyRegistered: "Bu e-poçt tədbirə artıq qeydiyyatdan keçib",
      verificationAlreadySent: "Bu ünvana təsdiq məktubu artıq göndərilib",
      requiredFields: "Bütün vacib xanaları doldur",
      eventNotOpen: "Bu tədbirə qeydiyyat açıq deyil.",
      registrationClosed: "Bu tədbirə qeydiyyat bağlanıb.",
      eventFull: "Bu tədbirdə boş yer qalmayıb.",
      cannotRegister: "Hazırda bu tədbirə qeydiyyatdan keçmək mümkün deyil.",
      noRegistration: "Bu tədbir üçün Luhive-da qeydiyyat yoxdur",
      noPaidTickets: "Bu tədbirin ödənişli biletləri hazırda satışda deyil.",
    },
  },
  ru: {
    titles: {
      login: "Вход",
      signup: "Регистрация",
      forgotPassword: "Сброс пароля",
      newPassword: "Новый пароль",
      resetEmailSent: "Проверь почту",
    },
    descriptions: {
      login: "Войди в свой аккаунт",
      signup: "Создай аккаунт Luhive",
      forgotPassword: "Сбрось пароль от аккаунта Luhive",
      newPassword: "Введи новый пароль",
      resetEmailSent: "Подтверди почту, чтобы сбросить пароль",
    },
    email: "Эл. почта",
    password: "Пароль",
    name: "Имя",
    surname: "Фамилия",
    emailExample: "you@example.com",
    or: "или",
    logIn: "Войти",
    signUp: "Зарегистрироваться",
    close: "Закрыть",
    showPassword: "Показать пароль",
    hidePassword: "Скрыть пароль",
    forgotPasswordLink: "Не помнишь пароль?",
    noAccount: "Нет аккаунта?",
    backToLogin: "Вернуться ко входу",
    loginWithGoogle: "Войти через Google",
    continueWithGoogle: "Продолжить с Google",
    inAppBefore: "Вход через Google не работает во",
    inAppHighlight: "встроенном",
    inAppAfter: " браузере. Открой эту страницу в Safari или Chrome",
    loginHeading: "Рады видеть тебя!",
    loginWelcome: (siteName) => ["Это сообщество ", siteName, ". Введи свои данные."],
    passwordResetDone: "Пароль изменён!",
    passwordResetDoneHint: "Войди с новым паролем.",
    joinHeading: (communityName) => `Вступай в сообщество ${communityName}`,
    welcomeHeading: "Добро пожаловать!",
    joinSubheading: "Создай аккаунт, чтобы вступить в сообщество",
    welcomeSubheading: "Давай познакомимся.",
    joinNotice: (communityName) => [
      "Вступая в сообщество ",
      communityName,
      ", ты будешь получать на почту уведомления об объявлениях, постах и событиях. Настройки уведомлений можно изменить в любой момент.",
    ],
    signUpWithEmail: "Регистрация по почте",
    alreadyWithUs: "Уже с нами?",
    forgotHeading: "Не помнишь пароль?",
    forgotText: "Не беда! Введи свою почту, и мы пришлём инструкции для сброса.",
    sendResetLink: "Отправить ссылку",
    dontHaveAccount: "Нет аккаунта?",
    linkInvalid: "Ссылка для сброса недействительна. Запроси новую.",
    linkExpired: "Срок действия ссылки истёк. Запроси новую.",
    linkMissing: "Ссылка неполная. Перейди по ссылке из письма.",
    checkEmailHeading: "Проверь почту",
    resetSentBefore: "Мы отправили ссылку для сброса пароля на ",
    resetSentAfter: "",
    yourEmail: "твою почту",
    nextStepsTitle: "Что делать дальше:",
    nextSteps: [
      "Найди во входящих письмо от Luhive",
      "Перейди по ссылке из письма",
      "Откроется страница сброса пароля",
    ],
    noEmailText: "Письмо не пришло? Проверь папку «Спам» или",
    trySignUpAgain: "зарегистрируйся ещё раз",
    verifyingHeading: "Проверяем ссылку...",
    verifyingText: "Подожди немного, мы проверяем твою ссылку.",
    newPasswordHeading: "Сброс пароля",
    newPasswordText: "Введи новый пароль ниже.",
    newPasswordLabel: "Новый пароль",
    newPasswordPlaceholder: "Введи новый пароль",
    passwordRules: "Минимум 8 символов: заглавная и строчная буквы и цифра",
    confirmPasswordLabel: "Повтори новый пароль",
    confirmPasswordPlaceholder: "Новый пароль ещё раз",
    resetPassword: "Сменить пароль",
    rememberPassword: "Помнишь пароль?",
    codeHeading: "Введи код подтверждения",
    codeSentToBefore: "Мы отправили 6-значный код на ",
    codeSentToAfter: "",
    codeSentInlineBefore: "Мы отправили 6-значный код на ",
    codeSentInlineAfter: ".",
    pasteCode: "Вставить код",
    sending: "Отправляем...",
    resendCode: "Отправить код ещё раз",
    resendCodeIn: (seconds) => `Отправить ещё раз через ${seconds} с`,
    newCodeSent: "Новый код отправлен.",
    wrongEmail: "Не та почта?",
    backToSignUp: "Вернуться к регистрации",
    spamBefore: "Загляни в папку ",
    spamHighlight: "«Спам»",
    spamAfter: "и отметь наше письмо как «не спам»",
    overlayTitle: "Войди, чтобы продолжить",
    overlayDescription: "Бесплатно. Один аккаунт Luhive для всех страниц и событий.",
    waitSeconds: (seconds) => `В целях безопасности повторить запрос можно через ${seconds} с.`,
    errors: {
      invalidCredentials: "Неверная почта или пароль",
      emailNotConfirmed: "Почта ещё не подтверждена",
      emailTaken: "Аккаунт с этой почтой уже есть",
      emailRateLimit: "Отправлено слишком много писем. Попробуй чуть позже.",
      tooManyRequests: "Слишком много запросов. Попробуй чуть позже.",
      tokenInvalid: "Код неверный или устарел",
      codeInvalid: "Неверный код подтверждения.",
      codeExpired: "Срок действия кода истёк. Запроси новый.",
      tooManyAttempts: "Слишком много попыток. Запроси новый код.",
      codeFormat: "Введи 6-значный код.",
      codeSent: "Новый код отправлен.",
      signupsNotAllowed: "Не получается отправить код на эту почту",
      invalidEmail: "Введи правильный адрес почты.",
      emailSendFailed: "Не получилось отправить письмо",
      userNotFound: "Пользователь не найден",
      userBanned: "Этот аккаунт заблокирован",
      missingCredentials: "Введи почту",
      network: "Нет соединения. Проверь интернет.",
      oauthFailed: "Не получилось начать вход через Google.",
      sessionExpired: "Сессия истекла. Запроси новую ссылку для сброса.",
      samePassword: "Новый пароль должен отличаться от текущего.",
      weakPassword: "Слишком простой пароль. Придумай надёжнее.",
      accountFailed: "Не получилось создать аккаунт",
      nameAndEmailRequired: "Нужны имя, фамилия и почта.",
      emailRequired: "Введи почту",
      nameRequired: "Введи имя",
      nameTooShort: "В имени должно быть не меньше 2 символов",
      nameTooLong: "Имя должно быть короче 50 символов",
      surnameRequired: "Введи фамилию",
      surnameTooShort: "В фамилии должно быть не меньше 2 символов",
      surnameTooLong: "Фамилия должна быть короче 50 символов",
      passwordRequired: "Введи пароль",
      passwordTooShort: "Пароль должен быть не короче 8 символов",
      passwordTooLong: "Пароль должен быть короче 72 символов",
      passwordUppercase: "Нужна хотя бы одна заглавная буква",
      passwordLowercase: "Нужна хотя бы одна строчная буква",
      passwordNumber: "Нужна хотя бы одна цифра",
      confirmPassword: "Повтори пароль",
      passwordMismatch: "Пароли не совпадают",
      fieldMissing: "Заполни это поле",
      registrationFailed: "Не получилось зарегистрироваться. Попробуй ещё раз.",
      alreadyRegistered: "Регистрация на это событие у тебя уже есть",
      emailAlreadyRegistered: "Эта почта уже зарегистрирована на событие",
      verificationAlreadySent: "Письмо с подтверждением на этот адрес уже отправлено",
      requiredFields: "Заполни все обязательные поля",
      eventNotOpen: "Регистрация на это событие не открыта.",
      registrationClosed: "Регистрация на это событие закрыта.",
      eventFull: "На этом событии не осталось мест.",
      cannotRegister: "Сейчас зарегистрироваться на это событие нельзя.",
      noRegistration: "На это событие нет регистрации через Luhive",
      noPaidTickets: "Платные билеты на это событие сейчас недоступны.",
    },
  },
};

/** Messages that read differently from the English texts above but mean the same. */
const OTHER_WORDINGS: [string, AuthServerMessage][] = [
  ["User already registered", "emailTaken"],
  ["Email is required.", "emailRequired"],
  ["Please enter a valid email address", "invalidEmail"],
  ["Unable to validate email address: invalid format", "invalidEmail"],
  ["Password should be at least 6 characters.", "passwordTooShort"],
  ["New password should be different from the old password.", "samePassword"],
  ["Auth session missing!", "sessionExpired"],
  ["Error sending magic link email", "emailSendFailed"],
  ["Error sending recovery email", "emailSendFailed"],
  ["Signups not allowed for this instance", "signupsNotAllowed"],
  ["Anonymous sign-ins are disabled", "missingCredentials"],
];

const KNOWN_MESSAGES = new Map<string, AuthServerMessage>([
  ...Object.entries(AUTH_TEXTS.en.errors).map(
    ([key, message]) => [message.toLowerCase(), key as AuthServerMessage] as const,
  ),
  ...OTHER_WORDINGS.map(([message, key]) => [message.toLowerCase(), key] as const),
]);

/** Puts a server's English message into the visitor's language. Unknown ones stay as they are. */
export function translateAuthError(message: string, language: ClubLanguage): string {
  if (language === "en") return message;

  const texts = AUTH_TEXTS[language];
  const wait = /^for security purposes, you can only request this after (\d+) seconds?\.?$/i.exec(
    message,
  );
  if (wait) return texts.waitSeconds(Number(wait[1]));
  if (/^email address ".*" is invalid$/i.test(message)) return texts.errors.invalidEmail;

  const key = KNOWN_MESSAGES.get(message.toLowerCase());
  return key ? texts.errors[key] : message;
}

/** Title and description of a sign-in page. In English they are Luhive's, on a club's address too. */
export function authPageMeta(
  matches: ({ id: string; loaderData?: unknown } | undefined)[] | undefined,
  page: AuthPage,
) {
  const rootData = matches?.find((match) => match?.id === "root")?.loaderData as
    | { clubBrand: ClubBrand | null }
    | undefined;
  const brand = rootData?.clubBrand;
  const language = brand?.language ?? "en";
  const siteName = brand && language !== "en" ? brand.displayName : "Luhive";
  const texts = AUTH_TEXTS[language];

  return [
    { title: `${texts.titles[page]} - ${siteName}` },
    { name: "description", content: texts.descriptions[page] },
  ];
}
