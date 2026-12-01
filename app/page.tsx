import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Identities from "@/components/Identities";
import Personalities from "@/components/Personalities";
import Career from "@/components/Career";
import Game from "@/components/Game";
import Timeline from "@/components/Timeline";
import Achievements from "@/components/Achievements";
import DissolveTrigger from "@/components/DissolveTrigger";
import { events, profile } from "@/data/events";

export default function Home() {
  return (
    <main>
      <Nav />
      <Hero />
      <Identities />
      <Personalities />
      <Career />
      <Game />
      <Timeline />
      <Achievements />
      <footer className="footer">
        <div className="container">
          <p>⬡ <DissolveTrigger className="footer-sig">{profile.title}</DissolveTrigger> · 由 {events.length} 段记忆组成</p>
          <p style={{ marginTop: 6 }}>{profile.motto} — {profile.name}</p>
          <div className="footer-links">
            {profile.links.map((link) => (
              <a key={link.label} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>
            ))}
          </div>
        </div>
      </footer>
    </main>
  );
}
