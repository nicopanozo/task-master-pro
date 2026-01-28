import { PrismaClient } from '@prisma/client';
import { createApp } from './app';

const prisma = new PrismaClient();
const app = createApp(prisma);
const port = process.env.PORT ?? 3000;

app.listen(port, () => {
  console.log(`TaskMaster Pro API listening on http://localhost:${port}`);
});

export { createApp, prisma };
