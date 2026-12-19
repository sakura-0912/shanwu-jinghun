# 云端部署：让手机在任何网络下都能玩

本地启动脚本依赖房主电脑持续在线。如果电脑不在身边，需要把 `build/app/server.mjs` 部署到支持 **Node.js 常驻进程和 WebSocket** 的云平台。代码上传到 GitHub 只是第一步；**GitHub Pages 不能运行本项目服务器**。

## 推荐：Render 免费 Web Service

仓库根目录已经包含 `render.yaml`。下面的步骤只需要浏览器和你的 GitHub / Render 账号。

### 1. 把项目根目录上传到 GitHub

新建一个 GitHub 仓库，把 `shanwu-jinghun` 文件夹里的这些内容放到**仓库根目录**（不是再套一层文件夹）：

```text
build/
render.yaml
package.json
Dockerfile
DEPLOY.md
README.md
```

用 GitHub 网页的 **Add file → Upload files** 也可以；必须保留 `build/app/` 的目录结构。`qa/`、`.runtime/` 和截图不需要上传。

### 2. 在 Render 创建服务

1. 打开 [Render Dashboard](https://dashboard.render.com/)，用 GitHub 登录。
2. 选择 **New → Blueprint**，连接刚才的仓库。Render 会读取 `render.yaml`。
3. 确认服务名、区域（配置为 `singapore`）和免费实例，点击 **Apply / Create**。
4. 等待部署完成。健康检查路径是 `/api/health`，首次打开可能需要几十秒唤醒。

如果 Blueprint 没有被识别，也可以手动创建 **New → Web Service**：

| 配置项 | 填写 |
| --- | --- |
| Runtime | Node |
| Build Command | `node --version` |
| Start Command | `node build/app/server.mjs` |
| Health Check Path | `/api/health` |
| Instance Count | `1`（必须单实例） |

不需要填写环境变量：服务器会读取平台提供的 `PORT`，并默认监听 `0.0.0.0`。

### 3. 用手机打开

部署成功后会得到类似下面的公开地址：

```text
https://shanwu-jinghun.onrender.com/
```

1. 在任意手机浏览器打开该地址。
2. 输入昵称，点击 **新建房间**。
3. 复制大厅中的邀请链接，链接类似：

```text
https://shanwu-jinghun.onrender.com/?room=ABCD
```

4. 发给朋友。朋友不需要同一 Wi-Fi，也不需要安装 App 或 Node.js。

页面使用 HTTPS 时，客户端会自动连接 `wss://<域名>/ws`，Render 原生支持 WebSocket。

## 免费方案的限制

- Render 免费实例一段时间无人访问会休眠；第一位玩家打开时可能要等待约半分钟到一分钟。
- 免费实例的文件系统是临时的。实例休眠、重启或重新部署后，`.runtime/rooms.json` 可能被清空，正在进行的房间也会消失；重新打开页面再建房间即可。
- 必须保持 **1 个实例**。房间与 WebSocket 连接保存在单个进程内，不能开启多副本或横向扩容。
- 如果平台以后调整免费额度、休眠策略或区域，以 Render 控制台当前显示为准。

需要长期保留房间时，可在 Render 添加 Persistent Disk，挂载到 `/var/data`，再添加环境变量：

```text
SHANWU_DATA_DIR=/var/data
```

持久磁盘的可用套餐和价格以平台当前页面为准。

## 可选：Docker 部署

项目根目录的 `Dockerfile` 可以部署到任何支持容器的平台（Fly.io、Koyeb、Railway、自建服务器等）：

```bash
docker build -t shanwu-jinghun .
docker run -d --name shanwu-jinghun -p 4178:4178 -v shanwu-data:/data shanwu-jinghun
```

容器内默认：

- 端口：`4178`，可通过平台注入 `PORT` 覆盖
- 监听地址：`0.0.0.0`
- 数据目录：`/data`（挂载持久卷）
- 健康检查：`/api/health`

公网容器平台通常会自动处理 HTTPS；请确认平台支持 WebSocket，并把副本数固定为 `1`。

## 公网使用前须知

- 该服务按“可信朋友小范围游玩”设计：没有账号系统，房间凭证和四字房间码并不是强认证。
- 不要把房主电脑的 `4178` 端口直接映射到公网；使用云平台提供的 HTTPS 入口。
- 任何拿到公开网址的人都可以创建房间。若准备公开传播，建议先增加房间密码、创建频率限制、聊天长度与连接频率限制。
- 房间不会持久保存在浏览器里跨领域复用；换到云端部署后，需要使用云端地址重新创建房间。

## 常见问题

**GitHub Pages 可以吗？**

不可以。GitHub Pages 只提供静态文件，不会运行 `server.mjs`，也无法提供本项目所需的 `/ws` WebSocket 房间服务。

**为什么不能开多个实例？**

每个实例各自在内存里保存房间。玩家可能被负载均衡分到不同实例，导致看不到彼此。必须使用单实例。

**手机打不开或一直转圈？**

先直接访问 `<公开地址>/api/health`，应显示包含 `"ok":true` 的 JSON。如果免费实例在休眠，等待后刷新；如果仍失败，查看 Render 的 Deploy Logs。

**房间突然消失？**

通常是免费实例休眠、重启或重新部署导致临时文件系统清空。这是免费方案的限制；长期房间请配置 Persistent Disk 与 `SHANWU_DATA_DIR`。
