# Pixel Platformer

一个轻量级横屏闯关网页小游戏，使用原生 HTML、CSS 和 JavaScript Canvas 实现。玩法灵感来自经典平台跳跃游戏：玩家从左侧出发，跳过地形和平台，收集金币，到达终点后结算。

## 功能特点

- PC 键盘操作，支持左右移动和跳跃。
- 每一关随机生成，包含地面、坑洞、浮空平台和终点旗帜。
- 每关固定 3 枚金币，金币不是通关必需品，终点结算会显示收集数量。
- 轻松休闲手感，支持跳跃缓冲和短暂离地容错。
- 掉落后回到最近安全位置，不清空已收集金币。
- 明亮像素卡通风格，使用 Canvas 绘制角色、平台、金币和背景。
- 无后端依赖，本地静态服务即可运行。

## 运行环境

需要安装 Node.js。当前项目使用 ES Modules 和 Node 内置测试工具。

## 本地运行

在项目根目录执行：

```powershell
npm.cmd start
```

然后打开：

```text
http://localhost:4173
```

如果 `npm` 在 PowerShell 中被执行策略拦截，可以直接运行：

```powershell
& 'D:\Program Files\nodejs\node.exe' src/dev-server.js
```

## 游戏操作

- `A` 或 `←`：向左移动
- `D` 或 `→`：向右移动
- `W`、`↑` 或 `Space`：跳跃

到达终点后，可以选择“Play Another Level”再玩一关，或选择“End Game”结束游戏。

## 测试

运行全部自动化测试：

```powershell
npm.cmd test
```

测试覆盖内容包括：

- 随机关卡生成
- 金币位置与唯一 ID
- 碰撞检测
- 玩家移动、跳跃缓冲、掉落恢复
- Canvas 相机计算
- 浏览器主循环状态
- 本地开发服务器安全边界

## 项目结构

```text
.
├── index.html
├── styles.css
├── package.json
├── src
│   ├── collision.js
│   ├── constants.js
│   ├── dev-server.js
│   ├── level.js
│   ├── main.js
│   ├── player.js
│   ├── random.js
│   └── renderer.js
├── tests
│   ├── collision.test.js
│   ├── dev-server.test.js
│   ├── level.test.js
│   ├── main.test.js
│   ├── player.test.js
│   ├── random.test.js
│   └── renderer.test.js
└── docs
    └── superpowers
```

## 后续迭代流程

建议每次修改后按以下流程提交：

```powershell
git status
npm.cmd test
git add .
git commit -m "描述本次修改"
git push
```

## 设计文档

项目设计与实现计划保存在：

- `docs/superpowers/specs/2026-05-15-pixel-platformer-design.md`
- `docs/superpowers/plans/2026-05-15-pixel-platformer.md`
