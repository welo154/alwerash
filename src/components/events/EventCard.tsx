import type { CSSProperties } from "react";
import Link from "@/components/navigation/SiteLink";
import type { LocalizedEvent } from "./events-data";

function MetaIcon({
  src,
  width,
  height,
  className,
  style,
}: {
  src: string;
  width: number;
  height: number;
  className: string;
  style?: CSSProperties;
}) {
  return <img src={src} alt="" width={width} height={height} className={className} style={style} />;
}

export function EventCard({
  event,
  width = 323,
  arabic = false,
}: {
  event: LocalizedEvent;
  width?: number;
  arabic?: boolean;
}) {
  const [firstLine, secondLine] = event.cardTitle.split(" ");
  const ticketWidth = arabic ? 224 : 198;
  const ringLeft = arabic ? width - 27 - ticketWidth - 6 : 27 + ticketWidth - 44;
  const textSide = arabic ? "right-[74px] text-right" : "left-[74px]";
  const iconSide = arabic ? "right-[36px]" : "left-[36px]";

  return (
    <Link
      href={`/events/${event.slug}`}
      className="relative block h-[500px] shrink-0 text-black"
      style={{ width }}
    >
      <div className="absolute top-0 left-0 h-[378px] w-full rounded-[50px] border-[0.3px] border-black bg-white" />
      <p
        className={`absolute top-[32px] w-[195px] text-[24px] leading-normal font-medium ${arabic ? "right-[36px] text-right" : "left-[36px]"}`}
      >
        {firstLine}
        {secondLine ? (
          <>
            <br />
            {secondLine}
          </>
        ) : null}
      </p>
      <MetaIcon
        src="/events/icon-heart.svg"
        width={25.6}
        height={23.6}
        className="absolute top-[32px]"
        style={arabic ? { left: 35 } : { left: width - 60 }}
      />
      <MetaIcon
        src="/events/icon-calendar.svg"
        width={20.5}
        height={21.5}
        className={`absolute top-[112px] ${iconSide}`}
      />
      <MetaIcon
        src="/events/icon-clock.svg"
        width={21.5}
        height={20.5}
        className={`absolute top-[144px] ${iconSide}`}
      />
      <MetaIcon
        src="/events/icon-language.svg"
        width={23.5}
        height={24.5}
        className={`absolute top-[175px] ${iconSide}`}
      />
      <MetaIcon
        src="/events/icon-pin.svg"
        width={22.5}
        height={26.5}
        className={`absolute top-[210px] ${iconSide}`}
      />
      <p className={`absolute top-[112px] text-[16px] leading-normal ${textSide}`}>{event.date}</p>
      <p className={`absolute top-[146px] text-[16px] leading-normal ${textSide}`}>{event.time}</p>
      <p className={`absolute top-[179px] text-[16px] leading-normal ${textSide}`}>{event.languages}</p>
      <p className={`absolute top-[213px] text-[16px] leading-normal ${textSide}`}>{event.location}</p>
      <div className="absolute top-[256px] left-0 h-[244px] w-full overflow-hidden rounded-[50px] border-[0.3px] border-black">
        <img src={event.coverSrc} alt="" className="h-full w-full object-cover" />
      </div>
      <div
        className={`absolute top-[419px] flex h-[50px] items-center rounded-[23px] border-[0.3px] border-black bg-[#FF8CFF] px-[16px] ${arabic ? "right-[27px]" : "left-[27px]"}`}
        style={{ width: ticketWidth }}
      >
        <span className="text-[24px] leading-none font-medium whitespace-nowrap">{event.ticket}</span>
      </div>
      <MetaIcon
        src="/events/icon-ticket-ring.svg"
        width={50.3}
        height={50.3}
        className={`absolute top-[419px] ${arabic ? "-scale-x-100" : ""}`}
        style={{ left: ringLeft }}
      />
      <MetaIcon
        src="/events/icon-ticket-arrow.svg"
        width={21.5}
        height={21.5}
        className={`absolute top-[434px] ${arabic ? "-scale-x-100" : ""}`}
        style={{ left: ringLeft + 15 }}
      />
    </Link>
  );
}
