const port = process.env.PICKMYVIEW_API_PORT ?? "4101";
if (!/^\d{1,5}$/.test(port) || Number(port) < 1 || Number(port) > 65535)
  throw new Error("Invalid PICKMYVIEW_API_PORT");
export default {
  poweredByHeader: false,
  devIndicators: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  async rewrites() {
    return [
      {
        source: "/v1/:path*",
        destination: `http://127.0.0.1:${port}/v1/:path*`,
      },
    ];
  },
};
