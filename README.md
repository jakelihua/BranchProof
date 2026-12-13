# BranchProof 游戏测试子网

BranchProof 是一个 Bittensor 子网提案和可运行的本地原型。游戏工作室给出剧情规则，矿工用各自的 AI 探索玩家可能走的路线，验证者重放操作，把能复现剧情矛盾的最短步骤交给工作室。

[试玩 MVP](https://jakelihua.github.io/BranchProof/) · [现场动态路演](https://jakelihua.github.io/BranchProof/pitch.html) · [子网提案](PROPOSAL.md) · [路演 PDF](BranchProof.pdf) · [下载 PPTX](https://raw.githubusercontent.com/jakelihua/BranchProof/main/BranchProof.pptx) · [讲稿](路演讲稿.md) · [离线包](https://jakelihua.github.io/BranchProof/BranchProof-offline.zip)

## 一键看懂一次测试

我在独立开发《微光之岛》时写过 192 项自动化测试。如果玩家走了条我没想到的路，谁来试？

1. 点「开始全自动教程」。约 35 秒自动播放学习、探索、重放、报告、跳过读档和三种条件下的打分。也可点「20 秒快速演示」，直接看四步路线和报告。
2. 看开发者报告里的实际回答和预期回答。点「跳过读档」，米娅就会记得路牌已经修好。点「复制复现步骤」，可以把四步操作、两版台词和重放结果直接贴进缺陷单。
3. 回到报告，点「看谁得分」。表格会标出每份通过凭证校验的提交走了几步、重放时出错几次。读档故障 A 得 100 分，背包故障 C 得 100 分，关掉故障所有人零分。D 复制了 A 的凭证，核验失败。可下载每轮 JSON，按下面的命令复核。

## 为什么只奖励一条路线？

A 和 B 都能触发读档错误。A 只走四步，B 多走了一步。验证者在测试版和对照版各重放两次，确认前者两次出错、后者零次出错，再选最短的有效路线。同一个问题只奖励一次。工作室可以保存这条路线，在下一版中复测。

## 现场路演

用 Chrome 打开「现场动态路演」或离线包中的「上台演示.html」。按 F 全屏、N 看讲稿、左右键翻页。第 4 页后按右箭头启动一次 20 秒试玩，报告出现后再按右箭头进入第 5 页。全程约 4 分钟。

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

本地运行 Q-learning、三种预设探索策略、凭证校验和重复执行。矿工、验证者和积分在同一浏览器内模拟，未部署链上子网。独立枚举测试覆盖 414 个合法动作前缀（含空路径和终点），其中 111 条完整路线。暂未证明多策略比单机更省钱。

深圳 Proof of Intelligence Ideathon · 赛道一 Build a Subnet · 个人参赛 Knight [@jakelihua](https://github.com/jakelihua)
