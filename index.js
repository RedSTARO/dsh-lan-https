// Local deployment of the same HTTPS gateway, not another server or proxy.
// Keep the original credential keys and control route, but use a distinct
// package identity so the legacy Git installation can stay on disk, disabled.
export const name = 'local-lan-https';
export { apply, Config, inject } from '../dsh-remote-web-control/plugin/index.js';
