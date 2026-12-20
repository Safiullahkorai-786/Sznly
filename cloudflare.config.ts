import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  accountId: "e35e6663ac5fc018bb59adac0538e833",
  worker: defineWorker({
    name: "sznly",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-20",
    workersDev: true,
    previewUrls: false,
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
      issues: { enabled: true },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      NEXT_PUBLIC_SUPABASE_URL: bindings.text("https://gjkpffkoyjndppdhbddk.supabase.co"),
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: bindings.text("sb_publishable_c0n2Udc0-Zo6fMSV3-4UQQ_y5NLZLsi"),
      APP_URL: bindings.text("https://sznly.safiullahkorai.com"),
      SAFEPAY_ENV: bindings.text("sandbox"),
    },
  }),
});
