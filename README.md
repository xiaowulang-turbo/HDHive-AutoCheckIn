# HDHive 自动签到脚本

这是一个用于 HDHive 网站的自动签到油猴脚本。

## 功能

-   **每日自动签到**：脚本会自动检测日期，每天自动执行一次签到。
-   **手动签到**：通过油猴菜单可以手动触发签到。
-   **Token 管理**：支持通过油猴菜单手动设置和更新 Bearer Token 和 CSRF Token。

## 安装与使用

1. 安装浏览器扩展 Tampermonkey (油猴)。
2. 创建新脚本，将 `HDHive_AutoCheckIn.user.js` 的内容复制进去并保存。
3. 打开 HDHive 网站。
4. 点击油猴插件图标，选择脚本菜单中的 "📝 设置 Token" 和 "🧩 设置 CSRF Token" 分
   别填入你的 Token 信息。
    - Token 获取方式：在浏览器开发者工具 (F12) -> Network 标签页中找到签到请求，
      查看 Request Headers 中的 `authorization` (去掉 Bearer ) 和
      `x-csrf-token`。
5. 设置完成后，脚本将自动运行签到。

## 注意事项

-   Token 可能会过期，如果签到失败，请尝试重新获取并设置 Token。
