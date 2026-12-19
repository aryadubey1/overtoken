import { ImageResponse } from "next/og";

export const alt = "Overtoken: check what your LLM bill could be";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#e8f3ea",
          color: "#14211a",
          padding: 64,
        }}
      >
        <span style={{ fontSize: 40, fontWeight: 700 }}>Overtoken</span>
        <span style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.1 }}>
          Your LLM bill is probably too high. Check it.
        </span>
        <span style={{ fontSize: 34 }}>Free. No login. Every price has a source.</span>
      </div>
    ),
    size,
  );
}
