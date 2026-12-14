import { Router } from "express";
import { createReview, deleteReview, getAllReviews, getReviews, updateReview } from "../controllers/review";
import { authenticationMiddleware } from "../middlewares/authentication-middleware";
import { authorizationMiddleware } from "../middlewares/authorization-middleware";
import { rateLimit } from "../middlewares/rate-limit";

const reviewRouter = Router();
const adminOnly = [authenticationMiddleware, authorizationMiddleware];
const reviewLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 5 });

reviewRouter
  .get("/", getReviews)
  .post("/", reviewLimiter, createReview)
  .get("/all", ...adminOnly, getAllReviews)
  .patch("/:id", ...adminOnly, updateReview)
  .delete("/:id", ...adminOnly, deleteReview);

export default reviewRouter;
