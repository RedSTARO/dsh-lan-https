# 内网 HTTPS 证书检查 / LAN HTTPS certificate check

从 3.0 开始只做本机公开证书体检。作为 DSH Host 插件启用时，在启动日志中报告未配置、证书失效或有效期不足 30 天；正常时不打扰。也可不安装 DSH，直接运行：

```sh
node check.mjs                       # 默认 ~/.config/remotedsh-https/
node check.mjs /path/to/public-files # 可以是仅包含三个公开文件的目录
npm test                             # 离线临时证书夹具，需要 OpenSSL 3
```

只读 `lan.json` 的 `ip`、`ca.pem` 和 `server.pem`，核对 IPv4、签发关系及两张证书的有效期。命令退出码：0 正常、1 缺失或异常、2 即将到期。不会读取私钥、签发证书、监听端口、保存密码或覆盖其他插件配置。检查不是实际 TLS 握手，不能证明服务已上线。

**从 2.x 迁移：** 先在主机本地停用并移除旧 HTTP 入口，确认已准备好独立的 HTTPS 网关和原证书。停用原迁移包、启用独立网关，验证原端口 3081 只接受 HTTPS/WSS，再更新本目录。不要同时运行两个监听器。此包现为可选项，停用它不影响网关。

## English

Version 3 checks public LAN certificate files only. Retire any legacy HTTP entry and switch to a standalone TLS gateway before replacing version 2. This package requires neither another plugin nor a running gateway. Run `node check.mjs [directory]` for a one-shot check.
