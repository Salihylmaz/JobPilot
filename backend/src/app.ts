import express, { type Express, type Request, type Response } from "express";
import { authRouter } from "./modules/auth/auth.routes.js";
import { applicationsRouter } from "./modules/applications/applications.routes.js";

export const app: Express = express();

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

app.use("/auth", authRouter);

app.use("/applications", applicationsRouter);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not Found" });
});
