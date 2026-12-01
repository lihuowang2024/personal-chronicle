import { profile } from "@/data/events";
import MusicPlayer from "@/components/MusicPlayer";

const navItems = [
  { label: "首页", href: "#top" },
  { label: "身份", href: "#identities" },
  { label: "人格", href: "#personalities" },
  { label: "游戏", href: "#game" },
  { label: "动态", href: "#timeline" },
  { label: "成就", href: "#achievements" },
];

export default function Nav() {
  return (
    <nav className="nav" aria-label="主导航">
      <div className="nav-inner">
        <a href="#top" className="nav-logo">⬡ {profile.title}</a>
        <div className="nav-links">
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>{item.label}</a>
          ))}
        </div>
        <MusicPlayer />
      </div>
    </nav>
  );
}
