/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  transpilePackages: ["@repo/ui"],
  // `next/image` под `output: "export"` требует отключённой оптимизации:
  // статический экспорт не имеет image-optimizer route (design.md §10).
  images: { unoptimized: true },
};

export default nextConfig;
