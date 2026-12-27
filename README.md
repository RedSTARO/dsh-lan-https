# RemoteDSH 内网 HTTPS（原端口）

这是已安装旧版 `@local/dsh-remote-web-control` 的本地迁移包。启用它时，组合配置停用旧的明文入口，改用同一工作区内的 HTTPS 版「远程网页控制」。网关直接在原端口处理 HTTPS 和 WSS，不启动其他 DSH、额外代理或 HTTP 监听。登录后有完整主机权限。

1. 主机使用相邻的 `dsh-remote-web-control/plugin` 目录和它的依赖。仅首次或续期时在该目录执行 `sh provision.sh 192.168.2.5`。服务器私钥留在主机；仅向客户端分发 CA 公共证书。IP 改变时须重新签发并更新应用的信任域。
2. 保持旧版插件包已安装，在主机「插件」中启用本包。切换会断开现有远程登录，不删除 DSH 会话。原网关已设置随主机启动时，本包会沿用设置；否则从主机的「设置 → 远程网页控制」开启。
3. 同一局域网（本配置为 `192.168.2.0/24`）内用配套的 RemoteDSH 或已核验并信任 CA 的浏览器打开 `https://192.168.2.5:3081`。首次输入原访问口令。录音使用 WebView 与 DSH 的原有控件。

关闭远程访问请在主机设置中点「停止远程 WebUI」。若停用或移除整个迁移包，旧版 HTTP 入口可能按原设置恢复。更新相邻目录的客户端代码后执行 `node build.mjs`。此包只用于本地链接部署，新安装可直接使用相邻目录中的新版插件，无需本包。

## English

This local migration bundle disables the legacy HTTP entry and runs the adjacent `dsh-remote-web-control/plugin` HTTPS implementation on the original port. It keeps the existing full-access password, host, and sessions. Reconnect over HTTPS after switching. Use the matching RemoteDSH app or a client that trusts the verified public LAN CA. Use Settings to stop remote access; disabling the entire bundle may restore the old HTTP listener. This checkout requires the adjacent project and its dependencies. New installations can use the updated remote web control bundle directly.
