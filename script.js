(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Scroll Reveal (safe for initial viewport & tall screens)
     ------------------------------------------------------------------------ */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.98) {
        el.classList.add('is-visible');
      } else {
        io.observe(el);
      }
    });
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* ------------------------------------------------------------------------
     2. Mobile Nav Toggle
     ------------------------------------------------------------------------ */
  const navToggle = document.querySelector('.nav__toggle');
  const navLinks = document.getElementById('nav-menu');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const open = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(open));
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Interactive RAG Benchmark Showcase
     ------------------------------------------------------------------------ */
  const ragData = {
    norag: {
      score: '21.96',
      delta: '对照组基线 · 仅依赖 0.6B 参数记忆',
      tag: '模式：qwen3:0.6b 直接回答（无知识库检索）',
      latency: '2.27 s',
      refusal: '易编造',
      cite: '无来源',
      note: '专业文档细节与参数名覆盖不足，面对库外问题时倾向凭印象作答。'
    },
    base: {
      score: '37.20',
      delta: '较非 RAG +15.24 · 检索增强带来主要提升',
      tag: '模式：qwen3:0.6b + nomic-embed-text + 基础 Prompt',
      latency: '3.17 s',
      refusal: '部分拒答',
      cite: '展示片段',
      note: '向量检索（Top-K=8）叠加关键词补充召回，显著提升文档术语与事实命中率。'
    },
    opt: {
      score: '37.53',
      delta: '较非 RAG +15.57 · 较基础 RAG +0.33（格式与拒答更稳）',
      tag: '模式：qwen3:0.6b + nomic-embed-text + 结构化引用 Prompt',
      latency: '3.23 s',
      refusal: '严格拒答',
      cite: '文件 + chunk_id',
      note: '要求输出“结论 + 分点依据 + 来源”，声明片段不作指令执行；内置双层容错降级与指针原子切换。'
    }
  };

  const ragBtns = document.querySelectorAll('[data-rag-mode]');
  const ragBars = document.querySelectorAll('[data-bar-mode]');
  const ragScore = document.getElementById('rag-score');
  const ragDelta = document.getElementById('rag-delta');
  const ragTag = document.getElementById('rag-mode-tag');
  const ragLatency = document.getElementById('rag-latency');
  const ragRefusal = document.getElementById('rag-refusal');
  const ragCite = document.getElementById('rag-cite');
  const ragNote = document.getElementById('rag-note');

  function setRagMode(mode) {
    const item = ragData[mode];
    if (!item) return;
    ragBtns.forEach((btn) => {
      const active = btn.dataset.ragMode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    ragBars.forEach((bar) => {
      bar.classList.toggle('is-active', bar.dataset.barMode === mode);
    });
    if (ragScore) ragScore.textContent = item.score;
    if (ragDelta) ragDelta.textContent = item.delta;
    if (ragTag) ragTag.textContent = item.tag;
    if (ragLatency) ragLatency.textContent = item.latency;
    if (ragRefusal) ragRefusal.textContent = item.refusal;
    if (ragCite) ragCite.textContent = item.cite;
    if (ragNote) ragNote.textContent = item.note;
  }

  ragBtns.forEach((btn) => {
    btn.addEventListener('click', () => setRagMode(btn.dataset.ragMode));
  });

  /* ------------------------------------------------------------------------
     4. Interactive YOLO26 Comparison Showcase
     ------------------------------------------------------------------------ */
  const yoloData = {
    base: {
      params: '2.57M',
      paramsDiff: 'YOLO26n 原始主干步长卷积基线',
      flops: '6.1',
      flopsDiff: '640×640 输入基线计算量'
    },
    hwd: {
      params: '2.22M',
      paramsDiff: '相比基线 2.57M 降低 13.6%',
      flops: '5.0',
      flopsDiff: '相比基线 6.1 GFLOPs 降低 18.0%'
    }
  };

  const yoloBtns = document.querySelectorAll('[data-yolo-mode]');
  const yoloParams = document.getElementById('yolo-params');
  const yoloParamsDiff = document.getElementById('yolo-params-diff');
  const yoloFlops = document.getElementById('yolo-flops');
  const yoloFlopsDiff = document.getElementById('yolo-flops-diff');

  function setYoloMode(mode) {
    const item = yoloData[mode];
    if (!item) return;
    yoloBtns.forEach((btn) => {
      const active = btn.dataset.yoloMode === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    if (yoloParams) yoloParams.textContent = item.params;
    if (yoloParamsDiff) yoloParamsDiff.textContent = item.paramsDiff;
    if (yoloFlops) {
      yoloFlops.innerHTML = `${item.flops} <span class="metric-unit">GFLOPs</span>`;
    }
    if (yoloFlopsDiff) yoloFlopsDiff.textContent = item.flopsDiff;
  }

  yoloBtns.forEach((btn) => {
    btn.addEventListener('click', () => setYoloMode(btn.dataset.yoloMode));
  });

  /* ------------------------------------------------------------------------
     5. Project Detail Sheet Modal (STAR details on demand)
     ------------------------------------------------------------------------ */
  const projectDetails = {
    rag: {
      meta: '《自然语言处理》课程设计 · 个人独立完成 · 2026.06',
      title: '本地知识库 RAG 问答与对照评测系统',
      chips: ['Python', 'LangChain', 'ChromaDB', 'Ollama · qwen3:0.6b', 'nomic-embed-text', 'Streamlit'],
      star: [
        ['S · 情境', '课程要求围绕 NLP 任务完成从环境搭建到实验评测的全过程；小参数本地模型直接回答专业文档问题时容易知识缺失与编造。'],
        ['T · 任务', '实现一个可在普通 Windows 笔记本离线运行的文档问答系统，并通过对照实验验证 RAG 与 Prompt 优化的实际效果。'],
        ['A · 行动', '支持 MD/TXT/PDF/DOCX（含表格）及 Docsify 站点导入，按中文标点递归切片（500/80），重建时先写带时间戳新目录再切换指针。在向量检索（Top-K=8）外补充英文 token 与汉字二元组关键词匹配并去重，内置检索/生成双层降级。设计结构化引用与库外拒答 Prompt，构建 71 题评测集（61 库内 + 10 越界）并导出 Excel。'],
        ['R · 结果', '三组规则评分均值 21.96 → 37.20 → 37.53（提升主要来自检索增强，Prompt 侧重改善格式与拒答），RAG 平均响应 3.23 s；编写 run.bat 实现环境检查、拉取模型、建库与启动一键复现。']
      ]
    },
    yolo: {
      meta: '人工智能项目实战训练（30 学时）· 2026.05.03 – 05.05',
      title: 'YOLO26 车辆检测训练与车流统计 Demo',
      chips: ['Python', 'PyTorch', 'YOLO26', 'HWD', 'ONNX', 'EigenCAM', 'Gradio'],
      star: [
        ['S · 情境', '在为期 3 天的人工智能项目实战训练中，系统实践目标检测模型的训练、结构修改、可视化与部署演示。'],
        ['T · 任务', '基于公开车辆数据集训练检测模型，尝试主干网络轻量化修改，并搭建可实时演示车流统计的交互界面。'],
        ['A · 行动', '参照讲义将 HWD（Haar 小波下采样）模块注册到 Ultralytics，替换主干 P3/P4/P5 步长卷积；在趋动云 GPU 上基于 2,298 张公开车辆数据集训练 100 Epochs（末 10 轮关闭 Mosaic）并导出 ONNX（opset=12）。改写 EigenCAM 包装类绘制 P3/P4/P5 特征热力图；用 Gradio 实现视频/摄像头检测、类别与阈值过滤及按秒统计导出 Excel，修复 BGR/RGB 通道错位。'],
        ['R · 结果', '参数量由 2.57M 降至 2.22M（-13.6%），计算量由 6.1 降至 5.0 GFLOPs（-18.0%）；跑通完整流程并考核合格结业。']
      ]
    },
    agent: {
      meta: '个人学习项目 · 探索进行中',
      title: 'AI Agent 与 LoRA 指令微调',
      chips: ['Python', 'LangGraph', 'LLaMA-Factory', 'Qwen2.5'],
      star: [
        ['S · 情境', '完成 RAG 课程设计后，围绕“工具调用 Agent”与“轻量化微调”两条常见大模型应用路线展开自学。'],
        ['T · 任务', '理解 ReAct Agent 的状态图工作流与 LoRA 指令微调的基础配置流程，为后续完整项目做准备。'],
        ['A · 行动', '学习 LangGraph 状态图与工具调用机制并跟随官方示例搭建基础流程；学习 LLaMA-Factory 的数据格式与 LoRA 训练配置。'],
        ['R · 进展', '目前处于学习探索阶段，尚未形成可评测的成品指标；下一步计划把已有 RAG 检索封装为 Agent 工具继续实践。']
      ]
    },
    'c-sys': {
      meta: '《程序设计》课程设计 · 个人独立完成 · 2024.01',
      title: '英语成绩管理系统',
      chips: ['C 语言', '单链表', '文件持久化', '多文件模块化'],
      star: [
        ['S · 情境', '大一课程设计要求使用 C 语言实现一个包含教师端和学生端的英语测试与成绩管理系统。'],
        ['T · 任务', '独立完成需求拆解、数据结构设计、模块化编码、功能测试与说明文档编写。'],
        ['A · 行动', '按“菜单交互 / 链表操作 / 文件读写”拆分源文件，使用单链表分别管理学生、题目与教师账号；实现判断题录入、自动评分、按姓名/分数/专业/班级查询、链表选择排序（升序/降序）及账号管理；启动加载 txt 文件、退出写回，删除操作增加二次确认。'],
        ['R · 结果', '实现全部功能并通过课程验收，附操作演示视频与使用说明文档。']
      ]
    }
  };

  const sheet = document.getElementById('project-sheet');
  const sheetMeta = document.getElementById('sheet-meta');
  const sheetTitle = document.getElementById('sheet-title');
  const sheetChips = document.getElementById('sheet-chips');
  const sheetStar = document.getElementById('sheet-star');
  const sheetClose = document.getElementById('sheet-close');
  let lastTrigger = null;

  function openProjectSheet(key, trigger) {
    const data = projectDetails[key];
    if (!data || !sheet) return;
    lastTrigger = trigger || null;
    sheetMeta.textContent = data.meta;
    sheetTitle.textContent = data.title;
    sheetChips.innerHTML = data.chips.map((c) => `<li>${c}</li>`).join('');
    sheetStar.innerHTML = data.star
      .map(
        ([k, v]) =>
          `<div class="sheet__star-row"><dt>${k}</dt><dd>${v}</dd></div>`
      )
      .join('');
    if (typeof sheet.showModal === 'function') {
      sheet.showModal();
    } else {
      sheet.setAttribute('open', '');
    }
  }

  function closeProjectSheet() {
    if (!sheet) return;
    if (typeof sheet.close === 'function') {
      sheet.close();
    } else {
      sheet.removeAttribute('open');
    }
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll('[data-project]').forEach((btn) => {
    btn.addEventListener('click', () => openProjectSheet(btn.dataset.project, btn));
  });

  if (sheetClose) {
    sheetClose.addEventListener('click', closeProjectSheet);
  }

  if (sheet) {
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet) closeProjectSheet();
    });
    sheet.addEventListener('cancel', () => {
      if (lastTrigger) setTimeout(() => lastTrigger.focus(), 0);
    });
  }

  /* ------------------------------------------------------------------------
     6. Copy Email Interaction
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyStatus = document.getElementById('copy-status');
  if (copyBtn && copyStatus) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || '';
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const ta = document.createElement('textarea');
          ta.value = email;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        copyStatus.textContent = '已复制';
        copyStatus.classList.add('is-copied');
        setTimeout(() => {
          copyStatus.textContent = '点击复制';
          copyStatus.classList.remove('is-copied');
        }, 2000);
      } catch {
        copyStatus.textContent = '请手动复制';
      }
    });
  }
})();
