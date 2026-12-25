import { useId, useState } from "react";
import { Link, useFetcher } from "react-router";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Eye, EyeOff, XIcon } from "lucide-react";
import LuhiveLogo from "~/assets/images/LuhiveLogo.svg";
import { AUTH_TEXTS, translateAuthError } from "~/modules/auth/model/auth-texts";
import { useClubLanguage } from "~/modules/club-site/hooks/use-club-language";
import { GoogleInAppBrowserHint } from "~/shared/components/google-in-app-browser-hint";
import { Button } from "~/shared/components/ui/button";
import {
	Dialog,
	DialogDescription,
	DialogOverlay,
	DialogPortal,
	DialogTitle,
} from "~/shared/components/ui/dialog";
import { Input } from "~/shared/components/ui/input";
import { Label } from "~/shared/components/ui/label";
import { Spinner } from "~/shared/components/ui/spinner";
import { useIsInAppBrowser } from "~/shared/hooks/use-is-in-app-browser";
import { Routes } from "~/shared/lib/routing/routes";

type LoginResult = { success: boolean; error?: string };

/**
 * Sign-in without leaving the page: the page stays visible, blurred, behind a
 * sign-in card. Use it wherever an action needs an account.
 *
 *   const [open, setOpen] = useState(false);
 *   <SignInOverlay open={open} onOpenChange={setOpen} returnTo="/some/page" />
 *
 * It posts to the normal `/login` action, so every sign-in rule lives in one
 * place. On success that action redirects to `returnTo`; when `returnTo` is the
 * current page the loaders simply run again with the new session, and the
 * caller closes the overlay once it sees the signed-in user. Google sign-in
 * leaves the site and comes back to `returnTo` as a full page load.
 */
export function SignInOverlay({
	open,
	onOpenChange,
	returnTo,
	title,
	description,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	/** Same-site path (it may carry a query and a hash) to land on after sign-in. */
	returnTo: string;
	title?: string;
	description?: string;
}) {
	const language = useClubLanguage();
	const t = AUTH_TEXTS[language];
	const emailId = useId();
	const passwordId = useId();
	const fetcher = useFetcher<LoginResult>();
	const isInAppBrowser = useIsInAppBrowser();
	const [showPassword, setShowPassword] = useState(false);

	const intent = fetcher.formData?.get("intent");
	const busy = fetcher.state !== "idle";
	const error =
		!busy && fetcher.data && !fetcher.data.success ? fetcher.data.error : null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogPortal>
				<DialogOverlay className="bg-background/60 backdrop-blur-md" />
				<DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-5 overflow-y-auto rounded-2xl border border-border bg-background p-6 shadow-[0_16px_50px_rgba(0,0,0,0.10)] duration-200 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:max-w-[400px] sm:p-7">
					<div className="grid justify-items-center gap-2 text-center">
						<span className="mb-1 rounded-2xl bg-primary/10 p-3">
							<img src={LuhiveLogo} alt="" className="size-7" />
						</span>
						<DialogTitle className="text-xl leading-tight font-bold">
							{title ?? t.overlayTitle}
						</DialogTitle>
						<DialogDescription>
							{description ?? t.overlayDescription}
						</DialogDescription>
					</div>

					<div className="grid gap-2">
						<fetcher.Form method="post" action={Routes.login}>
							<input type="hidden" name="intent" value="oauth" />
							<input type="hidden" name="provider" value="google" />
							<input type="hidden" name="returnTo" value={returnTo} />
							<Button
								type="submit"
								variant="outline"
								disabled={busy || isInAppBrowser}
								className="w-full hover:bg-muted hover:text-foreground"
							>
								{busy && intent === "oauth" ? (
									<Spinner />
								) : (
									<>
										<svg
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 48 48"
											className="size-5"
											aria-hidden="true"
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
										{t.continueWithGoogle}
									</>
								)}
							</Button>
						</fetcher.Form>
						{isInAppBrowser ? <GoogleInAppBrowserHint /> : null}
					</div>

					<div className="flex items-center gap-4">
						<div className="h-px flex-1 bg-border" />
						<span className="text-xs text-muted-foreground">{t.or}</span>
						<div className="h-px flex-1 bg-border" />
					</div>

					<fetcher.Form
						method="post"
						action={Routes.login}
						className="grid gap-4"
					>
						<input type="hidden" name="intent" value="password" />
						<input type="hidden" name="returnTo" value={returnTo} />
						<div className="grid gap-2">
							<Label htmlFor={emailId}>{t.email}</Label>
							<Input
								id={emailId}
								name="email"
								type="email"
								autoComplete="email"
								placeholder={t.email}
								required
							/>
						</div>
						<div className="grid gap-2">
							<div className="flex items-center justify-between">
								<Label htmlFor={passwordId}>{t.password}</Label>
								<Link
									to={Routes.auth.forgotPassword}
									className="text-xs text-muted-foreground hover:underline"
								>
									{t.forgotPasswordLink}
								</Link>
							</div>
							<div className="relative">
								<Input
									id={passwordId}
									name="password"
									type={showPassword ? "text" : "password"}
									autoComplete="current-password"
									placeholder={t.password}
									className="pr-10"
									required
								/>
								<button
									type="button"
									onClick={() => setShowPassword((shown) => !shown)}
									aria-label={showPassword ? t.hidePassword : t.showPassword}
									className="absolute top-1/2 right-3 -translate-y-1/2 rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
								>
									{showPassword ? (
										<EyeOff className="size-4" />
									) : (
										<Eye className="size-4" />
									)}
								</button>
							</div>
						</div>
						{error ? (
							<p role="alert" className="text-sm text-destructive">
								{translateAuthError(error, language)}
							</p>
						) : null}
						<Button type="submit" disabled={busy}>
							{busy && intent === "password" ? <Spinner /> : t.logIn}
						</Button>
					</fetcher.Form>

					<p className="text-center text-sm text-muted-foreground">
						{t.noAccount}{" "}
						<Link
							to={`${Routes.signup}?returnTo=${encodeURIComponent(returnTo)}`}
							className="underline"
						>
							{t.signUp}
						</Link>
					</p>

					<DialogPrimitive.Close className="absolute top-4 right-4 rounded-sm text-muted-foreground opacity-70 outline-none hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50">
						<XIcon className="size-4" />
						<span className="sr-only">{t.close}</span>
					</DialogPrimitive.Close>
				</DialogPrimitive.Content>
			</DialogPortal>
		</Dialog>
	);
}
