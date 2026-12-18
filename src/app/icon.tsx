import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0c5552", color: "#c9a24a", fontSize: 220, letterSpacing: -8 }}>
        VM
      </div>
    ),
    size,
  );
}
