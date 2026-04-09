import { prisma } from "@/lib/prisma";
import { formatSessionLabel } from "@/lib/format";

export async function getFeedbackSession(sessionId: string) {
  const session = await prisma.mealSession.findUnique({
    where: { id: sessionId },
    include: {
      mealDishes: {
        where: {
          status: "DONE"
        },
        include: {
          dish: true,
          feedbacks: true
        }
      }
    }
  });

  if (!session) {
    return null;
  }

  return {
    id: session.id,
    label: formatSessionLabel(session.date, session.mealType),
    status: session.status,
    dishes: session.mealDishes.map((mealDish) => ({
      id: mealDish.id,
      name: mealDish.dish.name,
      summary: mealDish.dish.summary,
      reviewedBy: mealDish.feedbacks.map((feedback) => feedback.reviewerName)
    }))
  };
}
