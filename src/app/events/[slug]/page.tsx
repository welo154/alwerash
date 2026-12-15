import { notFound } from "next/navigation";
import { EventDetailView } from "@/components/events/EventDetailView";
import { getEventBySlug } from "@/components/events/events-data";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const event = getEventBySlug(slug);
  if (!event) notFound();
  return <EventDetailView event={event} />;
}
