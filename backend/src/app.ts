import express, { type Express, type Request, type Response } from "express";

// Dinleme (listen) işlemini server.ts'e bırakıyoruz ki testlerde port açmadan import edilebilsin.
export const app: Express = express();

app.use(express.json());

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok" });
});

// Tüm route'lardan sonra eklenerek eşleşmeyen istekleri yakalar.
app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: "Not Found" });
});
