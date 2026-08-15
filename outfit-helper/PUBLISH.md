# 发布到 GitHub 指南

项目已经准备好一个 GitHub 仓库所需的全部文件（README、许可证、忽略清单、
包配置、CI 检查），本地也已完成 Git 首次提交。接下来只需要创建 GitHub 仓库并推送。

## 方式一：一键发布（推荐）

在项目文件夹里**双击 `publish.bat`**，脚本会自动：

1. 检查并自动下载安装 GitHub 官方命令行工具（如果还没有）
2. 引导你登录 GitHub 账号（会打开浏览器，输入屏幕上显示的验证码完成授权）
3. 创建公开仓库 `outfit-helper` 并推送全部代码

运行过程会写入 `publish.log`，窗口会一直停留，方便查看结果或报错。

> 登录这一步需要你自己操作，因为 GitHub 账号是你的，只有你能授权。

## 方式二：手动命令

```bash
# 1. 安装 GitHub CLI（任选一种）
#    官方安装包：https://cli.github.com/

# 2. 登录（浏览器授权）
gh auth login --web

# 3. 创建公开仓库并推送
gh repo create outfit-helper --public --source . --remote origin --push
```

## 说明

- 仓库名：`outfit-helper`（如想改名，改 `publish.bat` / 上面的命令即可）
- 可见性：默认**公开**；想私有改成 `--private`
- 推送后，GitHub 会自动运行一次语法检查（`.github/workflows/check.yml`）
- 本地生成的 `outfit.db` 数据库不会上传（已在 `.gitignore` 中排除，首次启动自动重建）
