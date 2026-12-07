/**
 * 潘鸣曦个人作品集 · 数据配置文件（panmingxi.cn）
 * ============================================================================
 * 所有个人资料、精选作品、履历、技能与联系方式均集中在此文件维护。
 * 采用挂载至 window.PORTFOLIO_DATA 的纯原生结构，兼容 file:// 本地预览与 Cloudflare Pages。
 *
 * // TODO 个人真实信息替换清单（上线前请逐项核对）：
 * 1. [个人头像] profile.avatar -> 将真实头像放入 assets/images/ 并更新路径（如 ./assets/images/avatar.jpg）
 * 2. [个人简历] profile.resumeUrl -> 将真实 PDF 简历命名为 resume.pdf 放入 assets/resume/（无文件时也可先置空 "" 隐藏按钮）
 * 3. [所在城市与状态] profile.city / profile.badgeText -> 替换为当前真实所在城市与求职/合作状态
 * 4. [作品集条目] works -> 替换为真实项目封面图、年份、项目简介、Case Study 详情与线上演示地址（demoUrl 留空则仅展示「查看详情」）
 * 5. [教育与工作履历] timeline -> 替换为真实学校名称、专业学历及曾任职/合作机构名称与时间段
 * 6. [邮箱地址] contact.emailUser / contact.emailDomain -> 替换为你的真实收件邮箱（拆分为用户名与域名以降低爬虫抓取）
 * 7. [社交平台入口] contact.socials -> 核对 GitHub 地址，按需填写小红书 / B站 / 微信号等（url 或 copyText 留空时页面自动隐藏）
 * ============================================================================
 */
(function (global) {
  "use strict";

  global.PORTFOLIO_DATA = {
    meta: {
      brandName: "潘鸣曦",
      brandDomain: "panmingxi.cn",
      siteTitle: "潘鸣曦 | 交互设计师 · 创意前端与视觉创作者 · panmingxi.cn",
      siteDescription:
        "潘鸣曦（Pan Mingxi）的个人数字工作室与作品集，聚焦交互设计、创意前端动效与数字视觉表达。",
      copyrightYear: "2026"
    },

    profile: {
      name: "潘鸣曦",
      nameEn: "Pan Mingxi",
      // TODO: 替换为当前真实状态（例如：2026 届求职中 / 开放创意与全职合作）
      badgeText: "2026 · 开放交互设计与创意前端合作",
      role: "交互设计师 / 创意前端与视觉创作者",
      bio: "专注于克制的版式秩序、数字美术表达与轻量化 Web 互动体验。习惯在设计草图与原生代码之间直接往返，将视觉概念落为可真实触摸与游玩的网页作品。",
      // TODO: 替换为你的真实所在城市
      city: "中国 · 上海",
      focus: "交互体验 · 创意前端 · 视觉美术",
      // TODO: 替换为真实头像图片路径（如 ./assets/images/avatar.jpg）
      avatar: "./assets/images/avatar.svg",
      avatarAlt: "潘鸣曦个人形象图",
      // TODO: 将 PDF 简历放入 ./assets/resume/resume.pdf，或修改为真实路径（留空 "" 时自动隐藏下载按钮）
      resumeUrl: "./assets/resume/resume.pdf",
      resumeFilename: "潘鸣曦-个人简历.pdf",
      stats: [
        { label: "创作重心", value: "Design × Code" },
        { label: "交付标准", value: "零冗余 · 60fps" }
      ]
    },

    categories: [
      { id: "all", label: "全部" },
      { id: "visual", label: "视觉与美术" },
      { id: "game", label: "HTML5 互动" },
      { id: "project", label: "综合项目" }
    ],

    // TODO: 替换为你的真实作品列表；tags 建议保留最多 3 个；demoUrl 留空时卡片仅显示「查看详情」
    works: [
      {
        id: "ink-horizon",
        index: "01",
        category: "visual",
        categoryLabel: "视觉与美术",
        year: "2026",
        title: "墨韵视界 · 数字界面与视觉概念",
        summary: "以低饱和东方意境与现代网格系统构建系列数字视觉稿，平衡长阅读舒适度与暗色界面层次。",
        cover: "./assets/images/cover-1.svg",
        coverAlt: "墨韵视界数字界面与视觉概念封面",
        tags: ["视觉系统", "版式栅格", "Figma / PS"],
        type: "visual",
        demoUrl: "",
        demoLabel: "",
        caseStudy: {
          overview:
            "面向数字内容展示与桌面端阅读场景的视觉语言企划。通过克制的灰阶层级、留白节奏与微弱冷暖点缀，建立安静而有秩序感的屏上阅读氛围。",
          roleAndApproach:
            "独立负责视觉方向定调、色彩 Token 规范建立与核心页面概念设计。前期利用情绪板与网格比例测试收束视觉噪音，中后期沉淀为一套可跨深浅主题迁移的组件与字体尺度标准。",
          highlights: [
            "建立 4 级灰阶与单点强调色系统，确保暗色模式下的对比度与长时间阅读舒适度",
            "通过大标题紧字距与等宽辅助标签的对比，强化信息扫描效率与编辑质感",
            "输出完整的响应式栅格断点规范，覆盖桌面宽屏与移动端单手浏览场景"
          ]
        }
      },
      {
        id: "stardust-drift",
        index: "02",
        category: "game",
        categoryLabel: "HTML5 互动",
        year: "2026",
        title: "星尘跃迁 · Canvas 极简躲避小游戏",
        summary: "纯原生 HTML5 Canvas 2D 构建的轻量化躲避拾取游戏，支持鼠标、触控与键盘三端无缝操控。",
        cover: "./assets/images/cover-2.svg",
        coverAlt: "星尘跃迁 HTML5 Canvas 互动小游戏封面",
        tags: ["HTML5 Canvas", "原生 JS", "粒子动效"],
        type: "game",
        demoUrl: "./games/demo1/index.html",
        demoLabel: "在线试玩",
        caseStudy: {
          overview:
            "一款无需任何第三方引擎即可在浏览器中秒开的极简互动小品。玩家操纵几何飞行器在微光网格空间中穿行，拾取星尘能量并躲避随得分递增的陨石轨迹。",
          roleAndApproach:
            "独自完成机制原型设计、视觉反馈调优与全部 Canvas 渲染逻辑编写。重点打磨指针跟随的阻尼手感，以及碰撞瞬间的粒子爆发反馈，让极简几何也能传达清晰的节奏张力。",
          highlights: [
            "零依赖原生 requestAnimationFrame 渲染循环，配合惯性插值实现顺滑的指针与触控跟随",
            "基于当前得分动态调节生成频率与飞行速度曲线，兼顾上手友好度与中后期挑战感",
            "支持本地 localStorage 最高分持久化记录，并同时兼容鼠标、触屏滑动与 WASD/方向键"
          ]
        }
      },
      {
        id: "studio-architecture",
        index: "03",
        category: "project",
        categoryLabel: "综合项目",
        year: "2025",
        title: "极简数字工作室 · 个人空间架构",
        summary: "从信息架构、双主题色彩系统到零构建前端落地的个人站点工程，兼顾离线预览与边缘部署。",
        cover: "./assets/images/cover-3.svg",
        coverAlt: "极简数字工作室个人空间架构封面",
        tags: ["信息架构", "Vanilla JS", "Cloudflare Pages"],
        type: "project",
        demoUrl: "",
        demoLabel: "",
        caseStudy: {
          overview:
            "为设计师与创意前端角色量身打造的轻量级个人展示空间。摒弃重型框架与构建流水线，追求极快的首次渲染速度、清晰的案例叙事结构与长期可维护的静态工程规范。",
          roleAndApproach:
            "负责全站信息架构梳理、数据与视图解耦设计、双主题 CSS Token 体系以及无障碍交互实现。将内容配置完全抽离至单一数据层，使作品增补与文案迭代可在分钟级完成。",
          highlights: [
            "采用数据与模板分离的原生架构，支持本地 file:// 双击即开与 Cloudflare Pages 零配置托管",
            "内置跟随系统偏好的深浅双主题切换与 Hero 实时交互微光画布，并遵循 reduced-motion 降级",
            "Case Study 弹窗支持键盘方向键切换、ESC 关闭与滚动锁保护，兼顾桌面端与移动端体验"
          ]
        }
      },
      {
        id: "light-narrative",
        index: "04",
        category: "visual",
        categoryLabel: "视觉与美术",
        year: "2025",
        title: "光影叙事 · 动态分镜与视差实验",
        summary: "融合角色剪影、场景气氛图与多层景深视差的概念企划，探索静帧插画向网页叙事的转译。",
        cover: "./assets/images/cover-4.svg",
        coverAlt: "光影叙事动态分镜与视差实验封面",
        tags: ["概念美术", "分镜叙事", "视差动效"],
        type: "visual",
        demoUrl: "",
        demoLabel: "",
        caseStudy: {
          overview:
            "一项围绕「静态画作如何在网页中呼吸」展开的跨媒介实验。尝试将传统单幅概念气氛图拆解为独立景深图层，在不破坏画面安静感的前提下引入微弱的空间纵深。",
          roleAndApproach:
            "负责角色剪影设定、分镜构图规划以及前景/中景/光效层拆解规范的制定。通过控制各图层的位移系数与透明过渡曲线，让观者的视线移动自然触发叙事节奏变化。",
          highlights: [
            "使用低饱和紫靛与冷雾灰阶塑造戏剧性光影，突出人物剪影与空间情绪张力",
            "将整幅插画标准化拆分为 4 层透明矢量与光晕遮罩，实现极低资源开销的视差互动",
            "沉淀从概念草图到 SVG/Web 图层输出的工作流，缩短美术资产进入前端交互的链路"
          ]
        }
      }
    ],

    // TODO: 替换为你的真实教育背景、实习或项目经历（按时间倒序排列）
    timeline: [
      {
        period: "2025.06 — 至今",
        title: "独立交互设计与创意前端实践",
        org: "独立工作室 · panmingxi.cn",
        detail:
          "主导多个网页互动小游戏、数字视觉概念页与轻量级静态站点的设计落地，打通从视觉定调、动效原型到原生前端代码交付的完整链路。"
      },
      {
        period: "2024.03 — 2025.05",
        title: "视觉交互与前端体验设计",
        org: "合作设计工作室 · 数字产品组",
        detail:
          "参与品牌数字展示与互动活动页的视觉规范制定、核心微交互原型制作及多终端响应式适配，协助团队优化首屏质感与交互流畅度。"
      },
      {
        period: "2021.09 — 2025.06",
        title: "数字媒体与交互设计方向 · 本科",
        org: "高等院校 · 数字媒体相关院系",
        detail:
          "系统研习平面构成、版式网格、交互原型设计、图形学基础与 Web 前端开发，多次主导跨学科数字艺术与互动体验作品创作。"
      }
    ],

    skills: {
      // 核心能力：以卡片方式呈现设计×技术融合优势
      coreCapabilities: [
        {
          title: "界面与视觉系统设计",
          description: "建立克制、有呼吸感的版式栅格、色彩 Token 与数字概念美术风格，兼顾阅读秩序与品牌辨识度。"
        },
        {
          title: "创意前端与微交互实现",
          description: "擅长用原生 HTML5 / CSS3 / Canvas 2D 与流畅的物理缓动，将静态设计稿还原为 60fps 可交互体验。"
        },
        {
          title: "从概念到上线的独立交付",
          description: "具备独立梳理信息架构、拆分工程模块、优化加载性能与完成边缘静态托管的全链路落地能力。"
        }
      ],
      // 常用工具与技术栈：分组标签展示
      toolkitGroups: [
        {
          title: "设计与视觉工具",
          items: ["Figma", "Photoshop", "Illustrator", "版式与栅格系统", "概念分镜与构图"]
        },
        {
          title: "前端与互动技术",
          items: ["HTML5 / 语义化", "CSS3 / 自适应布局", "原生 JavaScript", "Canvas 2D 动效", "SVG 矢量图形"]
        },
        {
          title: "工程流与协作部署",
          items: ["Git / GitHub", "Cloudflare Pages", "Web 性能与无障碍优化", "AI 辅助创意工作流"]
        }
      ]
    },

    contact: {
      heading: "保持联系",
      description:
        "欢迎交互设计、创意前端相关的工作机会，或数字艺术与网页互动项目的跨界交流。",
      // TODO: 替换为你的真实邮箱（拆分为 @ 前的用户名与 @ 后的域名）
      emailUser: "contact",
      emailDomain: "panmingxi.cn",
      // TODO: 补充你的真实社交或作品平台链接；url 与 copyText 均为空的项会自动隐藏
      socials: [
        {
          id: "github",
          label: "GitHub",
          handle: "@mingleomessi-rgb",
          url: "https://github.com/mingleomessi-rgb",
          copyText: ""
        },
        {
          id: "xiaohongshu",
          label: "小红书",
          handle: "",
          // TODO: 填写你的小红书主页链接后自动展示
          url: "",
          copyText: ""
        },
        {
          id: "bilibili",
          label: "Bilibili",
          handle: "",
          // TODO: 填写你的 B 站空间链接后自动展示
          url: "",
          copyText: ""
        },
        {
          id: "wechat",
          label: "微信",
          handle: "",
          url: "",
          // TODO: 填写微信号后，页面将自动展示并支持点击一键复制
          copyText: ""
        }
      ]
    }
  };
})(window);
