/** @type {import('next').NextConfig} */
const nextConfig = {
  reactCompiler: true,
  // Self-contained production server output (server.js + traced node_modules).
  // No effect on `next dev` / `next start`; required for container-style deploys.
  output: "standalone",
};

export default nextConfig;
