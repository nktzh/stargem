export const config = {
  authUrl: (process.env.STARGEM_AUTH_URL ?? "http://localhost:8081").replace(/\/$/, ""),
  marketUrl: (process.env.STARGEM_MARKET_URL ?? "http://localhost:8082").replace(/\/$/, ""),
  aiUrl: (process.env.STARGEM_AI_URL ?? "http://localhost:8083").replace(/\/$/, ""),
};
