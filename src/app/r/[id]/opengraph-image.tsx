import { ImageResponse } from "next/og";
import { percent, usd } from "@/lib/format";
import { loadReport } from "@/server/reports";

export const alt = "Overtoken report: what this LLM bill could be";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const INK = "#14211a";
const SAVE = "#0b6b3c";
const BAR = "#e8f3ea";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const saved = await loadReport(id);
  if (!saved) return new Response("Not found", { status: 404 });

  const { verdict, annualSaving, monthlySaving, currentMonthly, optimisedMonthly } = saved.report;
  const lean = verdict === "small";
  const rows = [
    ["Now", `${usd(currentMonthly)} a month`],
    ["Could be", `${usd(optimisedMonthly)} a month`],
    ["Off the bill", percent(monthlySaving / currentMonthly)],
  ];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#ffffff",
          color: INK,
          padding: "52px 64px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
          <span style={{ fontWeight: 700 }}>Overtoken</span>
          <span>LLM bill check</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 40 }}>
            {lean ? "Checked at today's prices" : "Possible savings a year"}
          </span>
          <span
            style={{ fontSize: lean ? 120 : 168, fontWeight: 700, color: SAVE, lineHeight: 1.1 }}
          >
            {lean ? "Already lean" : usd(annualSaving)}
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {rows.map(([label, value], index) => (
            <div
              key={label}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 20px",
                fontSize: 32,
                background: index % 2 === 0 ? BAR : "#ffffff",
              }}
            >
              <span>{label}</span>
              <span style={{ fontWeight: 700 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
