import Link from "next/link";
import { notFound } from "next/navigation";

import { updateDishAction } from "@/features/cook/actions";
import { getCookDishDetail } from "@/features/cook/data";
import { requireCookAuth } from "@/lib/auth";

export default async function CookDishPage({
  params
}: {
  params: Promise<{ dishId: string }>;
}) {
  await requireCookAuth();
  const { dishId } = await params;
  const dish = await getCookDishDetail(dishId);

  if (!dish) {
    notFound();
  }

  return (
    <main className="shell shell-narrow backstage-page">
      <section className="hero-panel backstage-hero compact-hero">
        <div className="hero-copy">
          <p className="eyebrow">编辑菜谱</p>
          <h1>{dish.name}</h1>
          <p className="hero-text">把这道菜的说明、份量和做法整理得更清楚一点，后面做起来会更稳，也更容易复用。</p>
        </div>
        <div className="hero-card note-card">
          <p className="eyebrow">编辑提醒</p>
          <strong>把信息按模块写清楚，做饭时就不用临场回忆。</strong>
          <p>基础信息写给点菜的人看，步骤写给做饭的人看，备注则留给以后继续优化。</p>
          <Link className="text-link" href="/cook">
            回到后台
          </Link>
        </div>
      </section>

      <section className="section-card">
        <form action={updateDishAction} className="stack-form editor-form">
          <input type="hidden" name="dishId" value={dish.id} />
          <section className="form-section">
            <div className="section-intro">
              <div>
                <p className="eyebrow">基础信息</p>
                <h2>先把这道菜介绍清楚</h2>
              </div>
              <p className="muted-copy">这些信息会决定前台怎么展示这道菜，也影响大家点菜时的判断。</p>
            </div>
            <div className="stack-form">
              <label className="field">
                <span>菜名</span>
                <input name="name" defaultValue={dish.name} required />
              </label>
              <label className="field">
                <span>简介</span>
                <textarea name="summary" rows={3} defaultValue={dish.summary} required />
              </label>
              <div className="field-grid">
                <label className="field">
                  <span>默认份量</span>
                  <input name="defaultPortion" defaultValue={dish.defaultPortion} required />
                </label>
                <label className="field">
                  <span>预计耗时（分钟）</span>
                  <input
                    name="durationMinutes"
                    type="number"
                    min="1"
                    defaultValue={dish.recipe.durationMinutes}
                    required
                  />
                </label>
              </div>
            </div>
          </section>

          <section className="form-section">
            <div className="section-intro">
              <div>
                <p className="eyebrow">做法记录</p>
                <h2>把准备和烹饪步骤拆开写</h2>
              </div>
              <p className="muted-copy">做饭时最怕步骤混在一起，分开记录会更容易照着完成。</p>
            </div>
            <div className="stack-form">
              <label className="field">
                <span>食材</span>
                <textarea name="ingredients" rows={5} defaultValue={dish.recipe.ingredients} required />
              </label>
              <label className="field">
                <span>备菜步骤</span>
                <textarea name="prepSteps" rows={5} defaultValue={dish.recipe.prepSteps} required />
              </label>
              <label className="field">
                <span>烹饪步骤</span>
                <textarea name="cookingSteps" rows={5} defaultValue={dish.recipe.cookingSteps} required />
              </label>
            </div>
          </section>

          <section className="form-section">
            <div className="section-intro">
              <div>
                <p className="eyebrow">补充说明</p>
                <h2>给以后留一点提醒</h2>
              </div>
              <p className="muted-copy">这里适合记录经验，比如替代食材、口味建议或下次想再调的地方。</p>
            </div>
            <label className="field">
              <span>备注</span>
              <textarea name="notes" rows={3} defaultValue={dish.recipe.notes ?? ""} />
            </label>
          </section>

          <button className="primary-button" type="submit">
            保存菜谱修改
          </button>
        </form>
      </section>
    </main>
  );
}
