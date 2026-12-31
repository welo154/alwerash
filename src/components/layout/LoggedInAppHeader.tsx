"use client";

import Image from "next/image";
import Link from "@/components/navigation/SiteLink";
import { UserMenu } from "./UserMenu";
import { SearchBar } from "./SearchBar";
import { CoursesMegaMenuPanel } from "./CoursesMegaMenu";
import { HeaderLanguageToggle } from "./HeaderLanguageToggle";
import { MobileSiteNavBar } from "./MobileSiteNavBar";
import { useT } from "@/components/i18n/Tr";
import { SUBSCRIPTION_PRICING_PATH } from "@/lib/subscription-routes";

export type LoggedInAppHeaderProps = {
  user?: { name?: string | null; email?: string | null; image?: string | null } | null;
  isAdmin?: boolean;
  /** Authenticated `/home` only: fixed bar size + hero logo (no transparent hit overlay). */
  homeLayout?: boolean;
  /** Drop the default 50px header bottom margin (page controls spacing). */
  flushBottom?: boolean;
};

const BAR_GREEN = "#004B3C";
const pangeaFont =
  '"FwTRIAL Pangea VAR", var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif';

export function LoggedInAppHeader({
  user,
  isAdmin = false,
  homeLayout = false,
  flushBottom = false,
}: LoggedInAppHeaderProps) {
  const isGuest = !user;
  const t = useT();
  const homeHref = isGuest ? "/" : "/home";

  return (
    <>
      <header
        className={
          homeLayout || flushBottom
            ? "relative z-50 mb-0 w-full bg-white pt-[37px] min-[744px]:pt-[7px] lg:hidden"
            : "relative z-50 mb-[24px] w-full bg-white pt-[37px] min-[744px]:pt-[7px] lg:hidden"
        }
        aria-label={isGuest ? "Site header" : "Logged in header"}
      >
        <MobileSiteNavBar homeHref={homeHref} tabletSearch={homeLayout ? "home" : "site"} />
      </header>

      <header
        className={
          homeLayout || flushBottom
            ? "relative z-50 mb-0 hidden w-full px-[40px] pt-[35px] lg:block"
            : "relative z-50 mb-[50px] hidden w-full px-[40px] pt-[35px] lg:block"
        }
        aria-label={isGuest ? "Site header" : "Logged in header"}
      >
      <div
        className={
          homeLayout
            ? "relative mx-auto h-[112px] w-[1345.585px] max-w-full overflow-visible"
            : "relative h-[112px] w-full"
        }
      >
        <svg
          className="pointer-events-none absolute inset-0 z-30 h-full w-full overflow-visible"
          viewBox={homeLayout ? "0 0 1345.585 112" : "0 0 1345 112"}
          preserveAspectRatio="none"
          fill="none"
          aria-hidden
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M1289.96 0C1320.34 0 1344.96 24.6243 1344.96 55V57C1344.96 87.3757 1320.34 112 1289.96 112H9.96477C-5.88179 112 -1.61592 96 14.2306 96H170.965C195.265 95.9998 214.965 76.3004 214.965 52V50C214.965 22.3858 237.351 0 264.965 0H1289.96Z"
            fill={BAR_GREEN}
          />
        </svg>

        {homeLayout ? (
          <Link
            href="/home"
            className="absolute left-[-12px] top-[4px] z-50 block"
            style={{ width: 220 }}
            aria-label="Go to home"
          >
            <Image
              src="/brand/alwerash-logo-hero.png"
              alt="Alwerash"
              width={220}
              height={220}
              className="block h-auto w-[220px] max-w-none"
              unoptimized
              priority
            />
          </Link>
        ) : (
          <>
            <Link
              href={isGuest ? "/" : "/home"}
              className="absolute top-[8px] left-0 z-10 block bg-transparent"
              aria-label={isGuest ? "Go to landing page" : "Go to home"}
              tabIndex={-1}
            >
              <Image
                src="/brand/alwerash-logo.png"
                alt="Alwerash"
                width={220}
                height={96}
                className="h-[96px] w-[220px] bg-transparent object-contain mix-blend-multiply"
                unoptimized
                priority
              />
            </Link>

            {/* Transparent click-target sitting above the z-40 nav bar, covering only the logo area */}
            <Link
              href={isGuest ? "/" : "/home"}
              className="absolute top-[8px] left-0 z-50 block h-[96px] w-[220px] bg-transparent"
              aria-label={isGuest ? "Go to landing page" : "Go to home"}
            />
          </>
        )}

        <div
          className="absolute inset-0 z-40 flex min-w-0 items-center justify-between pl-[280px] pr-[55px] text-white"
          style={{ fontFamily: pangeaFont }}
        >
          <div className="flex shrink-0 items-center">
            <nav className="hidden items-center gap-[30px] text-[18px] font-normal leading-normal text-white lg:flex">
              <div className="group relative">
                <Link
                  href="/course"
                  className="inline-flex w-[82px] min-w-[82px] max-w-[82px] shrink-0 items-center gap-0 whitespace-nowrap text-[18px] font-normal leading-[33px] text-white hover:opacity-90"
                >
                  {t("Courses")}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4 w-4 transition-transform duration-(--duration-base) ease-(--ease-out) group-hover:rotate-180 group-has-focus-visible:rotate-180"
                    aria-hidden
                  >
                    <path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </Link>

                {/* Bridges the gap so group-hover stays active while moving to the panel */}
                <div
                  className="absolute top-full left-0 z-2000 h-3 w-[min(100%,220px)] max-w-full"
                  aria-hidden
                />

                <div className="motion-dropdown absolute top-full left-0 z-2000 mt-1 opacity-0 pointer-events-none group-hover:pointer-events-auto group-hover:opacity-100 group-has-focus-visible:pointer-events-auto group-has-focus-visible:opacity-100">
                  <CoursesMegaMenuPanel />
                </div>
              </div>
              <Link href="/library" className="inline-flex w-[54px] min-w-[54px] max-w-[54px] shrink-0 items-center whitespace-nowrap text-white hover:opacity-90">
                {t("Library")}
              </Link>
              <Link href="/events" className="inline-flex w-[53px] min-w-[53px] max-w-[53px] shrink-0 items-center whitespace-nowrap text-white hover:opacity-90">
                {t("Events")}
              </Link>
            </nav>

            <div className="ml-[30px] hidden shrink-0 lg:flex">
              <SearchBar variant="toolbar" />
            </div>
            <button
              type="button"
              aria-label="Search"
              className="ml-[15px] hidden h-10 w-10 shrink-0 items-center justify-center lg:flex"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 41 41"
                fill="none"
                aria-hidden
              >
                <path
                  d="M20.25 12.25L28.25 20.25L20.25 28.25M28.25 20.25H12.25M40.25 20.25C40.25 31.2957 31.2957 40.25 20.25 40.25C9.2043 40.25 0.25 31.2957 0.25 20.25C0.25 9.2043 9.2043 0.25 20.25 0.25C31.2957 0.25 40.25 9.2043 40.25 20.25Z"
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{ stroke: "#FFFFFF", strokeOpacity: 1, opacity: 1 }}
                />
              </svg>
            </button>
          </div>

          <div className="flex shrink-0 items-center">
            {isGuest ? (
              <>
                <Link
                  href="/login"
                  className="mr-[15px] inline-flex items-center justify-center bg-transparent text-[18px] font-bold leading-none text-white hover:opacity-90"
                  style={{
                    display: "inline-flex",
                    height: 36,
                    padding: "0 16px",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 25,
                    border: "0.3px solid #fff",
                  }}
                >
                  {t("Log in")}
                </Link>
                <Link
                  href={SUBSCRIPTION_PRICING_PATH}
                  className="items-center justify-center whitespace-nowrap text-[18px] font-bold leading-none text-[#141413] hover:opacity-90"
                  style={{
                    display: "flex",
                    width: 85,
                    height: 36,
                    padding: "0 16px",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: 25,
                    border: "0.3px solid rgb(0 0 0 / 40%)",
                    background: "var(--Purple, #EA83F0)",
                    boxSizing: "border-box",
                  }}
                >
                  {t("Sign up")}
                </Link>
                <span className="ml-[15px] inline-flex">
                  <HeaderLanguageToggle tone="light" />
                </span>
              </>
            ) : (
              <>
            <Link
              href="/course"
              className="mr-[8px] hidden whitespace-nowrap text-[18px] font-normal leading-normal text-white hover:opacity-90 md:inline"
            >
              {t("My Learning")}
            </Link>
            <Link
              href="/course"
              className="mr-[5px] hidden h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/10 lg:flex"
              aria-label="Favorites"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 18"
                fill="none"
                className="h-[20px] w-[18px]"
                aria-hidden
              >
                <path
                  d="M17.4121 2.21452C16.9723 1.76608 16.4501 1.41034 15.8753 1.16763C15.3005 0.924925 14.6845 0.800003 14.0623 0.800003C13.4402 0.800003 12.8241 0.924925 12.2494 1.16763C11.6746 1.41034 11.1524 1.76608 10.7126 2.21452L9.79982 3.14476L8.88704 2.21452C7.99863 1.30912 6.79369 0.800472 5.5373 0.800472C4.2809 0.800472 3.07596 1.30912 2.18756 2.21452C1.29915 3.11992 0.800049 4.3479 0.800049 5.62833C0.800049 6.90876 1.29915 8.13674 2.18756 9.04214L9.79982 16.8L17.4121 9.04214C17.8521 8.59391 18.2012 8.06171 18.4393 7.47596C18.6775 6.89021 18.8 6.26237 18.8 5.62833C18.8 4.99428 18.6775 4.36645 18.4393 3.7807C18.2012 3.19495 17.8521 2.66275 17.4121 2.21452Z"
                  stroke="white"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Link>
            <button
              type="button"
              className="mr-[20px] hidden h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-white/10 lg:flex"
              aria-label="Notifications"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 22"
                fill="none"
                className="h-[20px] w-[18px]"
                aria-hidden
              >
                <path
                  d="M11.5801 19.8534C11.4043 20.1565 11.1519 20.4081 10.8483 20.583C10.5447 20.7579 10.2005 20.85 9.8501 20.85C9.49972 20.85 9.15549 20.7579 8.85187 20.583C8.54826 20.4081 8.29591 20.1565 8.1201 19.8534M15.8501 6.85106C15.8501 5.25948 15.218 3.73309 14.0927 2.60767C12.9675 1.48225 11.4414 0.849998 9.8501 0.849998C8.2588 0.849998 6.73268 1.48225 5.60746 2.60767C4.48224 3.73309 3.8501 5.25948 3.8501 6.85106C3.8501 13.8523 0.850098 15.8527 0.850098 15.8527H18.8501C18.8501 15.8527 15.8501 13.8523 15.8501 6.85106Z"
                  stroke="white"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <UserMenu user={user!} theme="green" />
              </>
            )}
          </div>
        </div>
      </div>
      </header>
    </>
  );
}











