(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Scroll Reveal (only below-the-fold items start hidden; zero FOIC)
     ------------------------------------------------------------------------ */
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal--pending');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );
    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top >= window.innerHeight * 0.98) {
        el.classList.add('reveal--pending');
        io.observe(el);
      }
    });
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
     3. Showcase Stage View Switchers (RAG & YOLO)
     ------------------------------------------------------------------------ */
  function initViewTabs(btnAttr, panelAttr) {
    const btns = document.querySelectorAll(`[${btnAttr}]`);
    const panels = document.querySelectorAll(`[${panelAttr}]`);
    if (!btns.length || !panels.length) return;

    function select(key) {
      btns.forEach((btn) => {
        const active = btn.getAttribute(btnAttr) === key;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      panels.forEach((panel) => {
        panel.hidden = panel.getAttribute(panelAttr) !== key;
      });
    }

    btns.forEach((btn) => {
      btn.addEventListener('click', () => select(btn.getAttribute(btnAttr)));
    });
  }

  initViewTabs('data-rag-view', 'data-rag-panel');
  initViewTabs('data-yolo-view', 'data-yolo-panel');

  /* ------------------------------------------------------------------------
     4. Interactive RAG 71-Question Benchmark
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
      note: '要求输出“结论 + 分点依据 + 来源”，声明片段不作指令执行；内置双层容错降级与时间戳指针原子切换。'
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
     5. Interactive YOLO26 Baseline vs HWD Comparison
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
     6. Honors Category Filter
     ------------------------------------------------------------------------ */
  const honorBtns = document.querySelectorAll('[data-honor-filter]');
  const honorItems = document.querySelectorAll('#honors-list li');

  function filterHonors(cat) {
    honorBtns.forEach((btn) => {
      const active = btn.dataset.honorFilter === cat;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    let lastVisible = null;
    honorItems.forEach((li) => {
      li.classList.remove('is-last-visible');
      const show = cat === 'all' || li.dataset.cat === cat;
      li.hidden = !show;
      if (show) lastVisible = li;
    });
    if (lastVisible) lastVisible.classList.add('is-last-visible');
  }

  honorBtns.forEach((btn) => {
    btn.addEventListener('click', () => filterHonors(btn.dataset.honorFilter));
  });

  /* ------------------------------------------------------------------------
     7. Project Detail Sheet Modal (Structured Chinese labels, no S/T/A/R)
     ------------------------------------------------------------------------ */
  const projectDetails = {
    rag: {
      meta: '自然语言处理实践 · 个人独立完成 · 2026.06',
      title: 'RAG 智能增强检索应用',
      chips: ['Python', 'LangChain', 'ChromaDB', 'Ollama · qwen3:0.6b', 'nomic-embed-text', 'Streamlit'],
      rows: [
        ['背景', '面向专业技术文档问答场景，轻量化本地模型在无外部知识辅助时容易出现术语遗漏与事实编造。'],
        ['目标', '搭建一套可在普通笔记本离线运行的文档问答与引用溯源系统，并通过对照评测量化检索与 Prompt 的实际增益。'],
        ['实现', '支持 MD/TXT/PDF/DOCX（含表格）及 Docsify 站点导入，按中文标点递归切分（500/80），建库采用时间戳新目录加指针原子切换。在向量检索（Top-K=8）外补充英文 token 与汉字二元组关键词召回并去重，设计双层容错降级与结构化引用/库外拒答 Prompt。'],
        ['成果', '完成 Streamlit 交互界面与 71 题对照评测（61 库内 + 10 越界），平均综合得分由 21.96 提升至 37.20（基础 RAG）与 37.53（优化 RAG），平均响应 3.23 s，支持一键启动复现。']
      ]
    },
    yolo: {
      meta: '人工智能项目实战 · 30 学时考核结业 · 2026.05',
      title: 'YOLO26 车流视觉分析系统',
      chips: ['Python', 'PyTorch', 'YOLO26', 'HWD', 'ONNX', 'EigenCAM', 'Gradio'],
      rows: [
        ['背景', '围绕道路车辆检测与实时车流统计需求，系统实践目标检测模型的结构修改、训练导出与可视化交付。'],
        ['目标', '在保持检测实用性的前提下压缩主干网络计算开销，并构建支持视频流分析与报表导出的交互界面。'],
        ['实现', '将 HWD（Haar 小波下采样）模块注册到 Ultralytics 替换主干 P3/P4/P5 步长卷积；基于 2,298 张公开车辆数据集在云端 GPU 训练 100 Epochs（末 10 轮关闭 Mosaic）并导出 ONNX（opset=12）。改写 EigenCAM 包装类绘制特征热力图；用 Gradio 实现视频/摄像头检测、类别与阈值筛选及按秒统计导出 Excel，修复 BGR/RGB 通道错位。'],
        ['成果', '参数量由 2.57M 降至 2.22M（-13.6%），计算量由 6.1 降至 5.0 GFLOPs（-18.0%），完整跑通训练、解释可视化与实时车流统计演示。']
      ]
    },
    harmony: {
      meta: '跨端应用开发实践 · 华为鸿蒙高级认证 · 2026.07',
      title: 'HarmonyOS 应用开发实践',
      chips: ['TypeScript', 'ArkTS', 'ArkUI', 'DevEco Studio', 'HarmonyOS'],
      rows: [
        ['背景', '在 AI 与算法学习之外，拓展移动端与跨端工程能力，理解声明式 UI 与原生应用生命周期。'],
        ['目标', '掌握 DevEco Studio 工程结构、ArkTS 语法与 ArkUI 组件布局，独立完成多页面应用开发并通过官方考核。'],
        ['实现', '基于 ArkTS 与 ArkUI 独立完成 3 个核心页面的状态管理、组件布局与交互业务逻辑，完成模拟器联调与规范化代码整理。'],
        ['成果', '顺利通过华为开发者学堂考核，依次取得 HarmonyOS 应用开发者初级认证与高级认证（2026.07 颁发）。']
      ]
    },
    cpp: {
      meta: '数据结构与程序设计实践 · 个人独立完成',
      title: '数据管理与高效排序系统',
      chips: ['C / C++', '单链表', '归并排序', '选择排序', '文件持久化'],
      rows: [
        ['背景', '结合数据结构与程序设计课程实践，面向多角色成绩记录与批量数据查询排序场景展开底层编码训练。'],
        ['目标', '不依赖外部数据库，独立设计清晰的链表存储结构、高效排序算法与持久化读写模块。'],
        ['实现', '按菜单交互、链表操作、文件读写拆分多文件结构，分别管理学生、题目与教师账号；实现自动评分、多条件查询、链表选择排序与归并排序（分治合并），启动加载本地文件、退出写回并为删除操作增加二次确认。'],
        ['成果', '完整通过课程功能验收，配套操作演示视频与使用说明文档，为后续算法竞赛与系统工程打下扎实基础。']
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
    sheetStar.innerHTML = data.rows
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
     8. Copy Email Interaction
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

  /* ------------------------------------------------------------------------
     9. Floating Back-to-Top Button
     ------------------------------------------------------------------------ */
  const backTopBtn = document.getElementById('back-top-btn');
  if (backTopBtn) {
    backTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReduced ? 'auto' : 'smooth'
      });
    });
  }
})();
