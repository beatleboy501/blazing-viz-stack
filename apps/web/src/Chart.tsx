import { useEffect, useMemo } from "preact/hooks";
import { useMachine } from "@xstate/react";
import * as d3 from "d3";
import { chartMachine } from "./chart/machine.js";

export function Chart() {
    const [state, send] = useMachine(chartMachine);

    useEffect(() => {
        send({ type: "LOAD" });
    }, [send]);

    const width = 900;
    const height = 360;
    const margin = { top: 20, right: 20, bottom: 40, left: 50 };

    const bins = state.context.bins;

    const x = useMemo(() => {
        return d3
            .scaleLinear()
            .domain([
                d3.min(bins, d => d.x0) ?? 0,
                d3.max(bins, d => d.x1) ?? 1
            ])
            .range([margin.left, width - margin.right]);
    }, [bins]);

    const y = useMemo(() => {
        return d3
            .scaleLinear()
            .domain([0, d3.max(bins, d => d.count) ?? 1])
            .nice()
            .range([height - margin.bottom, margin.top]);
    }, [bins]);

    if (state.matches("loading")) {
        return <p>Loading chart data...</p>;
    }

    if (state.matches("error")) {
        return (
            <section>
                <p>Error: {state.context.error}</p>
                <button onClick={() => send({ type: "REFRESH" })}>Retry</button>
            </section>
        );
    }

    const bars = useMemo(() => {
        return bins.map(bin => {
            const barX = x(bin.x0);
            const barWidth = Math.max(1, x(bin.x1) - x(bin.x0) - 1);
            const barY = y(bin.count);
            const barHeight = height - margin.bottom - barY;

            return (
                <rect
                    key={`${bin.x0}-${bin.x1}`}
                    x={barX}
                    y={barY}
                    width={barWidth}
                    height={barHeight}
                />
            );
        })
    }, [bins]);

    return (
        <section>
            <button onClick={() => send({ type: "REFRESH" })}>Refresh</button>
            <p>{state.context.cached ? "Served from Valkey cache" : "Computed fresh"}</p>

            <svg width={width} height={height}>
                {bars}
            </svg>
            {state.context.stats && (
                <p>
                    mean: {state.context.stats.mean.toFixed(2)} ·
                    stddev: {state.context.stats.stddev.toFixed(2)} ·
                    min: {state.context.stats.min.toFixed(2)} ·
                    max: {state.context.stats.max.toFixed(2)}
                </p>
            )}
        </section>
    );
}