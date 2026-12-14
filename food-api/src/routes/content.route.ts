import { Router } from "express";
import { deleteContent, getContent, putContent } from "../controllers/content";
import { authenticationMiddleware } from "../middlewares/authentication-middleware";
import { authorizationMiddleware } from "../middlewares/authorization-middleware";

const contentRouter = Router();
const adminOnly = [authenticationMiddleware, authorizationMiddleware];

contentRouter
  .get("/", getContent)
  .put("/:section", ...adminOnly, putContent)
  .delete("/:section", ...adminOnly, deleteContent);

export default contentRouter;
