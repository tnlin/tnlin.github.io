---
layout: post
title: "从三元轮次控制到端到端全双工语音大模型：全双工口语对话四年演进脉络（2022–2026）"
seo_title: "全双工口语对话演进综述（2022–2026）：从 Duplex Conversation (KDD 2022) 到 Moshi 与 OpenOmni"
subtitle: "回顾全双工语音交互四年技术脉络：2022 年工业界提出的用户状态检测、反馈语与语义打断三元范式，如何穿过语音文本预训练（SPECTRA / SpokenWOZ）延续至今，与 2024–2026 端到端全双工大模型殊途同归。"
date: 2026-12-25 08:05:00 +0800
permalink: /blog/full-duplex-spoken-dialogue-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "技术演进综述"
honor: "2022–2026 脉络"
read_time: "约 7 分钟阅读"
math: false
cover: /images/blog/duplex/cover.jpg
cover_alt: "全双工双向语音波形概念插画"
description: "系统回顾全双工口语对话（Full-Duplex Spoken Dialogue）2022–2026 四年技术演进：从 KDD 2022 Duplex Conversation 确立的三元轮次控制框架（线上延迟降低 50%），经 SPECTRA、SpokenWOZ 过渡到 Moshi、Freeze-Omni、OpenOmni 与 2026 双系统全双工语音智能体。"
keywords: ["全双工语音对话", "Full-Duplex Spoken Dialogue", "Duplex Conversation", "KDD 2022", "轮次检测", "打断检测", "Barge-in", "SpokenWOZ", "SPECTRA", "OpenOmni", "Moshi", "林廷恩"]
tags: ["全双工对话", "语音大模型", "轮次控制", "KDD 2022", "技术综述"]
paper_title: "Duplex Conversation: Towards Human-like Interaction in Spoken Dialogue Systems"
paper_url: "https://arxiv.org/abs/2205.15060"
translations:
  - label: "English"
    lang: "en"
    url: "/blog/full-duplex-spoken-dialogue/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/full-duplex-spoken-dialogue-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/full-duplex-spoken-dialogue-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/full-duplex-spoken-dialogue/"
  - lang: "zh-Hans"
    url: "/blog/full-duplex-spoken-dialogue-zh/"
  - lang: "zh-Hant"
    url: "/blog/full-duplex-spoken-dialogue-zh-tw/"
  - lang: "x-default"
    url: "/blog/full-duplex-spoken-dialogue/"
faqs:
  - q: "什么是全双工口语对话系统（Full-Duplex Spoken Dialogue）？"
    a: "借用通信领域的全双工概念，指人机双方能够“边听边说”同步收发语音，支持自然轮次转换、实时反馈语（“嗯嗯”“明白”）、犹豫等待与抗噪语义打断，彻底告别对讲机式的半双工等待。"
  - q: "工业界最早系统化落地全双工对话架构的代表工作是什么？"
    a: "Duplex Conversation（Lin et al., ACM SIGKDD 2022, arXiv:2205.15060）是最早的工业界全双工口语对话论文之一，早于 GPT-4o Voice 与 Moshi 两年。它将全双工交互拆解为用户状态检测、反馈语选择与打断检测三大子任务，在阿里智能客服上线并降低 50% 响应延迟。"
  - q: "到了 2026 年端到端语音大模型时代，显式轮次检测模块过时了吗？"
    a: "恰恰相反，正在回归融合。纯端到端模型受限于稀缺全双工语料，容易被环境噪声误打断；2025–2026 年如 Easy Turn（ICASSP 2026）、FireRedChat 与“大小脑”双系统架构，普遍将轻量多模态轮次控制与端到端语音合成结合。"
bibtex: |
  @inproceedings{lin2022duplex,
    title={Duplex Conversation: Towards Human-like Interaction in Spoken Dialogue Systems},
    author={Lin, Ting-En and Wu, Yuchuan and Huang, Fei and Si, Luo and Sun, Jian and Li, Yongbin},
    booktitle={Proceedings of the 28th ACM SIGKDD Conference on Knowledge Discovery and Data Mining (KDD)},
    pages={3299--3308},
    year={2022},
    doi={10.1145/3534678.3539209},
    url={https://arxiv.org/abs/2205.15060}
  }
related_links:
  - title: "HarnessRL（ICLR 2027）—— 开放式 RL 动态协同训练框架"
    url: "/blog/harnessrl-zh/"
    note: "团队近期在开放式强化学习方向的最新成果。"
  - title: "P-GenRM（ICLR 2026 Oral, Top 1%）—— 个性化生成式奖励模型"
    url: "/blog/p-genrm-zh/"
    note: "动态画像评估链与双粒度测试时用户扩展。"
---

<div class="kpi-strip">
  <div class="kpi-card">
    <div class="kpi-value">2022.05</div>
    <div class="kpi-label">Duplex Conversation（KDD 2022）率先在工业界形式化全双工三元架构</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">-50% 延迟</div>
    <div class="kpi-label">阿里智能客服全量在线 A/B 实测，平均响应延迟直接减半</div>
  </div>
  <div class="kpi-card">
    <div class="kpi-value">三大原语</div>
    <div class="kpi-label">用户状态检测、反馈语与语义打断，至今仍是 2026 语音智能体核心能力</div>
  </div>
</div>

2024 至 2026 年，随着 GPT-4o Voice、Moshi、Freeze-Omni、Qwen-Omni、Seeduplex 与 GPT-Live 接连发布，“边听边说”的**全双工语音对话**成为多模态领域最炙手可热的方向之一。

不过，把时间轴拨回 **2022 年 5 月**——在端到端语音大模型爆发整整两年前，我们团队在 [Duplex Conversation (KDD 2022)](https://arxiv.org/abs/2205.15060) 中就已经完整拆解并在电话客服场景规模化落地了全双工交互。回头梳理这四年从模块化系统到原生全模态大模型的技术演进，会发现一个颇有意思的现象：**底层模型范式翻天覆地，但真正决定“像不像真人对话”的三个交互原语几乎从未改变。**

<figure class="blog-figure">
  <img src="{{ '/images/blog/duplex/duplex_evolution.gif' | relative_url }}" alt="2022-2026 全双工口语对话三阶段动态演进图">
  <figcaption><strong>演进速览（GIF）：</strong>从 2022 模块化三元全双工架构，经 2023 语音文本对齐预训练与真实语音基准，走向 2024–2026 原生全模态与双系统全双工语音智能体。</figcaption>
</figure>

---

## 一、为什么传统语音助手总像“对讲机”？单工、半双工与全双工

借用通信工程里的概念，口语对话可分为三种模式（见 KDD 2022 论文双声道波形实测）：

<figure class="blog-figure">
  <div class="figure-triple">
    <div><img src="{{ '/images/blog/duplex/example_1.png' | relative_url }}" alt="单工通信波形"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>(a) 单工：</strong>仅单向播报。</p></div>
    <div><img src="{{ '/images/blog/duplex/example_2.png' | relative_url }}" alt="半双工通信波形"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>(b) 半双工：</strong>说完静默等待，轮流发言。</p></div>
    <div><img src="{{ '/images/blog/duplex/example_3.png' | relative_url }}" alt="全双工双声道实时交互波形"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center"><strong>(c) 全双工：</strong>同步倾听、反馈与打断。</p></div>
  </div>
  <figcaption><strong>图 1（Lin et al., KDD 2022）：</strong>真实人类通话中声道高度重叠。半双工靠死板的静音计时器（VAD Timeout）切句——设短了疯狂抢话，设长了呆滞卡顿。</figcaption>
</figure>

---

## 二、2022 奠基范式：全双工三元子任务与多模态状态机

在 **Duplex Conversation** 中，我们将自然轮次交互拆解为三个紧密耦合的多模态子任务。点击下方交互状态机，查看系统在 **800ms VAD 静音节点**如何毫秒级决策：

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">交互式轮次状态机</div>
      <div class="widget-title">800ms 停顿节点上的四类实时全双工决策</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="switch">轮次切换（Turn-Switch）</button>
      <button class="w-btn" type="button" data-w-tab="keep">继续倾听（Turn-Keep）</button>
      <button class="w-btn" type="button" data-w-tab="hesitate">犹豫反馈（Backchannel）</button>
      <button class="w-btn" type="button" data-w-tab="bargein">语义打断（Barge-In）</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="switch">
    <div class="w-grid-2">
      <div class="w-box"><h4>声学 + 语义信号</h4><p>语调收尾、语义完整（如“帮我查一下那笔退款到账没”）。</p></div>
      <div class="w-box"><h4>系统动作</h4><p><strong>立即触发 End-of-Turn 回复</strong>，跳过传统 3000ms 超时等待，线上平均响应延迟直接降低 <strong>50%</strong>。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="keep">
    <div class="w-grid-2">
      <div class="w-box"><h4>声学 + 语义信号</h4><p>用户说到一半停顿翻找订单号，句法未闭合且语调平直。</p></div>
      <div class="w-box"><h4>系统动作</h4><p><strong>静默保持倾听（Keep）</strong>，把后续语句拼接完整再送入对话引擎，杜绝机器人乱插嘴。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="hesitate">
    <div class="w-grid-2">
      <div class="w-box"><h4>声学 + 语义信号</h4><p>用户出现明显犹豫停顿（“嗯……我看看那个……”），需要确认对方仍在听。</p></div>
      <div class="w-box"><h4>系统动作</h4><p><strong>Backchannel Selection：</strong>插入轻量反馈语（“嗯嗯，您慢慢说”），不抢话权、自然引导用户说完。</p></div>
    </div>
  </div>
  <div class="w-panel" data-w-panel="bargein">
    <div class="w-grid-2">
      <div class="w-box"><h4>机器人播报期间信号</h4><p>收到外部语音触发，但纯能量/时长规则分不清咳嗽、电视杂音与真实插话。</p></div>
      <div class="w-box"><h4>系统动作</h4><p><strong>多模态打断检测：</strong>联合声学与实时语义判断，真实打断毫秒停播，环境噪声与礼貌附和稳稳拒识。</p></div>
    </div>
  </div>
</div>

<figure class="blog-figure">
  <div class="figure-triple">
    <div><img src="{{ '/images/blog/duplex/ability_2.png' | relative_url }}" alt="反馈语交互案例"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center">实时插入自然反馈语</p></div>
    <div><img src="{{ '/images/blog/duplex/ability_6.png' | relative_url }}" alt="犹豫停顿引导案例"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center">识别犹豫并耐心引导</p></div>
    <div><img src="{{ '/images/blog/duplex/ability_4.png' | relative_url }}" alt="语义抗噪打断案例"><p style="font-size:0.78rem;color:#4A525C;margin:6px 0 0;text-align:center">抗噪语义打断识别</p></div>
  </div>
  <figcaption><strong>图 2：</strong>Duplex Conversation（KDD 2022）在真实电话场景落地的三种全双工交互行为。</figcaption>
</figure>

为了在嘈杂电话链路中以极低标注成本提升泛化，我们在论文中提出基于**多模态 Mixup 数据增强的半监督声文融合分类器**（图 3）：

<figure class="blog-figure">
  <div class="figure-pair">
    <img src="{{ '/images/blog/duplex/barge-in-analysis.png' | relative_url }}" alt="纯规则打断检测误报分析">
    <img src="{{ '/images/blog/duplex/model.png' | relative_url }}" alt="半监督多模态数据增强融合架构">
  </div>
  <figcaption><strong>图 3：</strong>左：纯规则打断阈值存在难以消除的误打断盲区；右：利用无标注线上语音流做声文融合与 Mixup 半监督学习。</figcaption>
</figure>

---

## 三、2023 过渡期与 2024–2026 原生全双工大模型的“殊途同归”

2022 之后，行业沿着两条主线持续演进：
1. **2023 声文对齐与真实口语基准：** 级联 ASR 会丢失韵律与停顿线索，因此我们相继提出首个显式时序跨模态对齐的语音文本预训练模型 **SPECTRA**（[ACL 2023](https://arxiv.org/abs/2305.11579)），并开源 249 小时真实人人口语对话基准 **SpokenWOZ**（[NeurIPS 2023](https://arxiv.org/abs/2305.13040)）。
2. **2024–2025 原生语音与全模态大模型：** *Moshi*、*Mini-Omni*、*Freeze-Omni* 推动双声道端到端语音建模；我们团队的 **OpenOmni**（[NeurIPS 2025](https://arxiv.org/abs/2501.04561)）实现跨语言零样本全模态对齐与情感语音合成，**OmniCharacter**（[ACL 2025](https://arxiv.org/abs/2505.20277)）进一步打通语音韵律与角色人设交互。
3. **2026 架构收敛——显式轮次控制与端到端融合：** 实践表明，纯端到端语音大模型在噪声误打断与“边听边深度思考”上仍有瓶颈。2026 年的新浪潮（如即插即用声文轮次检测 *Easy Turn* ICASSP'26、*Seeduplex*、*PersonaPlex* 与 *GPT-Live*“大小脑”架构）再次印证了 **显式多模态轮次控制 + 端到端语音生成** 的工程价值。

<div class="table-wrap">
<table>
  <thead>
    <tr>
      <th>演进阶段</th>
      <th>代表工作</th>
      <th>轮次与打断实现方式</th>
      <th>优势与权衡</th>
    </tr>
  </thead>
  <tbody>
    <tr class="highlight-row">
      <td><strong>2022 · 模块化工业全双工</strong></td>
      <td><strong>Duplex Conversation (KDD 2022)</strong></td>
      <td>声文融合三元子任务（用户状态 + 反馈语 + 语义打断）</td>
      <td>抗噪可控、大规模生产验证（延迟 -50%）；依赖级联 ASR/TTS</td>
    </tr>
    <tr>
      <td><strong>2023 · 声文预训练与基准</strong></td>
      <td><strong>SPECTRA (ACL'23)</strong> · <strong>SpokenWOZ (NeurIPS'23)</strong></td>
      <td>显式时序跨模态对齐 + 249 小时真实口语评测</td>
      <td>保留 ASR 丢失的副语言韵律，建立真实口语评测标准</td>
    </tr>
    <tr>
      <td><strong>2024–2025 · 端到端语音/全模态</strong></td>
      <td>Moshi · Freeze-Omni · <strong>OpenOmni (NeurIPS'25)</strong> · <strong>OmniCharacter (ACL'25)</strong></td>
      <td>并行/交错音频-文本 Token 流隐式轮次建模与情感合成</td>
      <td>极低首包延迟、情感丰富；高质量全双工语料极度稀缺</td>
    </tr>
    <tr>
      <td><strong>2026 · 双系统与可插拔全双工</strong></td>
      <td>Easy Turn (ICASSP'26) · Seeduplex · PersonaPlex · GPT-Live</td>
      <td>快速声文轮次控制器（小脑）+ 深度推理/全模态基座（大脑）</td>
      <td>兼具 2022 显式轮次稳定性与 2025 原生语音表现力</td>
    </tr>
  </tbody>
</table>
</div>

目前我个人的研究重心已转向**开放式强化学习与生成式奖励建模**（如 [P-GenRM](/blog/p-genrm-zh/) 与 [HarnessRL](/blog/harnessrl-zh/)），但回头看 2022 年在电话交互里一点点打磨出来的三元轮次原语，在 2026 年的多模态语音智能体中依然鲜活有效，也是一件很有意思的事。
