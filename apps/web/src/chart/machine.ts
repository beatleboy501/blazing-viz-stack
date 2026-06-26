import { assign, fromPromise, setup } from "xstate";
import { trpc } from "../trpc";

type Bin = {
    x0: number;
    x1: number;
    count: number;
};

type Stats = {
    min: number;
    max: number;
    mean: number;
    stddev: number;
};

type Context = {
    datasetId: string;
    bins: Bin[];
    stats?: Stats;
    error?: string;
    cached?: boolean;
};

export const chartMachine = setup({
    types: {
        context: {} as Context,
        events: {} as
            | { type: "LOAD" }
            | { type: "REFRESH" }
    },
    actors: {
        fetchChartData: fromPromise(async ({ input }: { input: Context }) => {
            return trpc.chartData.query({
                datasetId: input.datasetId,
                points: 1_000_000,
                binCount: 200,
                seed: Date.now() % 1_000_000
            });
        })
    }
}).createMachine({
    id: "chart",
    initial: "idle",
    context: {
        datasetId: "demo",
        bins: []
    },
    states: {
        idle: {
            on: {
                LOAD: "loading"
            }
        },
        loading: {
            invoke: {
                src: "fetchChartData",
                input: ({ context }) => context,
                onDone: {
                    target: "ready",
                    actions: assign({
                        bins: ({ event }) => event.output.bins,
                        stats: ({ event }) => event.output.stats,
                        cached: ({ event }) => event.output.cached,
                        error: () => undefined
                    })
                },
                onError: {
                    target: "error",
                    actions: assign({
                        error: ({ event }) => String(event.error)
                    })
                }
            }
        },
        ready: {
            on: {
                REFRESH: "loading"
            }
        },
        error: {
            on: {
                REFRESH: "loading"
            }
        }
    }
});