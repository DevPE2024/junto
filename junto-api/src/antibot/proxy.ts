import { config } from "../config.js";

export interface ProxyConfig {
  server?: string;
  username?: string;
  password?: string;
}

export function getProxyConfig(override?: ProxyConfig): ProxyConfig | undefined {
  const server = override?.server ?? config.proxyServer;
  if (!server) return undefined;
  return {
    server,
    username: override?.username ?? config.proxyUsername,
    password: override?.password ?? config.proxyPassword,
  };
}

export function proxyUrl(config?: ProxyConfig): string | undefined {
  if (!config?.server) return undefined;
  try {
    const url = new URL(config.server);
    if (config.username) url.username = config.username;
    if (config.password) url.password = config.password;
    return url.toString();
  } catch {
    return config.server;
  }
}
