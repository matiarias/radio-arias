import type { NextConfig } from "next";
const config: NextConfig = { outputFileTracingIncludes: { "/api/*": ["./data/locations/*.json"] } };
export default config;
