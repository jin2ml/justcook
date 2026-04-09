import Link from "next/link";

import { loginCookAction } from "@/features/cook/actions";

export default async function CookLoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const query = await searchParams;

  return (
    <main className="shell shell-narrow backstage-page login-page">
      {query.error === "1" ? <div className="notice error">后台口令不对，请重新输入。</div> : null}
      <section className="login-layout">
        <article className="section-card login-card login-intro">
          <p className="eyebrow">做菜后台</p>
          <h1>进入今日开火面板</h1>
          <p className="hero-text">这里只给做饭的人使用。进入后可以看点菜汇总、更新每道菜的状态、维护菜谱并整理饭后反馈。</p>
          <div className="hero-badges">
            <span className="soft-badge">看点菜汇总</span>
            <span className="soft-badge">更新进度</span>
            <span className="soft-badge">维护菜谱</span>
          </div>
          <Link className="text-link" href="/">
            返回家人点菜页
          </Link>
        </article>

        <article className="section-card login-card login-form-card">
          <div className="section-intro">
            <div>
              <p className="eyebrow">身份确认</p>
              <h2>输入后台口令</h2>
            </div>
            <p className="muted-copy">口令正确后，直接进入今天的做菜工作台。</p>
          </div>

          <form action={loginCookAction} className="stack-form">
            <label className="field">
              <span>后台口令</span>
              <input name="passcode" type="password" placeholder="输入 COOK_PASSCODE" required />
            </label>
            <button className="primary-button" type="submit">
              进入后台
            </button>
          </form>
        </article>
      </section>
    </main>
  );
}
