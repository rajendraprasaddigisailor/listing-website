/**
 * Safe Environment Variable Access for TVM Yatri (Vite + Browser environment)
 */
export function getEnv(key: string): string | undefined {
  try {
    return (import.meta as unknown as { env?: Record<string, string> })?.env?.[key];
  } catch {
    return undefined;
  }
}

export const isDev = import.meta.env.DEV ?? (import.meta.env.MODE !== 'production');
