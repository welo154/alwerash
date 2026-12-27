import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NOINDEX, pageMetadata } from "@/lib/seo";
import { EventDetailView } from "@/components/events/EventDetailView";
import { getEventBySlug } from "@/components/events/events-data";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const event = getEventBySlug((await params).slug);
  if (!event) return { title: "Event not found", robots: NOINDEX };
  return pageMetadata({
    title: event.title,
    description: `${event.title}: ${event.date}, ${event.time}, ${event.location}.`,
    path: `/events/${event.slug}`,
    image: event.coverSrc,
  });
}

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
