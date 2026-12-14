import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MASTER AI — Learn Anything. Master Everything.",
    short_name: "MASTER AI",
    description:
      "Universal AI-powered learning, exact STEM & coding tutor, friendly mature male voice mentoring, and exam preparation across Class 6 to Ph.D.",
    start_url: "/",
    display: "standalone",
    background_color: "#06090d",
    theme_color: "#06090d",
    orientation: "any",
    icons: [
      {
        src: "/ai-tutor-logo.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
