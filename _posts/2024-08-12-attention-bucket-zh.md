---
layout: post
featured: false
category_key: rl
category_label: "强化学习"
title: "Attention Buckets：工具说明换个位置，模型为什么就用错了？"
seo_title: "Attention Buckets：工具说明换个位置，模型为什么就用错了？"
subtitle: "工具要求填分钟，模型却照抄了小时数。先别重写提示词，试试把说明单位的那一行换个位置。"
card_summary: "工具要求填分钟，模型却照抄了小时数。先别重写提示词，试试把说明单位的那一行换个位置。"
date: 2024-08-12 08:55:00 +0800
last_modified_at: 2026-12-26 11:29:03 +0800
permalink: /blog/attention-bucket-zh/
lang: zh-Hans
lang_label: "简体中文"
venue: "ACL 2024"
read_time: "约 6 分钟"
math: false
cover: /images/blog/attention-bucket/cover.jpg
cover_alt: "同心黄铜与蓝钢光学环带将波浪状入射光束汇聚为均匀平行的金色射线"
description: "看一个把小时填进分钟参数的例子。Attention Buckets 在推理时组合多组 RoPE 位置编码，检查长上下文检索与 ToolBench 工具调用的变化。"
keywords: ["Attention Buckets", "RoPE", "旋转位置编码", "工具调用", "ToolBench", "上下文感知", "RAG", "大模型推理", "ACL 2024", "林廷恩"]
tags: ["工具调用", "长上下文", "注意力机制", "ACL 2024"]
publication: attention-bucket
translations:
  - label: "English"
    lang: "en"
    url: "/blog/attention-bucket/"
  - label: "简体中文"
    lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - label: "繁體中文"
    lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
hreflangs:
  - lang: "en"
    url: "/blog/attention-bucket/"
  - lang: "zh-Hans"
    url: "/blog/attention-bucket-zh/"
  - lang: "zh-Hant"
    url: "/blog/attention-bucket-zh-tw/"
  - lang: "x-default"
    url: "/blog/attention-bucket/"
faqs:
  - q: "这种方法能把最大输入长度变长吗？"
    a: "这些实验关注模型能否用好已经放进输入的线索。要验证能否扩展上下文窗口，还需要另外设计测试。"
  - q: "只挑一个好基数够用吗？"
    a: "有时可以。Natural Questions 的十篇文档实验中，单独用 20,000 这个基数就达到 50.28% 正确率，表 7 中表现最好的七基数组合为 50.31%。"
related_links:
  - title: "STRIDE（NeurIPS 2026）"
    url: "/blog/stride-zh/"
    note: "让验证器指出解题时该从哪一步重试。"
  - title: "HarnessRL（ICLR 2027）"
    url: "/blog/harnessrl-zh/"
    note: "当模型进步时，如何调整它接下来练习的题目？"
  - title: "MuEdit（NeurIPS 2026）"
    url: "/blog/muedit-zh/"
    note: "调整模型编辑的顺序，哪些知识能保留下来？"
---

「帮我订两小时的会议室。」助手选对了工具，给时长参数填了 **2**。工具说明里有一句「时长单位为分钟」。人还没坐齐，预约就结束了。

这是个假设的例子。单位写在说明里，小时换算成分钟也不难。我会先把写明单位的那行字挪几个位置。如果模型一会儿填 2，一会儿填 120，就值得检查它会不会因为信息放的位置不同，漏掉关键条件。

## 题目不变，只移动线索

在这篇 [ACL 论文](https://aclanthology.org/2024.acl-long.601/)里，我们把问题简化成查表。给模型一串随机编号和对应的值，指定一个编号，让它查出对应的值。随机编号让模型很难靠记忆答题。再用填充符把两次输入的总长度对齐，就能单独改变目标所在的位置。

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/intro.png' | relative_url }}" alt="JSON UUID 键值检索任务示例、Llama-2-7B 随目标位置剧烈波动的检索准确率以及 RoPE 振荡注意力波形">
  <figcaption>中图是目标放在不同位置时的检索正确率，右图是简化计算得到的 RoPE 曲线。先根据右图选测试位置，再检查模型实际能查到什么。</figcaption>
</figure>

为什么挨得很近的两个位置，效果会有差别？许多语言模型用**旋转位置编码（RoPE）**表示位置。在比较查询向量和键向量之前，模型把坐标两两配对，按不同速度旋转。两个词元隔得越远，各组坐标就会积累不同的角度差。在某些距离上，各组的贡献相互加强，换个距离却可能部分抵消。

为了单独观察位置的影响，我们把查询和键向量的分量都设成 1，推导出一条简化曲线。真实注意力还受输入内容影响。这条曲线给我们提供了值得测试的位置。

我们把目标从靠近输入中间的一个波峰移到附近的波谷。放入 50 对编号和值，RoPE 基数设为默认的 10,000 时，检索正确率从 **47.6% 降到 44.0%**。把基数换成 20,000，两个位置分别是 **82.6% 和 80.4%**。可当输入只有 40 对时，表现最好的又是 15,000。真实请求长短不一，该选哪一个？

## 同一段输入，用几种方式表示距离

**Attention Buckets** 让同一套权重同时读几遍相同的输入。每一路使用不同的 RoPE 基数，改变坐标旋转的速度。各路看到的已生成内容完全一样，对下一个词元的预测却可能不同。

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/architecture.png' | relative_url }}" alt="标准单基数 Transformer 解码与 Attention Buckets 多 RoPE 基数并行推理加权融合架构对比">
  <figcaption>沿右侧几路箭头找到预测合并的位置。每一步只选出一个词元，再把它加到每一路的输入末尾。</figcaption>
</figure>

为了方便计算，假设下一步只有两个候选，2 和 120，各占一个词元。第一路给 2 的概率是 60%，给 120 的概率是 40%。第二路分别给了 10% 和 90%。

取出各路最高概率 0.60 和 0.90，对这两个数做 softmax，得到的权重约为 43% 和 57%。按权重合并，**120** 的概率约为 **69%**。实际解码时，每一步都会对整个词表做这样的合并。

基数也有挑选方法。从训练时用的基数出发，再找一组新设置，让它的波峰尽量靠近已有设置的波谷。ToolBench 实验最后选了六个基数，最小 10,000，最大 25,000。

<figure class="blog-figure">
  <img src="{{ '/images/blog/attention-bucket/base_selection.png' | relative_url }}" alt="互补 RoPE 基数搜索将候选波峰对齐已有波谷的示意图，以及六个搜索基数的堆叠注意力波形">
  <figcaption>在多条曲线上选定同一个横坐标，竖着看。某一行的波谷，可能靠近另一行的波峰。搜索基数时就希望多找到这样的组合。</figcaption>
</figure>

## 真正办成的事多了吗？

在 ToolBench 上，固定 7B 的 ToolLlama 模型、搜索方式和 API 检索器，加入 Attention Buckets 后，**任务通过率从 67.3% 升到 71.3%**。通过率统计用户要求有没有完成。另一个指标「胜率」则请评审把解法和 ChatGPT-ReAct 的回答放在一起比较。这里的 71.5% 胜率只针对这个比较对象。

<div class="distill-widget" data-widget>
  <div class="widget-header">
    <div>
      <div class="widget-eyebrow">工具调用与检索</div>
      <div class="widget-title">在相同测试条件下比较</div>
    </div>
    <div class="widget-controls">
      <button class="w-btn active" type="button" data-w-tab="tb">ToolBench · 通过率</button>
      <button class="w-btn" type="button" data-w-tab="inf">解码方法</button>
      <button class="w-btn" type="button" data-w-tab="ta">ToolAlpaca</button>
      <button class="w-btn" type="button" data-w-tab="rag">十篇文档</button>
    </div>
  </div>
  <div class="w-panel active" data-w-panel="tb">
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT</span><strong>66.7%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:66.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT + AB</span><strong>68.0%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever</span><strong>67.3%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever + AB</span><strong>71.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:71.3%"></div></div></div>
    <p>AB 指 Attention Buckets。带检索器时，另一个指标，即与 ChatGPT-ReAct 比较的胜率，从 63.1% 升到 71.5%。</p>
  </div>
  <div class="w-panel" data-w-panel="inf">
    <div class="bar-row"><div class="bar-meta"><span>ToolLlama · DFSDT-Retriever</span><strong>67.3%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>先平均曲线</span><strong>56.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:56%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Attention Sorting</span><strong>67.8%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:67.8%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Universal Self-Consistency</span><strong>68.1%</strong></div><div class="bar-track"><div class="bar-val sage" style="width:68.1%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Attention Buckets</span><strong>71.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:71.3%"></div></div></div>
    <p>在相同检索器下的 ToolBench 通过率。Universal Self-Consistency 先生成多份完整回答，再从中选择一份。</p>
  </div>
  <div class="w-panel" data-w-panel="ta">
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 7B</span><strong>60.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:60%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 7B + AB</span><strong>65.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:65%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 13B</span><strong>70.0%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:70%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>ToolAlpaca 13B + AB</span><strong>74.0%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:74%"></div></div></div>
    <p>附录 E 的模拟工具环境，图中采用整体成绩。</p>
  </div>
  <div class="w-panel" data-w-panel="rag">
    <div class="bar-row"><div class="bar-meta"><span>Natural Questions · Llama 2 7B</span><strong>48.5%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:48.5%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>Natural Questions · + AB</span><strong>50.3%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:50.3%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WebQA · Llama 2 7B</span><strong>51.7%</strong></div><div class="bar-track"><div class="bar-val muted" style="width:51.7%"></div></div></div>
    <div class="bar-row"><div class="bar-meta"><span>WebQA · + AB</span><strong>53.1%</strong></div><div class="bar-track"><div class="bar-val warm" style="width:53.1%"></div></div></div>
    <p>每题提供十篇检索到的文档，回答正确率分别提高了 1.8 和 1.4 个百分点。</p>
  </div>
</div>

[论文表 3](https://aclanthology.org/2024.acl-long.601.pdf#page=8) 有一组很有用的对照。先把位置曲线平均，再让模型只跑一次，通过率降到了 56.0%。让模型分别读完，再合并预测，在这次实验中差别很大。

## 什么时候值得多算几遍？

模型权重保持不变，多路计算仍然要占用显存和算力。模型也会很有把握地犯错。假如每一路都认定工具要填小时，平均之后照样会错。

回到会议室助手，我会先做位置测试，记录实际订了多久，统计单位出错的频率。然后给多路解码找个便宜得多的对照组，直接把单位写进参数名，比如 `duration_minutes`。如果换了许多工具，都反复出现这种位置敏感性，多付一笔推理成本才更有说服力。
