import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  // CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const TrendGraph: React.FC<{ clickedFeature: any | null; level?: "village" | "district"; yieldBasis?: "district" | "crop" }> = ({
  clickedFeature,
  // yieldBasis,
}) => {
  if (!clickedFeature) {
    return (
      <div className="h-40 flex items-center justify-center text-gray-500">
        Select a polygon to see trends
      </div>
    );
  }

  const prefix = "yield_";

  const data = Object.keys(clickedFeature)
    .filter((key) => key.startsWith(prefix))
    .map((key) => {
      const rawYield = Number(clickedFeature[key]);
      return {
        year: key.replace(prefix, ""),
        yield: rawYield !== null && !isNaN(rawYield) ? Number((rawYield).toFixed(5)) : null,
      };
    })
    .sort((a, b) => Number(a.year) - Number(b.year));

  const unit = "ton/ha";

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart
        data={data}
        margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
      >
        {/* <CartesianGrid strokeDasharray="3 3" /> */}
        <XAxis dataKey="year" />
        <YAxis
          label={{
            value: `Avg. Yield (${unit})`,
            angle: -90,
            position: "insideLeft",
            dx: -40,
            dy: 0,
            style: { textAnchor: "middle" },
          }}
        />
        <Tooltip
          formatter={(value) => [
            Number(value).toFixed(5),
            `Avg Yield (${unit})`,
          ]}
          labelFormatter={(label) => `Year: ${label}`}
        />
        <Line
          type="monotone"
          dataKey="yield"
          stroke="#C47B55"
          strokeWidth={2}
          dot={false}
        // activeDot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default TrendGraph;
