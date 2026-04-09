import React from "react";
import Link from "next/link";

import type { MealDishStatus, MealSessionStatus, MealType } from "@prisma/client";

type SessionDish = {
  id: string;
  name: string;
  summary: string;
  portion: string;
  requesters: string[];
  status: MealDishStatus;
  alreadyReviewedBy: string[];
};

type ActiveSessionModel = {
  id: string;
  label: string;
  dateText: string;
  mealType: MealType;
  status: MealSessionStatus;
  dishes: SessionDish[];
};

type CompletedSessionModel = {
  id: string;
  label: string;
  dishes: Array<{
    id: string;
    name: string;
    reviewedBy: string[];
  }>;
};

export type HomePageViewModel = {
  activeSession: ActiveSessionModel | null;
  completedSessions: CompletedSessionModel[];
};

type HomePageViewProps = {
  model: HomePageViewModel;
  orderAction?: string | ((formData: FormData) => void | Promise<void>);
  notice?: {
    tone: "success" | "error";
    message: string;
  } | null;
};

const mealTypeCopy: Record<MealType, string> = {
  LUNCH: "午饭",
  DINNER: "晚饭"
};

const sessionStatusCopy: Record<MealSessionStatus, string> = {
  OPEN: "开放点菜",
  CLOSED: "已截止，等待开做",
  COOKING: "正在准备和制作",
  COMPLETED: "已完成，可以评价"
};

export function HomePageView({ model, orderAction = "#", notice = null }: HomePageViewProps) {
  const totalRequests =
    model.activeSession?.dishes.reduce((count, dish) => count + dish.requesters.length, 0) ?? 0;

  return (
    <main className="shell home-page">
      {notice ? <div className={`notice ${notice.tone}`}>{notice.message}</div> : null}
      <section className="hero-panel home-hero">
        <div className="hero-copy">
          <p className="eyebrow">今日家庭菜单</p>
          <h1>家里人点菜，我来开火。</h1>
          <p className="hero-text">
            把每顿饭做成轻松一点的小流程：先选想吃的菜，再把口味说清楚，最后吃完回来打分。今天想吃什么，直接在这里挑。
          </p>
          <div className="hero-badges">
            <span className="soft-badge">先点菜</span>
            <span className="soft-badge">再开做</span>
            <span className="soft-badge">吃完评价</span>
          </div>
        </div>
        <div className="hero-card story-card">
          <p className="eyebrow">小厨房流程</p>
          <strong>一顿饭，不用复杂，大家一起决定就好。</strong>
          <ol className="story-list">
            <li>
              <span>01</span>
              <div>
                <strong>先挑想吃的菜</strong>
                <p>像挑贴纸一样把今天想吃的勾出来。</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <strong>写一点口味提醒</strong>
                <p>少辣、清淡、孩子也要吃，都可以备注。</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <strong>饭后回来打分</strong>
                <p>哪道菜最受欢迎，下次就更容易做准。</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      {model.activeSession ? (
        <section className="section-card order-board">
          <div className="section-header">
            <div>
              <p className="eyebrow">当前开放餐次</p>
              <h2>{model.activeSession.label}</h2>
              <p className="muted-copy">先把人名和口味写好，再从下面挑今天这顿想吃的菜。</p>
            </div>
            <div className="pill-stack">
              <span className="pill">{mealTypeCopy[model.activeSession.mealType]}</span>
              <span className="pill accent">{sessionStatusCopy[model.activeSession.status]}</span>
            </div>
          </div>

          <div className="board-grid">
            <form action={orderAction} className="order-form board-form">
              <input type="hidden" name="sessionId" value={model.activeSession.id} />

              <div className="field-grid">
                <label className="field">
                  <span>你是谁</span>
                  <input name="requesterName" placeholder="例如：妈妈 / 爸爸 / 外婆" required />
                </label>
                <label className="field">
                  <span>本次备注</span>
                  <input name="note" placeholder="例如：少辣、孩子也要吃" />
                </label>
              </div>

              <div className="section-intro">
                <div>
                  <p className="eyebrow">本轮可选菜</p>
                  <h3>挑一挑今天想吃的</h3>
                </div>
                <p className="muted-copy">可以多选。勾选后再提交，这顿饭的清单就会汇总起来。</p>
              </div>

              <div className="dish-grid">
                {model.activeSession.dishes.map((dish) => (
                  <label className="dish-card sticker-card" key={dish.id}>
                    <input className="dish-card-input" type="checkbox" name="dishIds" value={dish.id} />
                    <span className="dish-card-marker" aria-hidden="true" />
                    <div className="dish-card-header">
                      <div>
                        <h3>{dish.name}</h3>
                        <p>{dish.summary}</p>
                      </div>
                      <span className="pill portion-pill">{dish.portion}</span>
                    </div>
                    {dish.requesters.length > 0 ? (
                      <p className="dish-meta">当前已点: {dish.requesters.join("、")}</p>
                    ) : (
                      <p className="dish-meta">还没人点，今天可以先给这道菜投一票。</p>
                    )}
                    <p className="dish-submeta">
                      {dish.alreadyReviewedBy.length > 0
                        ? `上次评价过这道菜的人有：${dish.alreadyReviewedBy.join("、")}`
                        : "做完后还可以回来评价这道菜。"}
                    </p>
                  </label>
                ))}
              </div>

              <button className="primary-button" type="submit">
                提交这一顿想吃的菜
              </button>
            </form>

            <aside className="mini-board">
              <p className="eyebrow">餐次小抄</p>
              <h3>{model.activeSession.label}</h3>
              <div className="mini-board-pills">
                <span className="pill">{mealTypeCopy[model.activeSession.mealType]}</span>
                <span className="pill accent">{sessionStatusCopy[model.activeSession.status]}</span>
              </div>
              <div className="mini-stat-grid">
                <div className="mini-stat">
                  <strong>{model.activeSession.dishes.length}</strong>
                  <span>道可选菜</span>
                </div>
                <div className="mini-stat">
                  <strong>{totalRequests}</strong>
                  <span>次当前点菜</span>
                </div>
              </div>
              <p className="muted-copy">
                备注里可以写清淡一点、孩子也要吃、少放葱蒜这类提醒，做的时候会更容易照顾到。
              </p>
            </aside>
          </div>
        </section>
      ) : (
        <section className="section-card empty-state spotlight-empty">
          <p className="eyebrow">当前状态</p>
          <h2>当前暂无可点餐次</h2>
          <p>我会在下一顿饭开放点菜时，把可选菜品放到这里。</p>
        </section>
      )}

      <section className="section-card feedback-section">
        <div className="section-header">
          <div>
            <p className="eyebrow">饭后反馈</p>
            <h2>最近已完成的餐次</h2>
            <p className="muted-copy">吃完以后回来打个分，下一次这道菜就更容易做得刚刚好。</p>
          </div>
          <Link className="text-link" href="/cook">
            进入做菜面板
          </Link>
        </div>

        {model.completedSessions.length === 0 ? (
          <p className="muted-copy">最近还没有完成的餐次，做完饭后评价入口会出现在这里。</p>
        ) : (
          <div className="feedback-list">
            {model.completedSessions.map((session) => (
              <article className="feedback-card review-card" key={session.id}>
                <div>
                  <p className="eyebrow">可评价餐次</p>
                  <h3>{session.label}</h3>
                </div>
                <ul>
                  {session.dishes.map((dish) => (
                    <li key={dish.id}>
                      <span>{dish.name}</span>
                      <span className="muted-copy">
                        {dish.reviewedBy.length > 0
                          ? `已评价: ${dish.reviewedBy.join("、")}`
                          : "还没有人评价"}
                      </span>
                    </li>
                  ))}
                </ul>
                <Link className="secondary-button" href={`/feedback/${session.id}`}>
                  去评价这顿饭
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
