import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      /* PLAN.md §9.6: no network requests after load. `next/link` prefetches, and
         this app has four pages and no need for it. Plain anchors are the choice,
         recorded in DECISIONS.md §3. */
      "@next/next/no-html-link-for-pages": "off",
      /* The scaffold turns on `cacheComponents`, which forbids reading the clock or
         anything else unstable during a prerender. The only way to own a value in the
         browser and not in the prerender is to set it in a mount effect, which is what
         `useMounted`, the hydration guard in App and the day key in Garden all do. */
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);

export default eslintConfig;
