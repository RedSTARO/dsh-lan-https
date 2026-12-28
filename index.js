import { inspectIdentity, notice } from './certificates.js';

export const name = 'local-lan-https';

// Health check only. Missing certificates must not prevent DSH from starting.
export async function apply(ctx) {
  const status = await inspectIdentity();
  if (status.state !== 'ok') ctx.logger.warn(notice(status));
}
