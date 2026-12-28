import { X509Certificate } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { isIPv4 } from 'node:net';
import { homedir } from 'node:os';
import { join } from 'node:path';

const DAY = 86_400_000;

// Read only public identity material. No runtime profile, socket, login or key.
export async function inspectIdentity(directory = join(homedir(), '.config', 'remotedsh-https'), now = Date.now()) {
  try {
    const [config, cert, root] = await Promise.all(['lan.json', 'server.pem', 'ca.pem']
      .map(file => readFile(join(directory, file), 'utf8')));
    const { ip } = JSON.parse(config);
    const leaf = new X509Certificate(cert), ca = new X509Certificate(root);
    if (!isIPv4(ip) || leaf.ca || !ca.ca || !leaf.checkIP(ip) || !leaf.checkIssued(ca) || !leaf.verify(ca.publicKey)) {
      return { state: 'invalid' };
    }
    const start = Math.max(Date.parse(leaf.validFrom), Date.parse(ca.validFrom));
    const end = Math.min(Date.parse(leaf.validTo), Date.parse(ca.validTo));
    if (!(now >= start && now < end)) return { state: 'invalid' };
    const days = Math.floor((end - now) / DAY);
    return { state: days < 30 ? 'renew' : 'ok', days };
  } catch (error) {
    return { state: error.code === 'ENOENT' ? 'missing' : 'invalid' };
  }
}

export function notice(status) {
  switch (status.state) {
    case 'ok': return `内网 HTTPS 公开证书有效，剩余 ${status.days} 天。`;
    case 'renew': return `内网 HTTPS 证书将在 ${status.days} 天后到期，请及时续期。`;
    case 'missing': return '未配置内网 HTTPS 公开证书。无需内网访问时可停用证书检查。';
    default: return '内网 HTTPS 证书不可读、已过期或与配置不匹配，请检查服务器证书和 CA。';
  }
}
