import express from "express";
import { prisma } from './prisma';

const app : express.Application = express();
const port : number = Number(process.env.PORT) || 3000;

app.use(express.json());

app.get('/tables', async (_, res) => {
  const tables = await prisma.table.findMany();
  res.json(tables);
});

app.listen(port, () => {
  console.log(`Serveri käynnistyi http://localhost:${port}`);
});