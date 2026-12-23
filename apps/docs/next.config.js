/** @type {import('next').NextConfig} */
const nextConfig = {
  // `@repo/ui` поставляется как TypeScript-исходники (без сборки),
  // поэтому Next компилирует пакет вместе с приложением.
  transpilePackages: ["@repo/ui"],
};

export default nextConfig;
