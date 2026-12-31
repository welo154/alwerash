"use client";

import Link from "@/components/navigation/SiteLink";
import { signIn, signOut } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AuthOAuthSection,
  AuthPasswordField,
  AuthTextField,
  authHeadingStyle,
  authSubmitButtonStyle,
  authText24,
} from "./auth-form-ui";
import { buildOAuthCallbackUrl } from "./auth-oauth-icons";
import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { safeInternalPath, withNext } from "@/lib/safe-internal-path";
import { useT } from "@/components/i18n/Tr";
import { pangeaFont } from "./auth-theme";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  OAuthAccountNotLinked:
    "This email is already registered with a password. Sign in with email instead, or use the same sign-in method you used when you registered.",
  OAuthSignin: "Could not start sign-in. Please try again.",
  OAuthCallback: "Sign-in was interrupted. Please try again.",
  AccessDenied: "Access was denied. Please try again or use another sign-in method.",
  device_revoked:
    "You were signed out on this device, either because the account was used on another device or because the password was changed. Please sign in again.",
};

type LoginFieldErrors = {
  email?: string;
  password?: string;
};

export function AuthLoginPanel() {
  const t = useT();
  const arabic = useArabicLayout();
  const searchParams = useSearchParams();
  const nextParam = safeInternalPath(searchParams.get("next"));
  const registered = searchParams.get("registered") === "1";
  const verified = searchParams.get("verified") === "1";
  const oauthError = searchParams.get("error");
  const oauthErrorMessage = oauthError ? OAUTH_ERROR_MESSAGES[oauthError] : undefined;
  const oauthCallbackUrl = buildOAuthCallbackUrl(nextParam);
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [emailDraft, setEmailDraft] = useState("");

  useEffect(() => {
    if (oauthError === "device_revoked") void signOut({ redirect: false });
  }, [oauthError]);

  function clearFieldError(field: keyof LoginFieldErrors) {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFieldErrors({});
    const form = e.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");
    const errors: LoginFieldErrors = {};

    if (!email) {
      errors.email = "Email is required";
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!password) {
      errors.password = "Password is required";
    }

    if (errors.email || errors.password) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    setLoading(false);

    if (!result?.ok) {
      setFieldErrors({
        password:
          "Invalid email or password. If you registered recently, confirm your email from the link we sent, then try again.",
      });
      return;
    }

    const toast = "toast=Signed+in";
    const res = await fetch("/api/auth/session");
    const session = (await res.json()) as { user?: { roles?: string[] } };
    const roles = session?.user?.roles ?? [];
    const isAdmin = roles.includes("ADMIN");
    const isMentor = roles.includes("MENTOR");
    const isInstructor = roles.includes("INSTRUCTOR");

    // Full page loads on purpose: the whole app must re-render with the new
    // session cookie. nextParam is already restricted to same-site paths.
    /* eslint-disable @next/next/no-location-assign-relative-destination */
    if (nextParam) {
      window.location.href = nextParam.includes("?") ? `${nextParam}&${toast}` : `${nextParam}?${toast}`;
    } else if (isAdmin) {
      window.location.href = `/admin/content/tracks?${toast}`;
    } else if (isMentor) {
      window.location.href = `/mentor?${toast}`;
    } else if (isInstructor) {
      window.location.href = `/instructor?${toast}`;
    } else {
      window.location.href = `/home?${toast}`;
    }
    /* eslint-enable @next/next/no-location-assign-relative-destination */
  }

  return (
    <div
      className="auth-mobile-panel auth-login-panel flex w-full flex-col"
      data-arabic={arabic ? "true" : undefined}
    >
      <h1
        className="auth-login-title m-0 text-black"
        style={
          arabic
            ? {
                color: "#000",
                textAlign: "right",
                fontFamily: pangeaFont,
                fontSize: 36,
                fontStyle: "normal",
                fontWeight: 600,
                fontVariationSettings: '"wght" 600',
                lineHeight: "120%",
              }
            : authHeadingStyle
        }
      >
        {arabic ? "تسجيل الدخول" : "LOG IN"}
      </h1>
      <div className="auth-login-title-gap h-[74px] shrink-0" aria-hidden />

      <form onSubmit={handleSubmit} className="flex flex-col">
        {verified && (
          <p className="motion-enter mb-[18px] text-center" style={authText24}>
            {arabic
              ? "تم التحقق من البريد الإلكتروني. يمكنك تسجيل الدخول الآن."
              : "Email verified. You can sign in now."}
          </p>
        )}
        {registered && !verified && (
          <p className="motion-enter mb-[18px] text-center" style={authText24}>
            {arabic ? "تم التسجيل بنجاح. يرجى تسجيل الدخول." : "Registration successful. Please sign in."}
          </p>
        )}
        {oauthErrorMessage && (
          <p className="motion-enter mb-[18px] text-center text-red-700" style={authText24}>
            {oauthErrorMessage}
          </p>
        )}

        <AuthTextField
          id="email"
          name="email"
          type="email"
          placeholder={arabic ? "البريد الإلكتروني" : "Email"}
          autoComplete="email"
          required
          error={fieldErrors.email}
          errorId="login-email-error"
          onValueChange={() => {
            const el = document.getElementById("email") as HTMLInputElement | null;
            setEmailDraft(el?.value ?? "");
            clearFieldError("email");
          }}
        />
        <div className="auth-login-password-gap h-[18px] shrink-0" aria-hidden />

        <AuthPasswordField
          showPassword={showPassword}
          onShowPassword={() => setShowPassword(true)}
          onHidePassword={() => setShowPassword(false)}
          placeholder={arabic ? "كلمة المرور" : "Password"}
          error={fieldErrors.password}
          errorId="login-password-error"
          onValueChange={() => clearFieldError("password")}
        />
        <div className="auth-login-forgot-gap h-[18px] shrink-0" aria-hidden />

        <p
          dir={arabic ? "rtl" : undefined}
          className="auth-login-forgot m-0 w-full text-end"
          style={authText24}
        >
          <Link href="/forgot-password" className="text-black">
            {arabic ? "نسيت كلمة المرور؟" : "Forgot Password?"}
          </Link>
        </p>
        <div className="auth-login-join-gap h-[31px] shrink-0" aria-hidden />

        <div className="auth-login-centered flex flex-col">
        <p
          dir={arabic ? "rtl" : undefined}
          className="auth-login-join m-0 mx-auto h-[29px] w-[372px] text-center text-black"
          style={authText24}
        >
          {arabic ? (
            <>
              ليس لديك حساب؟{" "}
              <Link href={withNext("/register", nextParam)} className="auth-login-join-link text-black underline">
                انضم مجانًا
              </Link>
            </>
          ) : (
            <>
              Don&apos;t have an account?{" "}
              <Link href={withNext("/register", nextParam)} className="auth-login-join-link text-black underline">
                Join for Free
              </Link>
            </>
          )}
        </p>
        <div className="auth-login-submit-gap h-[32px] shrink-0" aria-hidden />

        <button
          type="submit"
          disabled={loading}
          aria-busy={loading || undefined}
          className="motion-press auth-login-submit mx-auto flex items-center justify-center border border-black bg-white transition-colors duration-200 hover:!bg-[#64E1FF] disabled:cursor-not-allowed disabled:opacity-50"
          style={authSubmitButtonStyle}
        >
          <span key={loading ? "busy" : "idle"} className="motion-enter">
            {loading ? t("Signing in...") : t("GET STARTED")}
          </span>
        </button>

      <AuthOAuthSection
        onOAuthSignIn={(providerId) => signIn(providerId, { callbackUrl: oauthCallbackUrl })}
      />

      <div className="auth-login-resend-gap h-[68px] shrink-0" aria-hidden />

      <p
        dir={arabic ? "rtl" : undefined}
        className={`auth-login-resend m-0 text-black${arabic ? " w-full text-right" : " mx-auto w-[350px] text-center"}`}
        style={{
          color: "#000",
          fontFamily: pangeaFont,
          fontSize: 18,
          fontStyle: "normal",
          fontWeight: 400,
          fontVariationSettings: '"wght" 400',
          lineHeight: "120%",
          textAlign: arabic ? "right" : "center",
        }}
      >
        {arabic ? (
          <>
            إذا لم تتلقَ بريد التأكيد، يمكنك{" "}
            <Link
              href={
                emailDraft.trim()
                  ? `/register?checkEmail=${encodeURIComponent(emailDraft.trim())}`
                  : "/register?checkEmail="
              }
              className="auth-login-resend-link text-black underline"
            >
              إعادة إرساله
            </Link>
            .
          </>
        ) : (
          <>
            If you haven&apos;t received the confirmation email, you can{" "}
            <Link
              href={
                emailDraft.trim()
                  ? `/register?checkEmail=${encodeURIComponent(emailDraft.trim())}`
                  : "/register?checkEmail="
              }
              className="auth-login-resend-link text-black underline"
            >
              resend it
            </Link>
            .
          </>
        )}
      </p>
      <div className="auth-login-bottom-gap shrink-0" aria-hidden />
        </div>
      </form>
    </div>
  );
}
