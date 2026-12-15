"use client";

import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { pangeaFontFamily } from "@/lib/fonts/pangea";
import { EventCard } from "./EventCard";
import { alwerashTalks, eventsListingCopy, localizeEvent } from "./events-data";

const samples = [alwerashTalks, alwerashTalks, alwerashTalks, alwerashTalks];

function SectionArrow({ size = 45, arabic = false }: { size?: number; arabic?: boolean }) {
  return (
    <img
      src="/events/icon-section-arrow.svg"
      alt=""
      width={size}
      height={size}
      className={`shrink-0 ${arabic ? "-scale-x-100" : ""}`}
    />
  );
}

function HeroSearch({
  id,
  inputClassName,
  buttonSize,
  placeholder,
  arabic,
}: {
  id: string;
  inputClassName: string;
  buttonSize: number;
  placeholder: string;
  arabic: boolean;
}) {
  return (
    <form className="flex items-center gap-[10px]">
      <label className="sr-only" htmlFor={id}>
        {placeholder}
      </label>
      <div
        className={`flex min-w-0 flex-1 items-center rounded-[50px] border border-black bg-white px-3 ${inputClassName}`}
      >
        <input
          id={id}
          name="q"
          type="search"
          placeholder={placeholder}
          className="min-w-0 flex-1 border-0 bg-transparent leading-[19.6px] font-normal text-black outline-none placeholder:text-[#73726C]"
          style={{ fontFamily: pangeaFontFamily }}
        />
      </div>
      <button type="button" aria-label="Search" className="shrink-0">
        <img
          src="/events/icon-search.svg"
          alt=""
          width={buttonSize}
          height={buttonSize}
          className={arabic ? "-scale-x-100" : ""}
        />
      </button>
    </form>
  );
}

function CardScroller({
  events,
  width,
  className,
  arabic,
}: {
  events: ReturnType<typeof localizeEvent>[];
  width?: number;
  className: string;
  arabic: boolean;
}) {
  return (
    <div
      className={`flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${className}`}
    >
      {events.map((event, index) => (
        <EventCard key={`${className}-${index}`} event={event} width={width} arabic={arabic} />
      ))}
    </div>
  );
}

export function EventsListing() {
  const arabic = useArabicLayout();
  const copy = eventsListingCopy[arabic ? "ar" : "en"];
  const cards = samples.map((event) => localizeEvent(event, arabic));

  return (
    <div
      className="bg-white text-black"
      dir={arabic ? "rtl" : "ltr"}
      style={{ fontFamily: pangeaFontFamily }}
    >
      <div className="min-[744px]:hidden">
        <section className="mx-[6px] mt-[8px] rounded-[50px] border-[3px] border-[#FF8CFF] px-[22px] pt-[48px] pb-[96px]">
          <h1 className="text-[39px] leading-[1.2] font-normal">
            {copy.hero ?? (
              <>
                DISCOVER WHATS HAPPENING. <span className="font-semibold italic">EXCITING</span>{" "}
                EXPERIENCES
              </>
            )}
          </h1>
          <p className="mt-[18px] text-[18px] leading-[1.27]">{copy.heroBody}</p>
          <div className="mt-[22px]">
            <HeroSearch
              id="events-search-mobile"
              inputClassName="h-[64px] text-[18px]"
              buttonSize={64}
              placeholder={copy.search}
              arabic={arabic}
            />
          </div>
        </section>

        <section className="mt-[52px]">
          <h2 className="flex items-center gap-[12px] ps-[31px] text-[24px] leading-[1.2]">
            {arabic ? (
              <span className="font-normal">{copy.today}</span>
            ) : (
              <>
                <span className="font-normal">{copy.todayLead}</span>
                <span className="font-semibold italic">{copy.todayEm}</span>
              </>
            )}
            <SectionArrow size={28} arabic={arabic} />
          </h2>
          <div
            className={`mt-[12px] ms-[31px] flex h-[22px] items-center justify-between rounded-[23px] border border-black/30 bg-white px-[12px] text-[12px] leading-none ${arabic ? "w-[76px]" : "w-[91px]"}`}
          >
            {copy.pillPopular}
            <img src="/events/icon-chevron.svg" alt="" width={12} height={6} />
          </div>
          <CardScroller
            events={cards}
            width={305}
            arabic={arabic}
            className="mt-[28px] gap-[28px] pe-[20px] ps-[31px]"
          />
        </section>

        <section className="mt-[56px] pb-[72px]">
          <h2 className="flex items-center gap-[12px] ps-[31px] text-[24px] leading-[1.2] font-normal">
            {copy.upcoming}
            <SectionArrow size={28} arabic={arabic} />
          </h2>
          <CardScroller
            events={cards}
            width={305}
            arabic={arabic}
            className="mt-[48px] gap-[28px] pe-[20px] ps-[31px]"
          />
        </section>
      </div>

      <div className="hidden min-[744px]:block lg:hidden">
        <section className="mx-[32px] rounded-[50px] border-[3px] border-[#FF8CFF] px-[32px] pt-[40px] pb-[36px]">
          <h1 className="max-w-[619px] text-[40px] leading-[1.2] font-normal">
            {copy.hero ?? (
              <>
                DISCOVER WHATS HAPPENING. <span className="font-semibold italic">EXCITING</span>{" "}
                EXPERIENCES
              </>
            )}
          </h1>
          <p className="mt-[16px] max-w-[619px] text-[20px] leading-[1.27]">{copy.heroBody}</p>
          <div className="mt-[18px] max-w-[640px]">
            <HeroSearch
              id="events-search-tablet"
              inputClassName="h-[56px] text-[20px]"
              buttonSize={56}
              placeholder={copy.search}
              arabic={arabic}
            />
          </div>
        </section>

        <section className="mt-[40px]">
          <div className="flex items-center pe-[40px] ps-[60px]">
            <h2 className="flex items-center gap-[14px] text-[32px] leading-[1.2]">
              {arabic ? (
                <span className="font-normal">{copy.today}</span>
              ) : (
                <span className="flex items-center gap-[4px]">
                  <span className="font-normal">{copy.todayLead}</span>
                  <span className="font-semibold italic">{copy.todayEm}</span>
                </span>
              )}
              <SectionArrow size={32} arabic={arabic} />
            </h2>
            <div className="ms-auto flex h-[32px] w-[110px] items-center justify-between rounded-[23px] border border-black/30 bg-white px-[16px] text-[16px] leading-none">
              {copy.pillToday}
              <img src="/events/icon-chevron.svg" alt="" width={18.5} height={9.5} />
            </div>
          </div>
          <div className="mt-[28px] flex gap-[30px] ps-[48px]">
            {cards.slice(0, 2).map((event, index) => (
              <EventCard key={`tablet-today-${index}`} event={event} arabic={arabic} />
            ))}
          </div>
        </section>

        <section className="mt-[64px] pb-[80px]">
          <h2 className="flex items-center gap-[14px] ps-[60px] text-[32px] leading-[1.2] font-normal">
            {copy.upcoming}
            <SectionArrow size={32} arabic={arabic} />
          </h2>
          <div className="mt-[28px] flex gap-[30px] ps-[48px]">
            {cards.slice(0, 2).map((event, index) => (
              <EventCard key={`tablet-upcoming-${index}`} event={event} arabic={arabic} />
            ))}
          </div>
        </section>
      </div>

      <div className="hidden lg:block">
      <section className="px-[40px] pt-[46px]">
        <div className="relative h-[698px] w-[1360px] overflow-hidden">
          <img
            src="/events/hero-frame.svg"
            alt=""
            width={1360}
            height={698}
            className="pointer-events-none absolute top-0 left-0"
          />

          <div
            className={`absolute top-[208px] w-[688px] text-[48px] leading-[1.2] font-normal ${arabic ? "right-[80px] text-right" : "left-[80px]"}`}
          >
            {copy.hero ?? (
              <>
                DISCOVER WHATS HAPPENING. <span className="font-semibold italic">EXCITING</span>{" "}
                EXPERIENCES
              </>
            )}
          </div>
          <p
            className={`absolute top-[344px] w-[691px] text-[24px] leading-[1.27] font-normal ${arabic ? "right-[80px] text-right" : "left-[80px]"}`}
          >
            {copy.heroBody}
          </p>
          <form
            className={`absolute top-[447px] flex items-center gap-[16px] ${arabic ? "right-[77px]" : "left-[77px]"}`}
          >
            <label className="sr-only" htmlFor="events-search">
              {copy.search}
            </label>
            <div className="flex h-[76px] w-[603px] items-center rounded-[50px] border border-black bg-white px-3">
              <input
                id="events-search"
                name="q"
                type="search"
                placeholder={copy.search}
                className="min-w-0 flex-1 border-0 bg-transparent text-[20px] leading-[19.6px] font-normal text-black outline-none placeholder:text-[#73726C]"
                style={{ fontFamily: pangeaFontFamily }}
              />
            </div>
            <button type="button" aria-label="Search" className="shrink-0">
              <img
                src="/events/icon-search.svg"
                alt=""
                width={73}
                height={73}
                className={arabic ? "-scale-x-100" : ""}
              />
            </button>
          </form>

          <div
            className={`absolute top-[118px] flex gap-[30px] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${arabic ? "right-[888px] left-[32px]" : "right-[32px] left-[888px]"}`}
          >
            {cards.map((event, index) => (
              <EventCard key={`hero-${index}`} event={event} arabic={arabic} />
            ))}
          </div>
        </div>
      </section>

      <section className="mt-[94px]">
        <div className="flex items-center pe-[65px] ps-[120px]">
          <h2 className="flex items-center gap-[24px] text-[36px] leading-[1.2] font-normal">
            {copy.today}
            <SectionArrow arabic={arabic} />
          </h2>
          <div className="ms-auto flex h-[32px] w-[110px] items-center justify-between rounded-[23px] border-[0.3px] border-black bg-white px-[16px] text-[16px] leading-none">
            {copy.pillToday}
            <img src="/events/icon-chevron.svg" alt="" width={18.5} height={9.5} />
          </div>
        </div>
        <div className="mt-[36px] flex gap-[30px] ps-[117px]">
          {cards.map((event, index) => (
            <EventCard key={`today-${index}`} event={event} arabic={arabic} />
          ))}
        </div>
      </section>

      <section className="mt-[62px] pb-[100px]">
        <h2 className="flex items-center gap-[24px] ps-[123px] text-[36px] leading-[1.2] font-normal">
          {copy.upcoming}
          <SectionArrow arabic={arabic} />
        </h2>
        <div className="mt-[36px] flex gap-[30px] ps-[120px]">
          {cards.map((event, index) => (
            <EventCard key={`upcoming-${index}`} event={event} arabic={arabic} />
          ))}
        </div>
      </section>
      </div>
    </div>
  );
}
