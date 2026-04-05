import type { NextConfig } from "next";

function getEmbedFrameAncestors() {
  const configuredOrigins = process.env.EMBED_ALLOWED_ORIGINS?.split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  return ["'self'", ...(configuredOrigins ?? [])].join(" ");
}

const nextConfig: NextConfig = {
  reactCompiler: true,
  async headers() {
    const frameAncestors = getEmbedFrameAncestors();

    return [
      {
        source: "/",
        has: [
          {
            type: "query",
            key: "embed",
            value: "1",
          },
        ],
        headers: [
          {
            key: "Content-Security-Policy",
            value: `frame-ancestors ${frameAncestors};`,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
