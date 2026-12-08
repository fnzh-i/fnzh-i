// A local dependency can be supplied read-only during development.
const module=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
export const chromium=module.chromium;
