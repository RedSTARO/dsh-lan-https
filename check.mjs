import { inspectIdentity, notice } from './certificates.js';

const result = await inspectIdentity(process.argv[2]);
console.log(notice(result));
if (result.state !== 'ok') process.exitCode = result.state === 'renew' ? 2 : 1;
