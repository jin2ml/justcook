import { prisma } from "@/lib/prisma";
import { formatSessionLabel } from "@/lib/format";

import type { HomePageViewModel } from "@/features/home/home-page-view";

export async function getHomePageViewModel(): Promise<HomePageViewModel> {
  const activeSession = await prisma.mealSession.findFirst({
    where: {
      status: {
        in: ["OPEN", "CLOSED", "COOKING"]
      }
    },
    include: {
      mealDishes: {
        include: {
          dish: true,
          requests: true,
          feedbacks: true
        },
        orderBy: {
          createdAt: "asc"
        }
      }
    },
    orderBy: {
      date: "asc"
    }
  });

  const availableDishes = await prisma.dish.findMany({
    where: {
      isAvailable: true
    },
    orderBy: {
      createdAt: "asc"
    }
  });

  const completedSessions = await prisma.mealSession.findMany({
    where: {
      status: "COMPLETED"
    },
    include: {
      mealDishes: {
        include: {
          dish: true,
          feedbacks: true
        }
      }
    },
    orderBy: {
      date: "desc"
    },
    take: 3
  });

  return {
    activeSession: activeSession
      ? {
          id: activeSession.id,
          label: formatSessionLabel(activeSession.date, activeSession.mealType),
          dateText: activeSession.date.toISOString(),
          mealType: activeSession.mealType,
          status: activeSession.status,
          dishes: availableDishes.map((dish) => {
            const existingMealDish = activeSession.mealDishes.find((item) => item.dishId === dish.id);

            return {
              id: dish.id,
              name: dish.name,
              summary: dish.summary,
              portion: dish.defaultPortion,
              status: existingMealDish?.status ?? "PENDING",
              requesters: existingMealDish?.requests.map((request) => request.requesterName) ?? [],
              alreadyReviewedBy: existingMealDish?.feedbacks.map((feedback) => feedback.reviewerName) ?? []
            };
          })
        }
      : null,
    completedSessions: completedSessions.map((session) => ({
      id: session.id,
      label: formatSessionLabel(session.date, session.mealType),
      dishes: session.mealDishes
        .filter((mealDish) => mealDish.status === "DONE")
        .map((mealDish) => ({
          id: mealDish.id,
          name: mealDish.dish.name,
          reviewedBy: mealDish.feedbacks.map((feedback) => feedback.reviewerName)
        }))
    }))
  };
}
