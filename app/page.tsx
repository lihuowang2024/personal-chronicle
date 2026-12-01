import Hero from "@/components/Hero";
import Timeline from "@/components/Timeline";
import { events, profile } from "@/data/events";

export default function Home() {
  return (
    <main>
      <Hero />
      <Timeline events={events} siteName={profile.title} />
    </main>
  );
}
