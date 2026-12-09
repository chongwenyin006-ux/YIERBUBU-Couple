# 一二布布 · 两个人的小窝 ♡

非官方中文情侣网页伴侣（Web Beta 0.3）。独立于原版桌宠运行。

## 开启网页（仅一次）
1. 在本仓库打开 Settings → Pages。
2. Build and deployment → Source 选择 Deploy from a branch。
3. Branch 选择 main，目录选择 /(root)，点击 Save。
4. 部署成功后，Pages 显示实际网站地址。预计为 https://chongwenyin006-ux.github.io/YIERBUBU-Couple/ 。

## 功能
- 随机连接码配对，创建者确认后聊天。
- 109 个外链一二布布表情素材索引、搜索、收藏、自定义导入。
- 聊天、互动、状态同步、浏览器通知、小窗、25 分钟专注邀请。
- 单人练习或双人联机井字棋、剪刀石头布。
- 后续更新提交到 main 后，通过 Pages 重新部署，不必再下载 ZIP。

## 使用注意
两人打开同一个网页，一人创建配对，另一人输入连接码。双方需在线。PeerJS 公共信令和 WebRTC 直连可能受网络影响，不支持离线消息。聊天内容不写入 GitHub；收藏保存在本机浏览器。请不要公开配对码或发送敏感信息。外链表情和联网库依赖外部服务。小窗置顶仅在支持 Document Picture-in-Picture 的浏览器中可用，其他浏览器为普通弹窗。此版本已通过 JS 语法检查，尚未进行真实异地连接和 Windows 实机验证。

## 原项目与素材
- 原版桌宠：[RedIce007/YIERBUBU](https://github.com/RedIce007/YIERBUBU/releases/tag/v0.1.0)，使用者可单独安装，网页尚不能控制其动画。
- 角色原作：黄小B。外链素材索引来自 [Away6v/oneno-pet](https://github.com/Away6v/oneno-pet)，未将原作素材重新上传到本仓库。角色素材权利归各自权利人。
- 联网：PeerJS 1.5.5。
