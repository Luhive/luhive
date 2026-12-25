"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Users, Loader2, UserCheck, LogOut } from "lucide-react"
import { useIsMobile } from "~/shared/hooks/use-mobile"
import { useIsInAppBrowser } from "~/shared/hooks/use-is-in-app-browser"
import { GoogleInAppBrowserHint } from "~/shared/components/google-in-app-browser-hint"
import { Button } from "~/shared/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/shared/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "~/shared/components/ui/drawer"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/shared/components/ui/form"
import { Input } from "~/shared/components/ui/input"
import { Spinner } from "~/shared/components/ui/spinner"
import { useFetcher, useRevalidator, useSubmit, useNavigation, useNavigate } from "react-router"
import {
  buildGuestJoinSchema,
  buildMemberJoinSchema,
  type GuestJoinFormValues,
  type MemberJoinFormValues,
} from "~/modules/community/model/registration-schema"
import { JOIN_TEXTS, translateJoinMessage } from "~/modules/community/model/join-texts"
import { useClubLanguage } from "~/modules/club-site/hooks/use-club-language"
import { toast } from "sonner"
import { OtpInputInline } from "~/modules/auth/components/otp-input-inline";

interface JoinCommunityFormProps {
  communityId: string
  communityName: string
  userEmail?: string | null
  isLoggedIn: boolean
  isMember: boolean
  trigger?: React.ReactNode
  returnTo?: string
}

type GuestStep = "email" | "details" | "otp";

type CheckEmailFetcherData = {
  success?: boolean;
  otpSent?: boolean;
  userExists?: boolean;
  email?: string;
  error?: string;
};

type SignupFetcherData = {
  success?: boolean;
  otpSent?: boolean;
  email?: string;
  error?: string;
  fieldErrors?: {
    name?: string[];
    surname?: string[];
    email?: string[];
    password?: string[];
  };
};

export function JoinCommunityForm({
  communityId,
  communityName,
  userEmail,
  isLoggedIn,
  isMember,
  trigger,
  returnTo,
}: JoinCommunityFormProps) {
  const language = useClubLanguage();
  const t = JOIN_TEXTS[language];
  const [open, setOpen] = React.useState(false);
  const isMobile = useIsMobile();
  const isInAppBrowser = useIsInAppBrowser();
  const joinFetcher = useFetcher();
  const checkEmailFetcher = useFetcher<CheckEmailFetcherData>();
  const signupFetcher = useFetcher<SignupFetcherData>();
  const revalidator = useRevalidator();
  const navigate = useNavigate();
  const submit = useSubmit();
  const navigation = useNavigation();
  const [guestStep, setGuestStep] = React.useState<GuestStep>("email");
  const [otpEmail, setOtpEmail] = React.useState("");
  const [emailStepError, setEmailStepError] = React.useState<string | null>(
    null,
  );
  const lastProcessedFetcherDataRef = React.useRef<unknown>(null);

  const guestForm = useForm<GuestJoinFormValues>({
    resolver: zodResolver(buildGuestJoinSchema(t.fieldErrors)),
    defaultValues: {
      name: "",
      surname: "",
      email: "",
      password: "",
      communityId: communityId,
    },
  });

  const memberForm = useForm<MemberJoinFormValues>({
    resolver: zodResolver(buildMemberJoinSchema(t.fieldErrors)),
    defaultValues: {
      communityId: communityId,
    },
  });

  const isSubmitting =
    joinFetcher.state === "submitting" || joinFetcher.state === "loading";

  const isCheckingEmail =
    checkEmailFetcher.state === "submitting" ||
    checkEmailFetcher.state === "loading";

  // OAuth uses submit to /signup, so we track it via navigation
  const submittingIntent = navigation.formData?.get("intent") as string | null;
  const isSubmittingOAuth =
    navigation.state === "submitting" && submittingIntent === "oauth";
  const isSubmittingGuestSignup =
    signupFetcher.state === "submitting" || signupFetcher.state === "loading";

  // For logged-in users: handle leave
  const handleLeave = () => {
    const formData = new FormData();
    formData.append("intent", "leave_community");
    formData.append("communityId", communityId);

    joinFetcher.submit(formData, {
      method: "post",
      action: "/api/join-community",
    });
    setOpen(false);
  };

  // For logged-in users: submit directly to join
  const onMemberSubmit = (values: MemberJoinFormValues) => {
    const formData = new FormData();
    formData.append("intent", "join_community");
    formData.append("communityId", values.communityId);

    joinFetcher.submit(formData, {
      method: "post",
      action: "/api/join-community",
    });
  };

  // For non-logged-in users: signup inline in modal and move to OTP step
  const onGuestSubmit = (values: GuestJoinFormValues) => {
    const normalizedEmail = values.email.trim();
    const formData = new FormData();
    formData.append("intent", "password");
    formData.append("_modal", "true");
    formData.append("name", values.name);
    formData.append("surname", values.surname);
    formData.append("email", normalizedEmail);
    formData.append("password", values.password);
    formData.append("communityId", values.communityId);
    if (returnTo) formData.append("returnTo", returnTo);

    signupFetcher.submit(formData, { method: "post", action: "/signup" });
  };

  // Handle Google OAuth for guest users
  const handleGoogleOAuth = () => {
    if (isInAppBrowser) return;

    const formData = new FormData();
    formData.append("intent", "oauth");
    formData.append("provider", "google");
    formData.append("communityId", communityId);
    if (returnTo) formData.append("returnTo", returnTo);

    // Submit to register route
    submit(formData, { method: "post", action: "/signup" });
  };

  // Close dialog/drawer on successful join/leave, show toast, and revalidate page data (once per response)
  React.useEffect(() => {
    const data = joinFetcher.data as
      | { success?: boolean; message?: string; error?: string }
      | undefined;
    if (!isLoggedIn || joinFetcher.state !== "idle" || !data) return;
    if (lastProcessedFetcherDataRef.current === joinFetcher.data) return;
    lastProcessedFetcherDataRef.current = joinFetcher.data;
    if (data.success) {
      toast.success(
        data.message ? translateJoinMessage(data.message, language) : t.success,
      );
      setOpen(false);
      memberForm.reset();
      revalidator.revalidate();
    } else if (data.error) {
      toast.error(translateJoinMessage(data.error, language));
    }
  }, [
    language,
    t,
    isLoggedIn,
    joinFetcher.state,
    joinFetcher.data,
    memberForm,
    revalidator,
  ]);

  React.useEffect(() => {
    const data = signupFetcher.data;
    if (!data || signupFetcher.state !== "idle") return;

    if (data.success && data.otpSent) {
      const email = (data.email || guestForm.getValues("email") || "").trim();
      setOtpEmail(email);
      setGuestStep("otp");
      return;
    }

    if (data.error) {
      toast.error(translateJoinMessage(data.error, language));
    }
  }, [guestForm, language, signupFetcher.data, signupFetcher.state]);

  React.useEffect(() => {
    const data = checkEmailFetcher.data;
    if (!data || checkEmailFetcher.state !== "idle") return;

    if (data.userExists) {
      setOtpEmail((data.email || guestForm.getValues("email") || "").trim());
      setGuestStep("otp");
      return;
    }
    if (data.success && !data.userExists) {
      setGuestStep("details");
      return;
    }
    if (data.error) {
      setEmailStepError(translateJoinMessage(data.error, language));
    }
  }, [checkEmailFetcher.data, checkEmailFetcher.state, guestForm, language]);

  React.useEffect(() => {
    if (open) return;

    guestForm.reset({
      name: "",
      surname: "",
      email: "",
      password: "",
      communityId,
    });
    setGuestStep("email");
    setOtpEmail("");
    setEmailStepError(null);
  }, [communityId, guestForm, open]);

  const defaultTrigger = isMember ? (
    <Button
      className="w-full py-5.5 rounded-sm hover:bg-muted text-sm hover:shadow-xs font-medium border-primary/30 border-solid border bg-primary/5"
      disabled={isSubmitting}
    >
      <span className="flex w-full items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <UserCheck className="h-4 w-4 opacity-90 text-primary" />
          <span className="text-primary font-semibold">{t.joined}</span>
        </span>
      </span>
    </Button>
  ) : (
    <Button className="w-full py-5.5 rounded-sm hover:bg-muted text-sm hover:shadow-xs font-medium border-foreground/20 border-solid border bg-background">
      <span className="flex w-full items-center justify-between gap-3">
        <span className="flex items-center gap-2">
          <Users className="h-4 w-4 opacity-90 text-foreground" />
          <span className="text-foreground">{t.joinTrigger}</span>
        </span>
      </span>
    </Button>
  );

  const consentMessage = t.consent(communityName);

  const headerDescription = isMember
    ? t.memberDescription
    : isLoggedIn
      ? t.confirmDescription
      : null;

  const handleContinueWithEmail = () => {
    const rawEmail = guestForm.getValues("email");
    const trimmedEmail = typeof rawEmail === "string" ? rawEmail.trim() : "";
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setEmailStepError(t.enterValidEmail);
      return;
    }

    setEmailStepError(null);
    guestForm.setValue("email", trimmedEmail, { shouldValidate: true });

    const formData = new FormData();
    formData.append("intent", "check-email");
    formData.append("_modal", "true");
    formData.append("email", trimmedEmail);
    checkEmailFetcher.submit(formData, { method: "post", action: "/signup" });
  };

  // Leave confirmation content
  const LeaveConfirmationContent = () => (
    <div className="space-y-4">
      <div className="rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
        <p>{t.leaveQuestion(communityName)}</p>
      </div>

      {isMobile ? (
        <DrawerFooter className="px-0">
          <Button
            onClick={handleLeave}
            disabled={isSubmitting}
            variant="destructive"
            className="w-full"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t.leaving}
              </>
            ) : (
              <>
                <LogOut className="mr-2 h-4 w-4" />
                {t.leave}
              </>
            )}
          </Button>
          <DrawerClose asChild>
            <Button variant="outline" disabled={isSubmitting}>
              {t.cancel}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      ) : (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isSubmitting}
          >
            {t.cancel}
          </Button>
          <Button
            onClick={handleLeave}
            disabled={isSubmitting}
            variant="destructive"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t.leaving}
              </>
            ) : (
              <>
                <LogOut className="mr-2 h-4 w-4" />
                {t.leave}
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );

  // Form content for logged-in users (just consent)
  const MemberFormContent = () => (
    <Form {...memberForm}>
      <form
        onSubmit={memberForm.handleSubmit(onMemberSubmit)}
        className="space-y-4"
      >
        {userEmail && (
          <div className="space-y-2">
            <FormLabel>{t.yourEmail}</FormLabel>
            <Input
              type="email"
              value={userEmail}
              disabled
              className="bg-muted"
            />
          </div>
        )}

        <input type="hidden" {...memberForm.register("communityId")} />

        {isMobile ? (
          <DrawerFooter className="px-0">
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t.joining}
                </>
              ) : (
                t.join
              )}
            </Button>
            <DrawerClose asChild>
              <Button variant="outline" disabled={isSubmitting}>
                {t.cancel}
              </Button>
            </DrawerClose>
          </DrawerFooter>
        ) : (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              {t.cancel}
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t.joining}
                </>
              ) : (
                t.join
              )}
            </Button>
          </div>
        )}
        <p className="text-center text-xs text-muted-foreground">
          {consentMessage}
        </p>
      </form>
    </Form>
  );

  // Form content for non-logged-in users (name, surname, email)
  const GuestFormContent = () => (
    <Form {...guestForm}>
      <form
        onSubmit={guestForm.handleSubmit(onGuestSubmit)}
        className="space-y-4"
      >
        <div className="space-y-2">
          <Button
            type="button"
            onClick={handleGoogleOAuth}
            disabled={isSubmittingOAuth || isInAppBrowser}
            variant="outline"
            className="w-full hover:bg-muted hover:text-foreground"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 48 48"
              className="size-5 mr-1"
              aria-hidden
              focusable="false"
            >
              <path
                fill="#FFC107"
                d="M43.611 20.083H42V20H24v8h11.303C33.843 32.658 29.29 36 24 36c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.676 6.053 29.629 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20c10.494 0 19.143-7.656 19.143-20 0-1.341-.147-2.652-.432-3.917z"
              />
              <path
                fill="#FF3D00"
                d="M6.306 14.691l6.571 4.813C14.297 16.128 18.787 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.676 6.053 29.629 4 24 4 15.316 4 7.954 8.924 6.306 14.691z"
              />
              <path
                fill="#4CAF50"
                d="M24 44c5.196 0 9.86-1.992 13.38-5.223l-6.173-5.234C29.093 34.484 26.682 35.5 24 35.5c-5.262 0-9.799-3.507-11.397-8.248l-6.52 5.017C8.704 39.043 15.83 44 24 44z"
              />
              <path
                fill="#1976D2"
                d="M43.611 20.083H42V20H24v8h11.303c-1.018 2.977-3.279 5.308-6.093 6.443l.001-.001 6.173 5.234C34.84 40.782 43 36 43 24c0-1.341-.147-2.652-.432-3.917z"
              />
            </svg>
            {isSubmittingOAuth ? <Spinner aria-label={t.loading} /> : t.continueWithGoogle}
          </Button>
          {isInAppBrowser ? <GoogleInAppBrowserHint /> : null}
        </div>

        <div className="my-4 flex items-center gap-4">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">{t.or}</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <FormField
          control={guestForm.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  type="email"
                  placeholder={t.email}
                  aria-label={t.email}
                  {...field}
                  onChange={(event) => {
                    field.onChange(event.target.value);
                    if (emailStepError) {
                      setEmailStepError(null);
                    }
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        {emailStepError && (
          <p className="text-sm text-destructive">{emailStepError}</p>
        )}

        <input type="hidden" {...guestForm.register("communityId")} />

        {guestStep === "email" && (
          <Button
            type="button"
            onClick={handleContinueWithEmail}
            disabled={isCheckingEmail || isSubmittingOAuth}
            className="w-full"
          >
            {isCheckingEmail ? <Spinner aria-label={t.loading} /> : t.continueWithEmail}
          </Button>
        )}

        <div
          className={`overflow-hidden transition-[max-height,opacity,transform] duration-300 ease-out ${
            guestStep === "details"
              ? "max-h-[420px] opacity-100 translate-y-0"
              : "max-h-0 opacity-0 translate-y-1 pointer-events-none"
          }`}
        >
          <div>
            <div className="space-y-4 pt-2">
              <FormField
                control={guestForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder={t.name} aria-label={t.name} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={guestForm.control}
                name="surname"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder={t.surname}
                        aria-label={t.surname}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={guestForm.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder={t.password}
                        aria-label={t.password}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {signupFetcher.data?.fieldErrors?.password && (
                <p className="text-sm text-destructive">
                  {translateJoinMessage(
                    signupFetcher.data.fieldErrors.password[0],
                    language,
                  )}
                </p>
              )}

              {signupFetcher.data?.error && (
                <p className="text-sm text-destructive">
                  {translateJoinMessage(signupFetcher.data.error, language)}
                </p>
              )}

              {isMobile ? (
                <DrawerFooter className="px-0">
                  <Button
                    type="submit"
                    disabled={isSubmittingOAuth || isSubmittingGuestSignup}
                    className="w-full"
                  >
                    {isSubmittingGuestSignup ? (
                      <Spinner aria-label={t.loading} />
                    ) : (
                      t.continueToVerify
                    )}
                  </Button>
                </DrawerFooter>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmittingOAuth || isSubmittingGuestSignup}
                  className="w-full"
                >
                  {isSubmittingGuestSignup ? (
                    <Spinner aria-label={t.loading} />
                  ) : (
                    t.continueToVerify
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          {consentMessage}
        </p>
      </form>
    </Form>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>{trigger || defaultTrigger}</DrawerTrigger>
        <DrawerContent className="max-h-[90dvh] flex flex-col overflow-hidden">
          <DrawerHeader>
            <DrawerTitle
              className={
                !isMember
                  ? "text-center text-2xl font-extrabold tracking-tight"
                  : undefined
              }
            >
              {isMember
                ? t.leaveTitle(communityName)
                : !isLoggedIn && guestStep === "otp"
                  ? t.verifyTitle
                  : t.joinTitle(communityName)}
            </DrawerTitle>
            {headerDescription && (
              <DrawerDescription className="">
                {headerDescription}
              </DrawerDescription>
            )}
          </DrawerHeader>
          <div className="flex-1 min-h-0 overflow-y-auto px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
            {isMember ? (
              <LeaveConfirmationContent />
            ) : isLoggedIn ? (
              <MemberFormContent />
            ) : guestStep === "otp" ? (
              <OtpInputInline
                email={otpEmail}
                communityId={communityId}
                returnTo={returnTo}
                onSuccess={() => {
                  toast.success(t.welcome(communityName));
                  setOpen(false);
                  navigate(window.location.pathname + window.location.search, {
                    replace: true,
                  });
                }}
              />
            ) : (
              <GuestFormContent />
            )}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger || defaultTrigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle
            className={
              !isMember
                ? "text-center text-2xl font-extrabold tracking-tight"
                : undefined
            }
          >
            {isMember
              ? t.leaveTitle(communityName)
              : !isLoggedIn && guestStep === "otp"
                ? t.verifyTitle
                : t.joinTitle(communityName)}
          </DialogTitle>
          {headerDescription && (
            <DialogDescription>{headerDescription}</DialogDescription>
          )}
        </DialogHeader>
        {isMember ? (
          <LeaveConfirmationContent />
        ) : isLoggedIn ? (
          <MemberFormContent />
        ) : guestStep === "otp" ? (
          <OtpInputInline
            email={otpEmail}
            communityId={communityId}
            returnTo={returnTo}
            onSuccess={() => {
              toast.success(t.welcome(communityName));
              setOpen(false);
              navigate(window.location.pathname + window.location.search, {
                replace: true,
              });
            }}
          />
        ) : (
          <GuestFormContent />
        )}
      </DialogContent>
    </Dialog>
  );
}

