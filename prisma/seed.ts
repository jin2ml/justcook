import { PrismaClient, MealDishStatus, MealSessionStatus, MealType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.dishFeedback.deleteMany();
  await prisma.mealRequest.deleteMany();
  await prisma.mealDish.deleteMany();
  await prisma.recipe.deleteMany();
  await prisma.mealSession.deleteMany();
  await prisma.dish.deleteMany();

  const dishes = await Promise.all([
    prisma.dish.create({
      data: {
        name: "番茄炒蛋",
        slug: "fan-qie-chao-dan",
        summary: "家里最稳的一道下饭菜，酸甜柔和，适合全家。",
        defaultPortion: "3 人份",
        averageRating: 4.7,
        recipe: {
          create: {
            ingredients: "番茄 3 个\n鸡蛋 4 个\n小葱 1 根\n盐 3 克\n糖 4 克",
            prepSteps: "1. 番茄切块\n2. 鸡蛋打散加少许盐\n3. 葱切末备用",
            cookingSteps: "1. 先炒鸡蛋至半凝固盛出\n2. 番茄炒软出汁\n3. 回锅鸡蛋翻炒并调味",
            durationMinutes: 12,
            notes: "如果番茄偏酸，可以多加 1 克糖平衡口感。"
          }
        }
      }
    }),
    prisma.dish.create({
      data: {
        name: "红烧鸡翅",
        slug: "hong-shao-ji-chi",
        summary: "适合晚饭主菜，甜咸口，孩子也容易接受。",
        defaultPortion: "4 人份",
        averageRating: 4.9,
        recipe: {
          create: {
            ingredients: "鸡翅中 12 个\n姜 5 片\n生抽 20 ml\n老抽 8 ml\n冰糖 15 克",
            prepSteps: "1. 鸡翅两面划刀\n2. 姜切片\n3. 调好酱汁",
            cookingSteps: "1. 鸡翅煎至微黄\n2. 放姜片和酱汁翻匀\n3. 加水焖煮后收汁",
            durationMinutes: 28,
            notes: "收汁阶段注意不停翻动，避免冰糖焦苦。"
          }
        }
      }
    }),
    prisma.dish.create({
      data: {
        name: "蒜蓉西兰花",
        slug: "suan-rong-xi-lan-hua",
        summary: "清爽解腻，适合作为本顿饭的绿色配菜。",
        defaultPortion: "3 人份",
        recipe: {
          create: {
            ingredients: "西兰花 1 棵\n蒜末 20 克\n盐 2 克\n蚝油 8 ml",
            prepSteps: "1. 西兰花掰小朵洗净\n2. 蒜切末\n3. 烧一锅焯菜水",
            cookingSteps: "1. 西兰花先焯 45 秒\n2. 蒜末爆香\n3. 下西兰花快速调味出锅",
            durationMinutes: 10,
            notes: "焯水后尽快过凉，颜色会更亮。"
          }
        }
      }
    })
  ]);

  const activeSession = await prisma.mealSession.create({
    data: {
      date: new Date("2026-04-09T18:00:00+08:00"),
      mealType: MealType.DINNER,
      status: MealSessionStatus.OPEN
    }
  });

  const completedSession = await prisma.mealSession.create({
    data: {
      date: new Date("2026-04-08T18:00:00+08:00"),
      mealType: MealType.DINNER,
      status: MealSessionStatus.COMPLETED
    }
  });

  const tomatoDish = await prisma.mealDish.create({
    data: {
      mealSessionId: activeSession.id,
      dishId: dishes[0].id
    }
  });

  await prisma.mealRequest.createMany({
    data: [
      { mealDishId: tomatoDish.id, requesterName: "妈妈" },
      { mealDishId: tomatoDish.id, requesterName: "外婆" }
    ]
  });

  const completedMealDish = await prisma.mealDish.create({
    data: {
      mealSessionId: completedSession.id,
      dishId: dishes[1].id,
      status: MealDishStatus.DONE
    }
  });

  await prisma.mealRequest.create({
    data: {
      mealDishId: completedMealDish.id,
      requesterName: "爸爸"
    }
  });

  await prisma.dishFeedback.create({
    data: {
      mealDishId: completedMealDish.id,
      reviewerName: "爸爸",
      rating: 5,
      comment: "这次收汁很到位，下次还想吃。"
    }
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
