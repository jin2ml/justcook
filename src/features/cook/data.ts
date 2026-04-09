import { prisma } from "@/lib/prisma";
import { formatMealDishStatus, formatMealStatus, formatSessionLabel } from "@/lib/format";

export async function getCookDashboardData() {
  const sessions = await prisma.mealSession.findMany({
    include: {
      mealDishes: {
        include: {
          dish: {
            include: {
              recipe: true
            }
          },
          requests: true,
          feedbacks: true
        },
        orderBy: {
          createdAt: "asc"
        }
      }
    },
    orderBy: [{ status: "asc" }, { date: "desc" }],
    take: 6
  });

  const dishes = await prisma.dish.findMany({
    include: {
      recipe: true
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  return {
    sessions: sessions.map((session) => ({
      id: session.id,
      label: formatSessionLabel(session.date, session.mealType),
      status: session.status,
      statusLabel: formatMealStatus(session.status),
      mealDishes: session.mealDishes.map((mealDish) => ({
        id: mealDish.id,
        status: mealDish.status,
        statusLabel: formatMealDishStatus(mealDish.status),
        dishName: mealDish.dish.name,
        summary: mealDish.dish.summary,
        requesters: mealDish.requests.map((request) => request.requesterName),
        ingredients: mealDish.dish.recipe?.ingredients ?? "",
        prepSteps: mealDish.dish.recipe?.prepSteps ?? "",
        cookingSteps: mealDish.dish.recipe?.cookingSteps ?? "",
        durationMinutes: mealDish.dish.recipe?.durationMinutes ?? 0,
        feedbacks: mealDish.feedbacks.map((feedback) => ({
          reviewerName: feedback.reviewerName,
          rating: feedback.rating,
          comment: feedback.comment
        }))
      }))
    })),
    dishes: dishes.map((dish) => ({
      id: dish.id,
      slug: dish.slug,
      name: dish.name,
      summary: dish.summary,
      defaultPortion: dish.defaultPortion,
      isAvailable: dish.isAvailable,
      averageRating: dish.averageRating,
      recipe: dish.recipe
    }))
  };
}

export async function getCookDishDetail(dishId: string) {
  const dish = await prisma.dish.findUnique({
    where: { id: dishId },
    include: {
      recipe: true
    }
  });

  if (!dish || !dish.recipe) {
    return null;
  }

  return {
    id: dish.id,
    name: dish.name,
    summary: dish.summary,
    defaultPortion: dish.defaultPortion,
    isAvailable: dish.isAvailable,
    recipe: dish.recipe
  };
}
