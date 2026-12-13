# BranchProof

**让 AI 自动试玩游戏的不同分支，找出剧情矛盾。** 工作室拿到一条能重玩的问题路线，修完后还可以用它验收新版本。

深圳 Proof of Intelligence Ideathon，赛道一 Build a Subnet，个人参赛 [@jakelihua](https://github.com/jakelihua)。

[设计提案](PROPOSAL.md)　[路演 PDF 预览](BranchProof.pdf)　[路演 PPT 下载](https://raw.githubusercontent.com/jakelihua/BranchProof/main/BranchProof.pptx)　[在线试玩 MVP](https://jakelihua.github.io/BranchProof/)　[离线包 ZIP](https://jakelihua.github.io/BranchProof/BranchProof-offline.zip)　[测试报告](docs/report.txt)　[搜索实验](docs/experiment.md)

## 从《微光之岛》到 BranchProof

在我独立开发的《地球 Online：微光之岛》里，我拾起漂流木，修好营地的归途路牌，重新读档。米娅对我说，“你修好的路牌已经留在营地了。”这句台词和我的选择对得上。

到 v0.4.5 时，我已经为游戏写了 192 项自动化测试。可玩家要是走了一条我没想到的路呢？我想让 AI 主动去试，再把能重现剧情矛盾的路线交给开发者。路演第 2 页是 v0.4.6 的实机截图。

为了现场演示，我写了一个更小的游戏《雾港末班船》，让角色忘记已经发生的事。下面的测试数据都来自这个自制样本。

## 点一次，看 20 秒演示

打开[在线演示](https://jakelihua.github.io/BranchProof/)，点「看 AI 找出问题」。走栈桥时阿遥记得玩家。看看第六条路线换了什么，为什么她又说了“初次见面”。演示会自动停在工作室的复现报告。无需登录、钱包或密钥。现场断网时可提前下载离线包，解压后用浏览器打开 `index.html`。

![工作室收到的阿遥记忆问题复现报告](docs/report.png)

- 点「改走栈桥试试」只换一次交通方式，观察阿遥是否还记得你。
- 点「谁拿奖励？」查看四笔模拟提交的重放、去重与积分结果。
- 接着点「如果裁判作弊呢？」。两名裁判否认 A 的发现时，积分暂停发放。点「重玩 A 的路线，查清谁判错了」看复核结果。也可切换到「一人偷懒」，看对照题如何识别误判。
- 点「项目说明」里的「查看技术详情」，查看模型回执、同预算搜索实验和另一个短路线计分样例。

## 第 7 页的数据可以自己重算

[在线复测](https://jakelihua.github.io/BranchProof/paired.html)。1,000 轮本机模拟中，有 363 轮初测没发现阿遥失忆。给两组各 90 条追加路线，70 轮仅协作组找到，73 轮仅原方法找到。可选任一轮导出完整记录。[实验方法与限制](docs/paired.md)

## 实现范围

原创合成剧本《雾港末班船》包含 9 项预埋剧情错误。演示重放已保存的 DeepSeek 路线，浏览器实际运行两版状态机和独立规则。可选 Python 服务在回环地址使用 Bittensor SDK 10.5.0 通信。测试网仅用于读取区块。节点未注册，奖励为模拟分，未提交链上权重。

## 从源码复核

在仓库根目录使用 Node.js 22 或 24，无需安装 npm 包。

```sh
node build.cjs
node test.cjs
node verify-review.cjs docs/review.json
node paired.cjs 30021
```

构建生成主原型 index.html 和独立复测页 paired.html。测试覆盖 19,683 条路线、两版剧情、精简条件、重复与误报、提交摘要不符、跨轮复用和等预算对照。src/night.js 定义剧情规则，src/round.js 实现本机计分。另有一组测试枚举三名模拟裁判对五道题的全部 32,768 种二元作答。可将 verify-review.cjs 后面的路径换成界面导出的复核记录，核对本轮结果。复算只验证演示内部的一致性，不能认证来源。

## 用 Ink 脚本复现阿遥失忆

我把同一段原创故事的问候支线另写成 [Ink 脚本](ink/harbor.ink)。[复验程序](ink/replay.cjs)通过 [inkjs](https://github.com/y-lohse/inkjs) 编译两个版本，只输入玩家的选择，再检查实际输出的台词。首次安装 inkjs 2.4.0 需要联网。主原型无需安装。

```sh
cd ink
npm install --ignore-scripts
npm test
cd ..
```

实测 6 条原始路线仅第 6 条触发失忆。固定 4 处选择时，243 条路线都能重现，修复后都通过。把缆车换成栈桥后，本例的原版也能认出玩家。这里只检验了同一条原创支线的移植，尚未测试第三方游戏。

## 可选的 Bittensor 本机通信

用 Python 3.12 在独立环境中运行。只看离线演示可以跳过这部分。

```sh
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r sdk/requirements.txt
python sdk/verify.py src/deepseek.json
python sdk/service.py
```

服务启动会在本机自检并打开浏览器。按回车跳过密钥，或在终端隐藏输入自己的 DeepSeek 密钥。仅主动发起模型请求时会向供应商发送虚构剧情菜单、任务编号及本任务的历史反馈，可能产生费用。按 Ctrl+C 停止。可选本地模型需自行提供 sdk/runtime/model.gguf 和 sdk/runtime/llama-b13171/llama-server。仓库不含模型权重。

验签程序也可以检查 src/ds2.json 和 src/q1.json。它校验任务和返回路线是否由该临时身份签署，无法单独认证模型供应商或证明链上身份。
