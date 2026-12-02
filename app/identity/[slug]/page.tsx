import Link from "next/link";
import { identities } from "@/data/events";
import IdentityDetail from "@/components/IdentityDetail";

// 静态导出：为 7 张身份卡各生成一个独立页面
export const dynamicParams = false;

export function generateStaticParams() {
  return identities.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const id = identities.find((i) => i.slug === slug);
  return {
    title: id ? `${id.name} · 身份档案 · 至不渝的个人编年史` : "身份档案",
    description: id ? id.tagline : "个人编年史身份档案",
  };
}

export default async function IdentityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const idx = identities.findIndex((i) => i.slug === slug);
  const id = identities[idx];

  if (!id) {
    return (
      <main className="idp-page">
        <div className="trophy-grid-bg" />
        <div className="container idp-inner">
          <Link href="/" className="trophy-back">← 返回编年史</Link>
          <div className="idp-notfound">
            <div className="idp-badge">// IDENTITY FILE · 身份档案</div>
            <h1>身份档案未找到</h1>
            <p>该身份编号不存在，或档案尚未建立。</p>
            <Link href="/" className="idp-switch-back">返回首页 →</Link>
          </div>
        </div>
      </main>
    );
  }

  // 交互部分（关键词 / 作品 / 有关条目 / 时间节点的点击弹窗）交给客户端组件
  return <IdentityDetail id={id} idx={idx} />;
}
