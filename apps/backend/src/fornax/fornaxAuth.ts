import { env } from '../config/env';

export type FornaxAuthOptions = {
  ak: string;
  sk: string;
  region: string;
  telemetry?: boolean;
  serviceMeta: {
    psm: string;
    cluster?: string;
    env: string;
    isBOE: boolean;
    isTCE: boolean;
    ztiToken?: string;
  };
};

export function getFornaxAuthOptions(): FornaxAuthOptions {
  return {
    ak: env.fornax.ak,
    sk: env.fornax.sk,
    region: env.fornax.region,
    serviceMeta: {
      psm: env.fornax.servicePsm,
      cluster: env.fornax.serviceCluster,
      env: env.fornax.serviceEnv,
      isBOE: env.fornax.serviceIsBoe,
      isTCE: env.fornax.serviceIsTce,
      ztiToken: env.fornax.ztiToken,
    },
  };
}
