import type { MetadataRoute } from "next";
import { SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Web, Mobile & Technical SEO Engineering`,
    short_name: SITE_NAME,
    description:
      "Web and mobile app development, cloud infrastructure, and technical SEO for founders and enterprise teams across Nigeria, Canada, the UK, Cameroon, and globally.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0b1120",
    icons: [
      {
        src: "/assets/images/favicon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
