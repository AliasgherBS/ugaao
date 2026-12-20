import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* PLAN.md §9.1: a static build and nothing else. `cacheComponents`, which the
     scaffold turns on, makes `/ways/[id]` a partially prerendered route: an id that
     does not exist renders the not-found page but answers 200, and the route needs a
     server to do it. With it off, `dynamicParams = false` is allowed again, all eleven
     technique pages are static, and an unknown id is a real 404 served from the edge.
     Recorded in DECISIONS.md §4. */
  cacheComponents: false,
  /* `partialPrefetching` requires `cacheComponents`, and it prefetches links this app
     does not have: every link here is a plain anchor. Both flags go together. */
};

export default nextConfig;
