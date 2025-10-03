interface ServiceEnvs {
  API_URL: string;
  IDENTITY: {
    URL: string;
    CLIENT: string;
    SECRET: string;
  };
  CLIENT_SEARCH_TIMEOUTS: {
    DATABASE_TIMEOUT_SECONDS: number;
    SPK_TIMEOUT_SECONDS: number;
    DADATA_SERVICE_TIMEOUT_SECONDS: number;
  };
}

declare global {
  interface Window {
    SERVICE_ENVS: ServiceEnvs;
  }
}

export {};
