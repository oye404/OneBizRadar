// What the site's modules add to the web pages (site/modules/index.ts).
import type { WebModule } from "@onebizradar/web/modules";
import opportunities from "@onebizradar/opportunities/web";
import visits from "@onebizradar/visits/web";

export const WEB_MODULES: readonly WebModule[] = [opportunities, visits];
