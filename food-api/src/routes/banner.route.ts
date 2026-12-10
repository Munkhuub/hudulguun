import { Router } from "express";
import {
  createBanner,
  deleteBanner,
  getActiveBanners,
  getAllBanners,
  updateBanner,
} from "../controllers/banner";
import { authenticationMiddleware } from "../middlewares/authentication-middleware";
import { authorizationMiddleware } from "../middlewares/authorization-middleware";

const bannerRouter = Router();
const adminOnly = [authenticationMiddleware, authorizationMiddleware];

bannerRouter
  .get("/", getActiveBanners)
  .get("/all", ...adminOnly, getAllBanners)
  .post("/", ...adminOnly, createBanner)
  .patch("/:id", ...adminOnly, updateBanner)
  .delete("/:id", ...adminOnly, deleteBanner);

export default bannerRouter;
