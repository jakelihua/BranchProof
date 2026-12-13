# BranchProof

我给自己的游戏《地球 Online：微光之岛》写过 192 项自动化测试。可玩家走了一条我没想到的路，谁来试？

[体验路牌测试](https://jakelihua.github.io/BranchProof/) · [设计提案](PROPOSAL.md) · [路演 PDF](BranchProof.pdf) · [路演 PPT](BranchProof.pptx) · [离线演示包](https://jakelihua.github.io/BranchProof/BranchProof-offline.zip)

在营地捡一块木头，修好路牌，读档，再找米娅。她说「你修好的路牌已经留在营地了。」这句台词说明游戏记住了玩家的选择。

我在独立测试模型里故意让米娅读档后丢失这条记忆。点「开始自动测试」，看程序怎么找出让米娅回答错误的四步路线。再点「跳过读档」，看看她的回答有什么变化。

## 运行

下载并打开 index.html 即可离线体验。用 Node.js 运行以下命令可以复核逻辑、重新打包。

```sh
node island/test.cjs
node island/build.cjs
```

画面是原游戏 v0.4.6 的实机截图，192 项是 v0.4.5 阶段的测试数。游戏源码和存档未包含在演示中。本轮使用本地搜索模拟矿工，未调用在线大模型或部署链上子网。

深圳 Proof of Intelligence Ideathon · 赛道一 Build a Subnet · 个人参赛 [@jakelihua](https://github.com/jakelihua)
