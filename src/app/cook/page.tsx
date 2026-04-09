import Link from "next/link";

import {
  createDishAction,
  createMealSessionAction,
  logoutCookAction,
  updateDishAvailabilityAction,
  updateMealDishStatusAction,
  updateMealSessionStatusAction
} from "@/features/cook/actions";
import { getCookDashboardData } from "@/features/cook/data";
import { requireCookAuth } from "@/lib/auth";

export default async function CookDashboardPage() {
  await requireCookAuth();
  const data = await getCookDashboardData();
  const activeSessionCount = data.sessions.filter((session) => session.status !== "COMPLETED").length;
  const availableDishCount = data.dishes.filter((dish) => dish.isAvailable).length;
  const feedbackCount = data.sessions.reduce(
    (count, session) =>
      count + session.mealDishes.reduce((innerCount, mealDish) => innerCount + mealDish.feedbacks.length, 0),
    0
  );

  return (
    <main className="shell cook-shell backstage-page">
      <section className="hero-panel backstage-hero">
        <div className="hero-copy">
          <p className="eyebrow">做菜工作台</p>
          <h1>先把这顿饭的节奏理清楚，再开始动手。</h1>
          <p className="hero-text">
            这里保留统一的品牌感，但更偏操作面板。餐次状态、菜谱录入、执行进度和饭后反馈都集中在这一页处理。
          </p>
          <div className="hero-badges">
            <span className="soft-badge">看汇总</span>
            <span className="soft-badge">开餐次</span>
            <span className="soft-badge">管菜谱</span>
          </div>
        </div>
        <div className="hero-card backstage-summary">
          <div className="mini-stat-grid">
            <div className="mini-stat">
              <strong>{activeSessionCount}</strong>
              <span>个进行中餐次</span>
            </div>
            <div className="mini-stat">
              <strong>{availableDishCount}</strong>
              <span>道可点菜品</span>
            </div>
            <div className="mini-stat">
              <strong>{feedbackCount}</strong>
              <span>条累计反馈</span>
            </div>
          </div>
          <div className="hero-actions">
            <Link className="secondary-button" href="/">
              查看家人点菜页
            </Link>
            <form action={logoutCookAction}>
              <button className="ghost-button" type="submit">
                退出后台
              </button>
            </form>
          </div>
        </div>
      </section>

      <section className="panel-grid">
        <article className="section-card admin-panel">
          <div className="section-intro">
            <div>
              <p className="eyebrow">创建餐次</p>
              <h2>开放下一顿饭</h2>
            </div>
            <p className="muted-copy">日期和餐次类型确认后，前台就会出现新的可点清单。</p>
          </div>
          <form action={createMealSessionAction} className="stack-form">
            <label className="field">
              <span>日期</span>
              <input name="date" type="date" required />
            </label>
            <label className="field">
              <span>餐次</span>
              <select name="mealType" defaultValue="DINNER">
                <option value="LUNCH">午饭</option>
                <option value="DINNER">晚饭</option>
              </select>
            </label>
            <button className="primary-button" type="submit">
              创建餐次
            </button>
          </form>
        </article>

        <article className="section-card admin-panel">
          <div className="section-intro">
            <div>
              <p className="eyebrow">新增菜谱</p>
              <h2>把一道新菜加入家庭菜单</h2>
            </div>
            <p className="muted-copy">录入菜名、时间和步骤后，这道菜就能进入后续餐次的可选列表。</p>
          </div>
          <form action={createDishAction} className="stack-form">
            <label className="field">
              <span>菜名</span>
              <input name="name" placeholder="例如：干煸豆角" required />
            </label>
            <label className="field">
              <span>简介</span>
              <textarea name="summary" rows={2} required />
            </label>
            <div className="field-grid">
              <label className="field">
                <span>默认份量</span>
                <input name="defaultPortion" placeholder="例如：3 人份" required />
              </label>
              <label className="field">
                <span>预计耗时（分钟）</span>
                <input name="durationMinutes" type="number" min="1" defaultValue="20" required />
              </label>
            </div>
            <label className="field">
              <span>食材</span>
              <textarea name="ingredients" rows={4} required />
            </label>
            <label className="field">
              <span>备菜步骤</span>
              <textarea name="prepSteps" rows={4} required />
            </label>
            <label className="field">
              <span>烹饪步骤</span>
              <textarea name="cookingSteps" rows={4} required />
            </label>
            <label className="field">
              <span>备注</span>
              <textarea name="notes" rows={2} />
            </label>
            <button className="primary-button" type="submit">
              保存新菜品
            </button>
          </form>
        </article>
      </section>

      <section className="section-card">
        <div className="section-header">
          <div>
            <p className="eyebrow">餐次总览</p>
            <h2>最近几顿饭</h2>
            <p className="muted-copy">用状态切换和单菜进度把一顿饭拆开管理，避免在做饭时来回翻找。</p>
          </div>
        </div>

        <div className="timeline">
          {data.sessions.map((session) => (
            <article className="timeline-item backstage-item" key={session.id}>
              <div className="section-header">
                <div>
                  <h3>{session.label}</h3>
                  <p className="muted-copy">{session.statusLabel}</p>
                </div>
                <form action={updateMealSessionStatusAction} className="inline-form">
                  <input type="hidden" name="sessionId" value={session.id} />
                  <select name="status" defaultValue={session.status}>
                    <option value="OPEN">开放点菜</option>
                    <option value="CLOSED">已截止</option>
                    <option value="COOKING">制作中</option>
                    <option value="COMPLETED">已完成</option>
                  </select>
                  <button className="ghost-button" type="submit">
                    更新状态
                  </button>
                </form>
              </div>

              <div className="meal-dish-list">
                {session.mealDishes.length === 0 ? (
                  <p className="muted-copy">这顿饭还没有人点菜。</p>
                ) : (
                  session.mealDishes.map((mealDish) => (
                    <div className="meal-dish-card" key={mealDish.id}>
                      <div className="section-header">
                        <div>
                          <h4>{mealDish.dishName}</h4>
                          <p className="muted-copy">
                            点菜人: {mealDish.requesters.length > 0 ? mealDish.requesters.join("、") : "暂无"}
                          </p>
                        </div>
                        <form action={updateMealDishStatusAction} className="inline-form">
                          <input type="hidden" name="mealDishId" value={mealDish.id} />
                          <select name="status" defaultValue={mealDish.status}>
                            <option value="PENDING">待准备</option>
                            <option value="COOKING">制作中</option>
                            <option value="DONE">已完成</option>
                          </select>
                          <button className="ghost-button" type="submit">
                            保存
                          </button>
                        </form>
                      </div>
                      <p>{mealDish.summary}</p>
                      <div className="recipe-grid">
                        <div>
                          <span className="eyebrow">食材</span>
                          <pre>{mealDish.ingredients}</pre>
                        </div>
                        <div>
                          <span className="eyebrow">备菜步骤</span>
                          <pre>{mealDish.prepSteps}</pre>
                        </div>
                        <div>
                          <span className="eyebrow">烹饪步骤</span>
                          <pre>{mealDish.cookingSteps}</pre>
                        </div>
                      </div>
                      <p className="muted-copy">预计耗时 {mealDish.durationMinutes} 分钟</p>
                      {mealDish.feedbacks.length > 0 ? (
                        <div className="feedback-mini-list">
                          {mealDish.feedbacks.map((feedback, index) => (
                            <blockquote key={`${mealDish.id}-${index}`}>
                              <strong>
                                {feedback.reviewerName} · {feedback.rating} 分
                              </strong>
                              <p>{feedback.comment}</p>
                            </blockquote>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-card">
        <div className="section-header">
          <div>
            <p className="eyebrow">菜品库</p>
            <h2>目前可维护的家庭菜单</h2>
            <p className="muted-copy">这里负责长期维护可点菜品，隐藏或重新开放都在这一栏处理。</p>
          </div>
        </div>

        <div className="dish-library">
          {data.dishes.map((dish) => (
            <article className="library-card" key={dish.id}>
              <div className="section-header">
                <div>
                  <h3>{dish.name}</h3>
                  <p className="muted-copy">{dish.defaultPortion}</p>
                </div>
                <span className={`pill ${dish.isAvailable ? "accent" : ""}`}>
                  {dish.isAvailable ? "可点" : "已隐藏"}
                </span>
              </div>
              <p>{dish.summary}</p>
              <p className="muted-copy">平均评分: {dish.averageRating ? dish.averageRating.toFixed(1) : "暂无"}</p>
              <div className="inline-form">
                <Link className="text-link" href={`/cook/dishes/${dish.id}`}>
                  编辑菜谱
                </Link>
                <form action={updateDishAvailabilityAction}>
                  <input type="hidden" name="dishId" value={dish.id} />
                  <input type="hidden" name="isAvailable" value={String(!dish.isAvailable)} />
                  <button className="ghost-button" type="submit">
                    {dish.isAvailable ? "暂时隐藏" : "重新开放"}
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
