import {
  profile, identities, achievementGroups, changelog, versionFor, friendSites,
} from "@/data/events";
import { blogPosts } from "@/data/blog";

export default function About() {
  const achievementTotal = achievementGroups.reduce((n, g) => n + g.achievements.length, 0);
  return (
    <section className="section container about-section" id="about">
      <div className="section-head">
        <span className="section-index">09 /</span>
        <h2 className="section-title">关于<span>本站</span></h2>
        <span className="section-sub">ABOUT THIS SITE · 公开阅读，无需登录</span>
      </div>
      <div className="section-line" />
      <div className="about-grid">
        <div className="about-panel about-main">
          <span className="about-kicker">// WHAT IS THIS</span>
          <h3>一座摊开在网上的编年史</h3>
          <p>{profile.description}</p>
          <p className="about-motto">{profile.motto} — {profile.name}</p>
        </div>
        <div className="about-panel about-meta">
          <span className="about-kicker">// ARCHIVE STATUS</span>
          <ul>
            <li><span>身份档案</span><b>{identities.length} 张</b></li>
            <li><span>成就徽章</span><b>{achievementTotal} 枚</b></li>
            <li><span>随笔日记</span><b>{blogPosts.length} 篇</b></li>
            <li><span>改动记录</span><b>{changelog.length} 次</b></li>
            <li><span>当前版本</span><b>{versionFor(changelog.length)}</b></li>
            <li><span>内容状态</span><b>持续补全中</b></li>
          </ul>
        </div>
      </div>

      {/* 友情站点：整张卡片可点击，在新标签页打开友站 */}
      <div className="about-friend">
        <div className="about-friend-head">
          <span className="about-kicker">// FRIEND SITE · 友情站点</span>
          <span className="about-friend-status"><i /> LINK ONLINE</span>
        </div>
        <div className="about-friend-grid">
          {friendSites.map((s) => (
            <a
              key={s.url}
              className="friend-card"
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`打开友情站点 ${s.name}（${s.display}）`}
            >
              <span className="friend-corner friend-corner-tl" />
              <span className="friend-corner friend-corner-tr" />
              <span className="friend-corner friend-corner-bl" />
              <span className="friend-corner friend-corner-br" />
              <div className="friend-card-top">
                <span className="friend-icon">⛓</span>
                <span className="friend-tag">{s.tag}</span>
                <span className="friend-arrow">↗</span>
              </div>
              <h3 className="friend-name">{s.name}</h3>
              <div className="friend-url"><span>https://</span>{s.display}</div>
              <div className="friend-divider" />
              <div className="friend-intro">
                {s.intro.map((p, i) => <p key={i}>{p}</p>)}
              </div>
              <div className="friend-cta">点击卡片前往拜访 <span>→</span></div>
            </a>
          ))}
        </div>
      </div>

      <p className="about-note">※ 未提供的信息一律标注「暂未接入」，不填充虚构内容。</p>
    </section>
  );
}
