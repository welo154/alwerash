export type EventItem = {
  slug: string;
  title: string;
  date: string;
  time: string;
  languages: string;
  location: string;
  dateRange: string;
  price: string;
  tags: string;
  description: string;
  coverSrc: string;
  breadcrumb: { label: string; href?: string }[];
};

const DESCRIPTION =
  "Explore upcoming events, exciting experiences, and moments worth showing up for. Find your next favorite thing to do. Explore upcoming events, exciting experiences, and moments worth showing up for. Find your next favorite thing to do. Explore upcoming events, exciting experiences, and moments worth showing up for. Find your next favorite thing to do. Explore upcoming events, exciting experiences, and moments worth showing up for. Find your next favorite thing to do.";

export const alwerashTalks: EventItem = {
  slug: "alwerash-talks",
  title: "ALWERASH TALKS",
  date: "16th October 2026",
  time: "4:30 PM - 6:00 PM",
  languages: "Arabic, English",
  location: "Al Maadi, Cairo",
  dateRange: "1st Oct - 31st Oct",
  price: "250 EGP",
  tags: "Event, Talk",
  description: DESCRIPTION,
  coverSrc: "/events/cover.png",
  breadcrumb: [
    { label: "Events", href: "/events" },
    { label: "Books" },
    { label: "Editing by Design" },
  ],
};

export function getEventBySlug(slug: string) {
  if (slug === alwerashTalks.slug) return alwerashTalks;
  return null;
}

const ARABIC_DESCRIPTION =
  "استكشف الفعاليات القادمة، والتجارب المثيرة، واللحظات التي تستحق الحضور. ابحث عن الشيء المفضل التالي الذي يمكنك القيام به. استكشف الفعاليات القادمة، والتجارب المثيرة، واللحظات التي تستحق الحضور. ابحث عن الشيء المفضل التالي الذي يمكنك القيام به. استكشف الفعاليات القادمة، والتجارب المثيرة، واللحظات التي تستحق الحضور. ابحث عن الشيء المفضل التالي الذي يمكنك القيام به. استكشف الفعاليات القادمة، والتجارب المثيرة، واللحظات التي تستحق الحضور. ابحث عن الشيء المفضل التالي الذي يمكنك القيام به.";

export type LocalizedEvent = EventItem & {
  cardTitle: string;
  ticket: string;
};

export function localizeEvent(event: EventItem, arabic: boolean): LocalizedEvent {
  if (!arabic) return { ...event, cardTitle: event.title, ticket: "GET TICKET" };
  return {
    ...event,
    title: "أحاديث ألويش",
    date: "16 أكتوبر 2026",
    time: "4:30 م - 6:00 م",
    languages: "العربية، الإنجليزية",
    location: "المعادي، القاهرة",
    dateRange: "1 أكتوبر - 31 أكتوبر",
    price: "250 جنيه",
    tags: "حدث، حديث",
    description: ARABIC_DESCRIPTION,
    ticket: "احصل على تذكرة",
    cardTitle: "أحاديث الورشة",
    breadcrumb: [
      { label: "الدورات", href: "/events" },
      { label: "الفصول" },
      { label: "الرسم 101" },
    ],
  };
}

export const eventsListingCopy = {
  en: {
    hero: null as string | null,
    heroBody:
      "Explore upcoming events, exciting experiences, and moments worth showing up for. Find your next favorite thing to do.",
    today: "EVENTS TODAY",
    todayLead: "EVENTS",
    todayEm: "TODAY",
    upcoming: "UPCOMING EVENTS",
    pillToday: "Today",
    pillPopular: "Popular",
    search: "Search for events",
    descriptionLabel: "Description",
  },
  ar: {
    hero: "اكتشـــف ما يحدث. تجــارب مثيـــرة",
    heroBody:
      "استكشف الفعاليات القادمة، والتجارب المثيرة، واللحظات التي تستحق الحضور. ابحث عن الشيء المفضل التالي لديك لتفعله.",
    today: "الفعاليــات اليوم",
    todayLead: "الفعاليــات",
    todayEm: "اليوم",
    upcoming: "الفعاليــات القادمة",
    pillToday: "اليوم",
    pillPopular: "شائع",
    search: "ابحث عن الفعاليات",
    descriptionLabel: "الوصف",
  },
};
