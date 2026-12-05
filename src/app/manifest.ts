import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RadarKM — Copiloto Tático",
    short_name: "RadarKM",
    description:
      "Copiloto em tempo real para maximizar lucro líquido na Uber e 99.",
    start_url: "/",
    display: "standalone",
    background_color: "#05070a",
    theme_color: "#05070a",
    orientation: "portrait",
  };
}
