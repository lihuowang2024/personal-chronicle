import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import SearchBar from "@/components/SearchBar";
import Identities from "@/components/Identities";
import Personalities from "@/components/Personalities";
import Career from "@/components/Career";
import Game from "@/components/Game";
import Timeline from "@/components/Timeline";
import Achievements from "@/components/Achievements";
import Guestbook from "@/components/Guestbook";
import SystemDashboard from "@/components/SystemDashboard";
import About from "@/components/About";
import DissolveTrigger from "@/components/DissolveTrigger";
import Link from "next/link";
import { events, profile, changelog, versionFor } from "@/data/events";

export default function Home() {
  return (
    <main>
      <Nav />
      <Hero />
      <SearchBar />
      <Identities />
      <Personalities />
      <Career />
      <Game />
      <Timeline />
      <Achievements />
      <Guestbook />
      <SystemDashboard />
      <About />
      <footer className="footer">
        <div className="container">
          <p>⬡ <DissolveTrigger className="footer-sig">{profile.title}</DissolveTrigger> · 由 {events.length} 段记忆组成</p>
          <p style={{ marginTop: 6 }}>{profile.motto} — {profile.name}</p>
          <div className="footer-links">
            {profile.links.map((link) => (
              <a key={link.label} href={link.url} target="_blank" rel="noreferrer">{link.label}</a>
            ))}
            <Link href="/blog" className="footer-blog">博客</Link>
            <Link href="/changelog" className="footer-changelog">更新日志</Link>
          </div>
          <p className="footer-version">当前版本 {versionFor(changelog.length)} · 共 {changelog.length} 次改动</p>
        </div>
      </footer>
    </main>
  );
}
