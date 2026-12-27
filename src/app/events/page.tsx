import { pageMetadata } from "@/lib/seo";
import { EventsListing } from "@/components/events/EventsListing";

export const metadata = pageMetadata({
  title: "Design Events and Talks",
  description:
    "Talks and events for designers from Alwerash: see what is coming up, where it is and how to join.",
  path: "/events",
});

export default function EventsPage() {
  return <EventsListing />;
}
