const { PrismaClient } = require("@prisma/client");

const globalForPrisma = globalThis;

const delay = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const retryableCodes = new Set([
  "P1001",
  "P1002",
  "P1017"
]);

const prisma =
  globalForPrisma.prisma ||
  new PrismaClient().$extends({
    query: {
      user: {
        async findUnique({ args, query }) {
          const waits = [500, 1500, 3000];

          for (let attempt = 0; ; attempt++) {
            try {
              return await query(args);
            } catch (error) {
              const temporaryConnectionError =
                retryableCodes.has(error.code) ||
                /Can't reach database server/i.test(
                  error.message || ""
                );

              if (
                !temporaryConnectionError ||
                attempt >= waits.length
              ) {
                throw error;
              }

              console.warn(
                `Database connection retry ${attempt + 1}/3`
              );

              await delay(waits[attempt]);
            }
          }
        }
      }
    }
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

module.exports = prisma;
