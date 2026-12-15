"use client";

import { useArabicLayout } from "@/components/providers/LocaleProvider";
import { pangeaFontFamily } from "@/lib/fonts/pangea";
import { eventsListingCopy, localizeEvent, type EventItem } from "./events-data";

function CrumbChevron({ arabic }: { arabic: boolean }) {
  return (
    <img
      src="/events/icon-crumb.svg"
      alt=""
      width={14.5}
      height={7.5}
      className={arabic ? "rotate-90" : "-rotate-90"}
    />
  );
}

function CrumbNav({
  items,
  className,
  arabic,
}: {
  items: { label: string; href?: string }[];
  className: string;
  arabic: boolean;
}) {
  return (
    <nav aria-label="Breadcrumb" className={`flex items-center text-black/60 ${className}`}>
      {items.map((item, index) => (
        <span key={item.label} className="flex items-center gap-[10px] min-[744px]:gap-[16px]">
          {index > 0 ? <CrumbChevron arabic={arabic} /> : null}
          {item.href ? (
            <a href={item.href} className="hover:text-black">
              {item.label}
            </a>
          ) : (
            <span>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

function TicketButton({ label, arabic }: { label: string; arabic: boolean }) {
  return (
    <div className={`relative h-[50px] ${arabic ? "w-[224px]" : "w-[198px]"}`}>
      <div
        className={`flex h-[50px] items-center rounded-[23px] border border-black/30 bg-[#FF8CFF] px-[16px] ${arabic ? "w-[224px]" : "w-[198px]"}`}
      >
        <span className="text-[24px] leading-none font-medium whitespace-nowrap">{label}</span>
      </div>
      <img
        src="/events/icon-ticket-ring.svg"
        alt=""
        width={50.3}
        height={50.3}
        className={`absolute top-0 ${arabic ? "left-[-8px] -scale-x-100" : "right-[-8px]"}`}
      />
      <img
        src="/events/icon-ticket-arrow.svg"
        alt=""
        width={21.5}
        height={21.5}
        className={`absolute top-[15px] ${arabic ? "left-[7px] -scale-x-100" : "right-[7px]"}`}
      />
    </div>
  );
}

function InfoCard({
  event,
  dateClassName,
  priceClassName,
  className,
  arabic,
}: {
  event: ReturnType<typeof localizeEvent>;
  dateClassName: string;
  priceClassName: string;
  className: string;
  arabic: boolean;
}) {
  return (
    <aside className={`relative rounded-[50px] border border-black/30 bg-white ${className}`}>
      <div className="flex items-start justify-between">
        <p className={dateClassName}>{event.dateRange}</p>
        <img src="/events/icon-heart.svg" alt="" width={25.6} height={23.6} className="shrink-0" />
      </div>
      <p className={priceClassName}>{event.price}</p>
      <div className="mt-[28px] flex flex-col gap-[16px]">
        <MetaRow icon="/events/icon-calendar.svg" width={20.5} height={21.5} label={event.date} />
        <MetaRow icon="/events/icon-clock.svg" width={21.5} height={20.5} label={event.time} />
        <MetaRow icon="/events/icon-language.svg" width={23.5} height={24.5} label={event.languages} />
        <MetaRow icon="/events/icon-pin.svg" width={22.5} height={26.5} label={event.location} />
      </div>
      <div className="mt-[36px]">
        <TicketButton label={event.ticket} arabic={arabic} />
      </div>
    </aside>
  );
}

function MetaRow({
  icon,
  width,
  height,
  label,
}: {
  icon: string;
  width: number;
  height: number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-[18px]">
      <img src={icon} alt="" width={width} height={height} className="shrink-0" />
      <span className="text-[16px] leading-normal">{label}</span>
    </div>
  );
}

export function EventDetailView({ event: source }: { event: EventItem }) {
  const arabic = useArabicLayout();
  const event = localizeEvent(source, arabic);
  const copy = eventsListingCopy[arabic ? "ar" : "en"];
  const mobileCrumbs = arabic
    ? [
        { label: "الدورات", href: "/events" },
        { label: "الفصول" },
        { label: "الرسم 101" },
      ]
    : [
        { label: "Library", href: "/library" },
        { label: "Books" },
        { label: "Editing by Design" },
      ];
  const tabletCrumbs = arabic
    ? [
        { label: "الدورات", href: "/events" },
        { label: "الفصول" },
        { label: "الرسوم التوضيحية 101" },
      ]
    : [
        { label: "Events", href: "/events" },
        { label: "Classes" },
        { label: "Illustration 101" },
      ];

  return (
    <div
      className="bg-white text-black"
      dir={arabic ? "rtl" : "ltr"}
      style={{ fontFamily: pangeaFontFamily }}
    >
      <div className="min-[744px]:hidden pb-[64px]">
        <CrumbNav
          arabic={arabic}
          className="gap-[14px] px-[30px] pt-0 text-[14px]"
          items={mobileCrumbs}
        />
        <div className="mt-[12px] h-px w-full bg-black/20" />
        <div className="mx-[6px] mt-[16px] h-[274px] overflow-hidden rounded-[50px] border border-black/30">
          <img src={event.coverSrc} alt="" className="h-full w-full object-cover" />
        </div>
        <h1 className="mt-[24px] px-[30px] text-[24px] leading-[1.2] font-medium">{event.title}</h1>
        <p className="mt-[8px] px-[30px] text-[16px] leading-[1.27] font-medium opacity-60">
          {event.tags}
        </p>
        <InfoCard
          arabic={arabic}
          event={arabic ? { ...event, price: "250 جنيه مصري" } : event}
          className="mx-[30px] mt-[20px] px-[36px] pt-[28px] pb-[28px]"
          dateClassName="text-[20px] leading-normal font-medium"
          priceClassName="mt-[6px] text-[32px] leading-normal font-medium"
        />
        <p className="mt-[28px] px-[30px] text-[14px] leading-normal opacity-60">
          {copy.descriptionLabel}
        </p>
        <p className="mt-[10px] px-[30px] text-[16px] leading-[1.27]">{event.description}</p>
      </div>

      <div className="hidden min-[744px]:block lg:hidden pb-[72px]">
        <CrumbNav
          arabic={arabic}
          className="-mt-[5px] gap-[18px] px-[33px] pt-0 text-[18px]"
          items={tabletCrumbs}
        />
        <div className="mt-[14px] h-px w-full bg-black/20" />
        <div className="mx-[6px] mt-[20px] h-[327px] overflow-hidden rounded-[50px] border border-black/30">
          <img src={event.coverSrc} alt="" className="h-full w-full object-cover" />
        </div>
        <div className="mt-[40px] flex items-start gap-[36px] px-[48px]">
          <div className="min-w-0 flex-1">
            <h1 className="text-[32px] leading-[1.2] font-medium">{event.title}</h1>
            <p className="mt-[16px] text-[18px] leading-[1.27]">{event.description}</p>
            <p className="mt-[28px] text-[18px] leading-[1.27] font-medium opacity-60">{event.tags}</p>
          </div>
          <InfoCard
            arabic={arabic}
            event={event}
            className="w-[300px] shrink-0 px-[28px] pt-[28px] pb-[28px]"
            dateClassName="text-[24px] leading-normal font-medium"
            priceClassName="mt-[8px] text-[36px] leading-normal font-medium"
          />
        </div>
      </div>

      <div className="hidden pb-[80px] lg:block">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-[22px] px-[40px] pt-0 text-[18px] leading-[23px] text-black/60"
      >
        {event.breadcrumb.map((item, index) => (
          <span key={item.label} className="flex items-center gap-[22px]">
            {index > 0 ? <CrumbChevron arabic={arabic} /> : null}
            {item.href ? (
              <a href={item.href} className="hover:text-black">
                {item.label}
              </a>
            ) : (
              <span>{item.label}</span>
            )}
          </span>
        ))}
      </nav>
      <div className="mt-[13px] h-px w-full bg-black/20" />

      <div className="mx-[40px] mt-[32px] h-[396px] overflow-hidden rounded-[50px] border border-black/30">
        <img src={event.coverSrc} alt="" className="h-full w-full object-cover" />
      </div>

      <div className="mt-[64px] flex items-start justify-between px-[119px]">
        <div className="w-[691px]">
          <h1 className="text-[36px] leading-[1.2] font-medium">{event.title}</h1>
          <p className="mt-[28px] text-[24px] leading-[1.27] font-normal">{event.description}</p>
          <p className="mt-[48px] text-[20px] leading-[1.27] font-medium opacity-60">{event.tags}</p>
        </div>

        <aside className="relative h-[450px] w-[345px] shrink-0 rounded-[50px] border border-black/30 bg-white">
          <p
            className={`absolute top-[35px] text-[24px] leading-normal font-medium ${arabic ? "right-[38px]" : "left-[38px]"}`}
          >
            {event.dateRange}
          </p>
          <img
            src="/events/icon-heart.svg"
            alt=""
            width={25.6}
            height={23.6}
            className={`absolute top-[36px] ${arabic ? "left-[28px]" : "right-[28px]"}`}
          />
          <p
            className={`absolute top-[77px] text-[36px] leading-normal font-medium ${arabic ? "right-[38px]" : "left-[38px]"}`}
          >
            {event.price}
          </p>
          <div
            className={`absolute top-[168px] flex flex-col gap-[16px] ${arabic ? "right-[38px]" : "left-[38px]"}`}
          >
            <MetaRow icon="/events/icon-calendar.svg" width={20.5} height={21.5} label={event.date} />
            <MetaRow icon="/events/icon-clock.svg" width={21.5} height={20.5} label={event.time} />
            <MetaRow
              icon="/events/icon-language.svg"
              width={23.5}
              height={24.5}
              label={event.languages}
            />
            <MetaRow icon="/events/icon-pin.svg" width={22.5} height={26.5} label={event.location} />
          </div>
          <div
            className={`absolute bottom-[28px] h-[50px] ${arabic ? "right-[29px] w-[224px]" : "left-[29px] w-[198px]"}`}
          >
            <div
              className={`flex h-[50px] items-center rounded-[23px] border-[0.3px] border-black bg-[#FF8CFF] px-[16px] ${arabic ? "w-[224px]" : "w-[198px]"}`}
            >
              <span className="text-[24px] leading-none font-medium whitespace-nowrap">
                {event.ticket}
              </span>
            </div>
            <img
              src="/events/icon-ticket-ring.svg"
              alt=""
              width={50.3}
              height={50.3}
              className={`absolute top-0 ${arabic ? "left-[-8px] -scale-x-100" : "right-[-8px]"}`}
            />
            <img
              src="/events/icon-ticket-arrow.svg"
              alt=""
              width={21.5}
              height={21.5}
              className={`absolute top-[15px] ${arabic ? "left-[7px] -scale-x-100" : "right-[7px]"}`}
            />
          </div>
        </aside>
      </div>
      </div>
    </div>
  );
}
