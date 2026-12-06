/** @type {import('next').NextConfig} */
const nextConfig = {
  // The Docker image runs the self-contained server; Vercel and `pnpm start`
  // use the regular build.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
};

export default nextConfig;
