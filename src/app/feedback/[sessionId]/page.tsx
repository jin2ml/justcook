import Link from "next/link";
import { notFound } from "next/navigation";

import { submitDishFeedbackAction } from "@/features/cook/actions";
import { getFeedbackSession } from "@/features/feedback/data";

export default async function FeedbackPage({
  params,
  searchParams
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<{ success?: string }>;
}) {
  const { sessionId } = await params;
  const query = await searchParams;
  const session = await getFeedbackSession(sessionId);

  if (!session) {
    notFound();
  }

  return (
    <main className="shell shell-narrow feedback-page">
      {query.success === "1" ? <div className="notice success">评价已保存，我会把这次反馈记到这道菜里。</div> : null}
      <section className="hero-panel feedback-hero">
        <div className="hero-copy">
          <p className="eyebrow">饭后反馈</p>
          <h1>{session.label}</h1>
          <p className="hero-text">每道已完成的菜都可以评价一次。描述越具体，后面越容易把味道、火候和份量调准。</p>
          <div className="hero-badges">
            <span className="soft-badge">每道菜一次评价</span>
            <span className="soft-badge">评分越具体越有用</span>
          </div>
        </div>
        <div className="hero-card note-card">
          <p className="eyebrow">评价建议</p>
          <strong>写出真实感觉，比只打分更有帮助。</strong>
          <p>比如“味道刚好、下次可以少一点甜”会比简单说“还行”更容易转成下次的做法调整。</p>
          <Link className="text-link" href="/">
            回到点菜页
          </Link>
        </div>
      </section>

      <section className="feedback-list single-column">
        {session.dishes.map((dish) => (
          <article className="section-card feedback-entry" key={dish.id}>
            <div className="section-header">
              <div>
                <p className="eyebrow">已完成菜品</p>
                <h2>{dish.name}</h2>
              </div>
              <span className="pill">{dish.reviewedBy.length > 0 ? `已评价 ${dish.reviewedBy.length} 次` : "等待评价"}</span>
            </div>

            <p className="muted-copy">{dish.summary}</p>

            <form action={submitDishFeedbackAction} className="stack-form">
              <input type="hidden" name="mealDishId" value={dish.id} />
              <div className="field-grid">
                <label className="field">
                  <span>评价人</span>
                  <input name="reviewerName" placeholder="例如：妈妈" required />
                </label>
                <label className="field">
                  <span>评分</span>
                  <select name="rating" defaultValue="5">
                    <option value="5">5 分，很满意</option>
                    <option value="4">4 分，还想再吃</option>
                    <option value="3">3 分，中规中矩</option>
                    <option value="2">2 分，需要调整</option>
                    <option value="1">1 分，这次不太行</option>
                  </select>
                </label>
              </div>
              <label className="field">
                <span>评论</span>
                <textarea name="comment" rows={4} placeholder="例如：味道很好，下次少一点甜味" required />
              </label>
              <button className="primary-button" type="submit">
                提交这道菜的评价
              </button>
            </form>
          </article>
        ))}
      </section>
    </main>
  );
}
