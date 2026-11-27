// The backend of the site's modules, installed by the api and the worker when they start (site/modules/index.ts).
import type { ServerModule } from "@onebizradar/backend/modules";
import opportunities from "@onebizradar/opportunities/server";

export const SERVER_MODULES: readonly ServerModule[] = [opportunities];
