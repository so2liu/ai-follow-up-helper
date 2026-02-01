# Chrome Web Store 自动发布设置

## 1. 首次手动发布

第一次发布必须手动完成：
1. 访问 https://chrome.google.com/webstore/devconsole
2. 上传 `ai-follow-up-helper.zip`
3. 填写商店信息（参考 `store-listing.md`）
4. 提交审核

发布后，记录你的 **Extension ID**（在 URL 中可以找到）。

## 2. 获取 API 凭证

### 2.1 创建 Google Cloud 项目

1. 访问 https://console.cloud.google.com/
2. 创建新项目（或选择现有项目）
3. 启用 **Chrome Web Store API**：
   - 搜索 "Chrome Web Store API"
   - 点击启用

### 2.2 创建 OAuth 2.0 凭证

1. 进入 **APIs & Services > Credentials**
2. 点击 **Create Credentials > OAuth client ID**
3. 应用类型选择 **Desktop app**
4. 记录 **Client ID** 和 **Client Secret**

### 2.3 获取 Refresh Token

运行以下命令（替换 YOUR_CLIENT_ID）：

```bash
# 打开此 URL 进行授权
open "https://accounts.google.com/o/oauth2/auth?response_type=code&scope=https://www.googleapis.com/auth/chromewebstore&client_id=YOUR_CLIENT_ID&redirect_uri=urn:ietf:wg:oauth:2.0:oob"
```

授权后会得到一个 authorization code，然后：

```bash
curl "https://oauth2.googleapis.com/token" \
  -d "client_id=YOUR_CLIENT_ID" \
  -d "client_secret=YOUR_CLIENT_SECRET" \
  -d "code=YOUR_AUTH_CODE" \
  -d "grant_type=authorization_code" \
  -d "redirect_uri=urn:ietf:wg:oauth:2.0:oob"
```

响应中的 `refresh_token` 就是你需要的。

## 3. 配置 GitHub Secrets

在仓库设置中添加以下 Secrets（Settings > Secrets and variables > Actions）：

| Secret Name | 说明 |
|-------------|------|
| `CHROME_EXTENSION_ID` | 扩展 ID（首次发布后获得） |
| `CHROME_CLIENT_ID` | OAuth Client ID |
| `CHROME_CLIENT_SECRET` | OAuth Client Secret |
| `CHROME_REFRESH_TOKEN` | Refresh Token |

## 4. 发布新版本

```bash
# 更新 manifest.json 中的版本号
# 然后打 tag 并推送
git tag v1.0.1
git push origin v1.0.1
```

GitHub Actions 会自动构建并发布到 Chrome Web Store。

## 5. 手动触发发布

也可以在 GitHub Actions 页面手动触发 workflow。
