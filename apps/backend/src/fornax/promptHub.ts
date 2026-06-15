import { getFornaxAuthOptions } from './fornaxAuth';
import { loadFornaxSdk } from './fornaxSdk';

let cachedHub: unknown = null;

export async function getFornaxPromptHub() {
  if (cachedHub) {
    return cachedHub;
  }

  const { fornaxPromptHub } = await loadFornaxSdk();
  const auth = getFornaxAuthOptions();
  if (typeof fornaxPromptHub !== 'function' || !auth.ak || !auth.sk) {
    return null;
  }

  cachedHub = fornaxPromptHub({
    ak: auth.ak,
    sk: auth.sk,
    region: auth.region,
    serviceMeta: auth.serviceMeta,
  });
  return cachedHub;
}

export async function getFornaxPrompt({
  key,
  version,
  variables,
  releaseLabel,
  forceRefresh,
}: {
  key: string;
  version?: string;
  variables?: Record<string, unknown>;
  releaseLabel?: string;
  forceRefresh?: boolean;
}) {
  const hub = await getFornaxPromptHub();
  if (!hub || typeof (hub as { get?: unknown }).get !== 'function') {
    return null;
  }

  return (hub as { get: (input: Record<string, unknown>) => Promise<unknown> }).get({
    key,
    version,
    variables,
    releaseLabel,
    forceRefresh,
  });
}
