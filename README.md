# BranchProof · 微光之岛

**让 AI 试玩剧情分支，把出错的那几步交给开发者。**

我独立开发《地球 Online：微光之岛》时写过 192 项自动化测试。可我没想到的路线，谁来试？

[在线体验](https://jakelihua.github.io/BranchProof/) · [子网提案](PROPOSAL.md) · [路演 PDF](BranchProof.pdf) · [PPTX 下载](https://raw.githubusercontent.com/jakelihua/BranchProof/main/BranchProof.pptx) · [离线演示包](https://jakelihua.github.io/BranchProof/BranchProof-offline.zip)

## 20 秒看清问题

1. 点「开始自动测试」。本机智能体学会修路牌，三个策略分别尝试不同的中间步骤。
2. 报告里点「跳过重新读档」，检查米娅是否又能记起路牌。
3. 回到报告，点「看谁得分」。换成看背包后忘记，赢家从 A 变成 C。关闭故障，所有人零分。可以下载每轮的 JSON 证据。

## 本地运行和复核

解压后双击 index.html，或在项目根目录用 Chrome 打开。无需联网、钱包或 API 密钥。源码测试使用 Node.js 22 或 24，无需安装第三方包。

```sh
node test.cjs
node build.cjs
```

复核下载的报告时，把文件路径传给测试脚本，例如 `node test.cjs ~/Downloads/BranchProof-load.json`。这一步检查按该份记录重算的结果是否一致，无法证明记录来自真实身份。

[模型与验证逻辑](island/model.js) · [测试](island/test.cjs) · [页面](island/page.html)

## 真实经历与本次作品

192 项是《微光之岛》v0.4.5 阶段记录，截图来自 v0.4.6。实际游戏能正确记住路牌。参赛原型使用单独编写的小型状态模型，故意注入读档或背包记忆错误。没有公开旧作源代码、用户存档或密钥。

本地运行 Q-learning、三种预设探索策略、凭证校验和重复执行。矿工、验证器和积分在同一浏览器内模拟，未部署链上子网。独立枚举测试覆盖 414 个合法动作前缀（含空路径和终点），其中 111 条完整路线。暂未证明多策略比单机更省钱。

深圳 Proof of Intelligence Ideathon · 赛道一 Build a Subnet · 个人参赛 [@jakelihua](https://github.com/jakelihua)
