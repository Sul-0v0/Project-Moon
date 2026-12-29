# Project-Moon · 月亮计划卡牌对战

像素风同人卡牌游戏。14 个阵营，1,330 张原有卡牌，另有 700 张玩家战役牌和 1,300 张敌方专属牌。支持 50 张卡组构筑、单人战役、自由对决和好友对战。

## 直接玩

下载 [月亮计划卡牌对战.html](月亮计划卡牌对战.html)，用新版 Edge 或 Chrome 打开。单机玩法无需安装依赖。首次可以在「AI 对决」里快速组牌。

## 踏入都市

在「AI 对决 → 战役模式」选择卡组，或直接点「快速组牌并启程」。从下方的三个入口选一条路，沿途补牌、购买饰品、应对事件。总部剩余血量会带到下一战。先打通三层，再决定是否前往隐藏终章。

![战役路线](support/战役地图.webp)

[战役与收藏指南](support/闯关与收藏.md) · [超框异画预览](support/超框卡.webp) · [战役设计与验证](support/战役设计与验证.md)

## 对战与存档

![战场预览](checks/status-board.png)

- 悬停或点按卡牌右上角的图标查看状态。实心盾代表守护，空心盾表示被守护。协力生效时两支箭头都亮起。[状态图例](checks/status-guide.png) · [手机预览](checks/status-phone.png)
- 好友对战时双方使用同一版 HTML，在「联网模式 → 异地直连」创建房间并分享完整邀请码。自动加密中继默认开启，可在开房前关闭。公共中继可以看到网络地址和连接时间。[联机说明](support/联机说明.md) · [自建服务器](support/自建联机.md)
- 卡组、收藏、进度和自行导入的音乐保存在本机浏览器，更新时建议沿用原文件名和路径。[战役与收藏](support/闯关与收藏.md)

## 从源码构建

在仓库根目录使用 Node.js 运行以下命令。构建和规则检查均无需安装额外依赖。

```sh
node checks/rules.cjs
node checks/campaign.cjs
node checks/ascent.cjs
node checks/expedition-skills.cjs
node checks/expedition-actions.cjs
node build.cjs --release
```

构建会重新生成根目录的 HTML 和 `联机服务.cjs`。浏览器交互测试另需 Playwright 和 Edge。

游戏实现和卡牌数据放在 `game/`，图集与音频在 `art/`，资料索引在 `research/`，服务端和使用说明在 `support/`，检查脚本在 `checks/`。

本项目为非官方同人作品。[参考资料](参考资料.md) · [PeerJS 许可](support/peerjs/LICENSE)
