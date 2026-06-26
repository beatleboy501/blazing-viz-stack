import { initTRPC } from "@trpc/server";
import { z } from "zod";
import { Redis } from "ioredis";
import { runMonteCarloHistogram } from "../../../packages/wasm/src/wasm.js";

const t = initTRPC.create();

const valkey = new Redis(process.env.VALKEY_URL ?? "redis://localhost:6379");

const inFlight = new Map<string, Promise<unknown>>();

async function coalesce<T>(key: string, work: () => Promise<T>): Promise<T> {
    if (inFlight.has(key)) {
        return inFlight.get(key) as Promise<T>;
    }

    const promise = work().finally(() => inFlight.delete(key));
    inFlight.set(key, promise);
    return promise;
}

export const appRouter = t.router({
    chartData: t.procedure
        .input(
            z.object({
                datasetId: z.string(),
                points: z.number().int().min(1_000).max(5_000_000),
                binCount: z.number().int().min(10).max(2000),
                seed: z.number().int()
            })
        )
        .query(async ({ input }) => {
            const cacheKey = `chart:v2:${input.datasetId}:${input.points}:${input.binCount}:${input.seed}`;

            return coalesce(cacheKey, async () => {
                const cached = await valkey.get(cacheKey);

                if (cached) {
                    return {
                        ...JSON.parse(cached),
                        cached: true
                    };
                }

                const result = runMonteCarloHistogram({
                    points: input.points,
                    binCount: input.binCount,
                    seed: input.seed
                });

                const response = {
                    datasetId: input.datasetId,
                    bins: result.bins,
                    stats: result.stats,
                    cached: false
                };

                await valkey.set(cacheKey, JSON.stringify(response), "EX", 60);

                return response;
            });
        })
});

export type AppRouter = typeof appRouter;