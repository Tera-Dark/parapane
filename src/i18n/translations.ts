import type { CoatingId, InspectorTab, Locale, SceneId, TemplateId } from '../types/card';

export interface Translations {
  appTagline: string;
  scenes: Record<SceneId, string>;
  tabs: Record<InspectorTab, string>;
  templates: Record<TemplateId, { name: string; desc: string }>;
  coatings: Record<CoatingId, { name: string; code: string; desc: string }>;
  actions: {
    explode: string;
    explodeActive: string;
    pureMode: string;
    pureModeTooltip: string;
    pureModeNotice: string;
    exitPureMode: string;
    copyShareLink: string;
    resetView: string;
    fullscreen: string;
    exitFullscreen: string;
    undo: string;
    redo: string;
    export: string;
    quickPng: string;
    quickPngTooltip: string;
    importProject: string;
    saveProject: string;
    batchImport: string;
    upload: string;
    replace: string;
    clear: string;
    show: string;
    hide: string;
    resetLayer: string;
    fillTemplateCopy: string;
    close: string;
    library: string;
    showcase: string;
    quickSave: string;
    saveToVault: string;
  };
  showcase: {
    title: string;
    subtitle: string;
    explodeToggle: string;
    collapseToggle: string;
    pureToggle: string;
    loadIntoStudio: string;
    hoverHint: string;
    tabAiGirls: string;
    tabPhoto25d: string;
  };
  layers: {
    samplePacksTitle: string;
    samplePacksHint: string;
    photo25dTitle: string;
    photo25dHint: string;
    dropHint: string;
    customNameLabel: string;
    customNamePlaceholder: string;
    l1Name: string;
    l1Sub: string;
    l2Name: string;
    l2Sub: string;
    l3Name: string;
    l3Sub: string;
    l4Name: string;
    l4Sub: string;
    alphaMode: string;
    alphaFlood: string;
    alphaLuma: string;
    alphaNone: string;
    tolerance: string;
    feather: string;
    edgeChoke: string;
    moveUp: string;
    moveDown: string;
    blend: string;
    blendNormal: string;
    blendMultiply: string;
    blendScreen: string;
    blendOverlay: string;
    scale: string;
    offsetX: string;
    offsetY: string;
    rotation: string;
    opacity: string;
    zOffset: string;
    zTagL1: string;
    zTagL2: string;
    zTagL3: string;
    zTagL4: string;
    zTagL5: string;
  };
  customSvg: {
    title: string;
    subtitle: string;
    activeBadge: string;
    loadTemplateCode: string;
    resetBuiltIn: string;
    behindLabel: string;
    frontLabel: string;
    uploadSvg: string;
    placeholder: string;
  };
  copy: {
    title: string;
    subtitle: string;
    quote: string;
    tag: string;
    stamp: string;
    accentColor: string;
    customColor: string;
  };
  craft: {
    aspectRatio: string;
    wallpaperRatiosLabel: string;
    ratioPhone209Tag: string;
    ratioPhone195Tag: string;
    ratioPhone169Tag: string;
    ratioDesktop169Tag: string;
    ratioDesktop1610Tag: string;
    ratioDesktop219Tag: string;
    wallpaperWorkflowTitle: string;
    wallpaperWorkflowDesc: string;
    safeZoneBtn: string;
    fitCoverBtn: string;
    openWallpaperExportBtn: string;
    customRatio: string;
    customWidthMm: string;
    customHeightMm: string;
    depth: string;
    radius: string;
    borderThick: string;
    punchHole: string;
    grommetSilver: string;
    grommetGold: string;
    gyroscope: string;
    fxTitle: string;
    fxOptions: {
      none: string;
      fairy_motes: string;
      stars: string;
      embers: string;
      rain: string;
    };
    livingMotion: string;
    shortcutsTitle: string;
    shortcutsHint: string;
  };
  library: {
    title: string;
    subtitle: string;
    cardsTab: string;
    assetsTab: string;
    currentCanvas: string;
    untitledCard: string;
    newBlankCard: string;
    saveCurrentCard: string;
    updateCurrentCard: string;
    saveAsCopy: string;
    searchCardsPlaceholder: string;
    searchAssetsPlaceholder: string;
    emptyCardsTitle: string;
    emptyCardsDesc: string;
    editingBadge: string;
    openCard: string;
    renameCard: string;
    confirmRename: string;
    duplicateCard: string;
    exportCardJson: string;
    deleteCard: string;
    confirmDelete: string;
    cancel: string;
    uploadTargetCategory: string;
    uploadAssetsBtn: string;
    collectCurrentLayersBtn: string;
    emptyAssetsTitle: string;
    emptyAssetsDesc: string;
    deleteAsset: string;
    applyBehindSvg: string;
    applyFrontSvg: string;
    importBackup: string;
    exportBackup: string;
    importShort: string;
    backupShort: string;
    storageNotice: string;
    catLabels: {
      all: string;
      l1: string;
      l2: string;
      l3: string;
      l4: string;
      svg: string;
    };
  };
  aiSplit: {
    relayTitle: string;
    relaySubtitle: string;
    importJson: string;
    downloadTemplate: string;
    protocolLabel: string;
    protoOpenAiChat: string;
    protoGemini: string;
    protoOpenAiImages: string;
    protoCustomJson: string;
    baseUrlLabel: string;
    modelLabel: string;
    modelPlaceholder: string;
    tokenLabel: string;
    tokenPlaceholder: string;
    memoryOnlyHint: string;
    testConnectionBtn: string;
    testingConnectionBtn: string;
    plannerOptionalTitle: string;
    plannerHint: string;
    plannerBaseUrlLabel: string;
    plannerModelLabel: string;
    plannerTokenLabel: string;
    savedNonSecretHint: string;
    pipelineTitle: string;
    pipelineSubtitle: string;
    uploadSource: string;
    useCurrentHero: string;
    noSourceYet: string;
    seedLabel: string;
    seedFreeform: string;
    seedPopout: string;
    seedScene25d: string;
    directionLabel: string;
    directionPlaceholder: string;
    planBtn: string;
    planningBtn: string;
    importPlanBtn: string;
    exportPlanBtn: string;
    editPromptLabel: string;
    rolePlaceholder: string;
    generateBtn: string;
    cancelBtn: string;
    exportPromptsBtn: string;
    banana3Credit: string;
    missingBaseUrl: string;
    missingSource: string;
    selectAtLeastOne: string;
    rateLimitStopped: string;
    importSuccess: (name: string) => string;
    importInvalid: (reason: string) => string;
    planLoaded: string;
    planGenerated: string;
    planExported: string;
    templateDownloaded: string;
    promptsExported: string;
    generatedSuccess: (count: number) => string;
  };
  exportModal: {
    title: string;
    subtitle: string;
    tabWallpaper: string;
    tabCard: string;
    wallpaperTargetLabel: string;
    targetPhone209: string;
    targetPhone195: string;
    targetPhone169: string;
    targetDesktop169: string;
    targetDesktop1610: string;
    targetDesktop219: string;
    targetCurrent: string;
    weTitle: string;
    weBadge: string;
    weDesc: string;
    weBtn: string;
    weHint: string;
    videoTitle: string;
    videoBadge: string;
    videoDesc: string;
    videoDurationLabel: string;
    videoBtn: string;
    cancelExportBtn: string;
    webmHint: string;
    vectorSvgBtn: string;
    lockDepthTitle: string;
    lockDepthBadge: string;
    lockDepthDesc: string;
    lockDepthBtn: string;
    resolution: string;
    pngGroupLabel: string;
    projectGroupLabel: string;
    shareTitle: string;
    shareDesc: string;
    copyPngBtn: string;
    downloadBtn: string;
    transparentTitle: string;
    transparentDesc: string;
    printTitle: string;
    printDesc: string;
    sceneTitle: string;
    sceneDesc: string;
    layersTitle: string;
    layersDesc: string;
    projectTitle: string;
    projectDesc: string;
    importBtn: string;
    exporting: string;
  };
  stage: {
    dropOverlay: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyUploadBtn: string;
    emptyDemoBtn: string;
    allLayers: string;
    layerSwitcherLabel: string;
    layerShort: {
      l1: string;
      l2: string;
      l3: string;
      l4: string;
      l5: string;
    };
  };
  toasts: {
    sceneChanged: (name: string) => string;
    explodedOn: string;
    explodedOff: string;
    pureModeOn: string;
    pureModeOff: string;
    layerFocused: (name: string) => string;
    layerFocusAll: string;
    viewReset: string;
    loadedLayer: (name: string) => string;
    batchLoaded: (count: number) => string;
    pastedImage: string;
    packLoaded: (name: string) => string;
    exported: (label: string) => string;
    copiedPng: string;
    layersExported: (count: number) => string;
    noLayersToExport: string;
    exportFailed: string;
    projectSaved: string;
    projectLoaded: string;
    projectInvalid: (reason: string) => string;
    gyroOn: string;
    gyroOff: string;
    gyroUnsupported: string;
    copyFilled: string;
    cardSaved: (name: string) => string;
    cardOpened: (name: string) => string;
    cardDuplicated: (name: string) => string;
    cardDeleted: string;
    newCardCreated: string;
    assetsUploaded: (count: number) => string;
    layersCollected: (count: number) => string;
    assetApplied: (slot: string) => string;
    workspaceExported: string;
    workspaceImported: (cards: number, assets: number) => string;
    customSvgReset: string;
    customSvgLoaded: string;
    wallpaperPresetApplied: (ratio: string) => string;
    wallpaperFitted: string;
    weExported: string;
    videoExported: (ext: string) => string;
    videoCancelled: string;
    shareLinkCopied: string;
  };
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  zh: {
    appTagline: '4D 多层景深亚克力透卡工坊',
    scenes: {
      blinds: '日照百叶',
      abyss: '深海微光',
      lighttable: '亚克力白台',
      concrete: '柔雾灰墙',
      botanical: '午后窗影',
    },
    tabs: {
      layers: '图层',
      ai: 'AI拆层',
      templates: '模板',
      text: '文案',
      optical: '材质',
      craft: '工艺',
    },
    templates: {
      specimen: { name: '透卡 · 资料卡', desc: '全透视窗、背印暗纹与磨砂角色介绍卡' },
      magazine: { name: '画报 · 景深', desc: '超大衬线字置于立绘背后的 4D 遮挡' },
      ticket: { name: '银盐 · 票根', desc: '胶片齿孔虚线与展览入场印章' },
      journal: { name: '织梦 · 手账', desc: '日系透窗留白与四角标线' },
      polaroid: { name: '光影 · 拍立得', desc: '半透明磨砂相框与手写体注脚' },
      minimal: { name: '极简 · 留白', desc: '无边框通透亚克力与细微角标' },
    },
    coatings: {
      holo: { name: '极光镭射', code: 'HOLO', desc: '随倾角流动的柔和虹彩镀膜' },
      clear: { name: '晶透水光', code: 'CLEAR', desc: '纯净高透光亚克力镜面反光' },
      glitter: { name: '星砂磨砂', code: 'FROST', desc: '细密珠光颗粒与柔和雾面散射' },
      gold: { name: '鎏金烫印', code: 'GOLD', desc: '香槟金斜向金属光泽反光' },
      prism: { name: '彩虹棱镜', code: 'PRISM', desc: '玻璃折光色散与边缘高光' },
    },
    actions: {
      explode: '3D 拆解',
      explodeActive: '合拢图层',
      pureMode: '纯享模式',
      pureModeTooltip: '一键隐藏文字、粒子与镀膜，纯享原始 3D 景深 (P)',
      pureModeNotice: '当前处于「纯享模式」，已隐藏模板、文字与镀膜效果',
      exitPureMode: '退出纯享预览',
      copyShareLink: '复制直达链接',
      resetView: '重置视角',
      fullscreen: '全屏沉浸试看',
      exitFullscreen: '退出全屏试看',
      undo: '撤销',
      redo: '重做',
      export: '导出',
      quickPng: '导出 PNG',
      quickPngTooltip: '一键导出当前透卡纯净分享 PNG',
      importProject: '导入工程',
      saveProject: '保存工程',
      batchImport: '批量导入 1–4 张',
      upload: '上传',
      replace: '替换',
      clear: '清空',
      show: '显示',
      hide: '隐藏',
      resetLayer: '复位',
      fillTemplateCopy: '恢复模板默认文案',
      close: '关闭',
      library: '作品库',
      showcase: 'AI娘展柜',
      quickSave: '保存当前透卡到作品库',
      saveToVault: '存素材',
    },
    showcase: {
      title: 'AI娘多样式透卡效果展柜',
      subtitle: '基于原生 Q 版形象的五卡四层景深拆图 × 五套模板 / 光影 / 光学镀膜联合展示（悬停体验实物级折射与视差）',
      explodeToggle: '3D 五卡同步拆解',
      collapseToggle: '合拢透卡展示',
      pureToggle: '纯享模式',
      loadIntoStudio: '载入工坊精调',
      hoverHint: '移动指针体验实时视差',
      tabAiGirls: 'AI 娘系列 (5)',
      tabPhoto25d: '实拍 2.5D (4)',
    },
    layers: {
      samplePacksTitle: '内置示范套组',
      samplePacksHint: '离线高清四层透明素材，点选即刻预览 4D 景深',
      photo25dTitle: '实拍 2.5D 精选',
      photo25dHint: '纯享四层实景景深 · 一键切换体验',
      dropHint: '拖拽 PNG 至舞台，或 Ctrl+V 粘贴',
      customNameLabel: '自定义图层名称',
      customNamePlaceholder: '留空使用默认名称，例如：发丝飘带 / 魔法阵',
      l1Name: 'L1 远景氛围层',
      l1Sub: '通透背景氛围与背印暗纹 (-12px)',
      l2Name: 'L2 中景装饰层',
      l2Sub: '主体后方景深元素与装饰纹样 (-4px)',
      l3Name: 'L3 角色主体层',
      l3Sub: '透明视窗高清角色主体立绘 (+4px)',
      l4Name: 'L4 前景悬浮层',
      l4Sub: '边缘悬浮挂件、光效与前景点缀 (+10px)',
      alphaMode: '智能去底',
      alphaFlood: '边缘保白去底',
      alphaLuma: '水彩光效提透',
      alphaNone: '原图直出',
      tolerance: '容差',
      feather: '边缘羽化',
      edgeChoke: '去白边',
      moveUp: '上移图层（交换到更前一层）',
      moveDown: '下移图层（交换到更后一层）',
      blend: '混合模式',
      blendNormal: '正常',
      blendMultiply: '正片叠底',
      blendScreen: '滤色',
      blendOverlay: '叠加',
      scale: '缩放',
      offsetX: '左右',
      offsetY: '上下',
      rotation: '旋转',
      opacity: '透明度',
      zOffset: 'Z 轴微调',
      zTagL1: 'L1 远景氛围',
      zTagL2: 'L2 中景装饰',
      zTagL3: 'L3 角色主体',
      zTagL4: 'L4 前景悬浮',
      zTagL5: 'L5 透卡镀膜',
    },
    customSvg: {
      title: '自定义 SVG 框与覆层',
      subtitle: '完全开放卡片前后层 SVG 源码，支持实时编辑、粘贴 AI 代码或导入 .svg 文件',
      activeBadge: '已启用自定义 SVG',
      loadTemplateCode: '载入当前模板源码',
      resetBuiltIn: '恢复内置模板',
      behindLabel: 'L1 背印暗纹 SVG（角色背后）',
      frontLabel: 'L5 前框与排版 SVG（卡片最前）',
      uploadSvg: '导入 .svg',
      placeholder: '<svg viewBox="0 0 320 500" xmlns="http://www.w3.org/2000/svg">...</svg>',
    },
    copy: {
      title: '主标题',
      subtitle: '副标题 / 英文',
      quote: '语录 / 简介',
      tag: '编号 / 坐标',
      stamp: '印章文字',
      accentColor: '印刷墨色',
      customColor: '自定义色值',
    },
    craft: {
      aspectRatio: '透卡尺寸比例',
      wallpaperRatiosLabel: '常用设备壁纸分辨率模板（点击即预览）',
      ratioPhone209Tag: '小米/安卓 ★',
      ratioPhone195Tag: 'iPhone/华为',
      ratioPhone169Tag: '标准竖屏',
      ratioDesktop169Tag: '电脑 2K ★',
      ratioDesktop1610Tag: '笔记本 16:10',
      ratioDesktop219Tag: '带鱼屏',
      wallpaperWorkflowTitle: '4D 动态壁纸快捷工作流',
      wallpaperWorkflowDesc: '切换设备模板即自动开启纯享模式并计算 14% 视差铺满缩放，可叠加安全区核对遮挡',
      safeZoneBtn: '安全区参考线',
      fitCoverBtn: '一键铺满防露边',
      openWallpaperExportBtn: '导出 4D 壁纸 / 动态视频',
      customRatio: '自定义',
      customWidthMm: '宽度 (mm)',
      customHeightMm: '高度 (mm)',
      depth: '4D 视差景深',
      radius: '亚克力圆角',
      borderThick: '倒角光边厚度',
      punchHole: '顶部钥匙扣挂孔',
      grommetSilver: '银色金属圈',
      grommetGold: '香槟金圈',
      gyroscope: '手机陀螺仪',
      fxTitle: '2.5D 氛围景深粒子',
      fxOptions: {
        none: '关闭',
        fairy_motes: '灵动光尘',
        stars: '星光',
        embers: '暖金余烬',
        rain: '细雨',
      },
      livingMotion: '图层呼吸微动',
      shortcutsTitle: '快捷键',
      shortcutsHint: 'Space 拆解 · P 纯享 · F 全屏 · Ctrl+S 保存 · 1–5 场景 · R 复位',
    },
    library: {
      title: '透卡作品库与资源管理',
      subtitle: '本地 IndexedDB 持久化存储，轻松制作与切换多张透卡并复用素材',
      cardsTab: '我的透卡',
      assetsTab: '素材资源库',
      currentCanvas: '当前正在编辑',
      untitledCard: '未命名透卡',
      newBlankCard: '新建空白透卡',
      saveCurrentCard: '保存到作品库',
      updateCurrentCard: '保存更新到作品库',
      saveAsCopy: '另存为新卡',
      searchCardsPlaceholder: '搜索已保存的透卡名称、标题或编号...',
      searchAssetsPlaceholder: '搜索素材文件名或分类...',
      emptyCardsTitle: '还没有保存的透卡作品',
      emptyCardsDesc: '点击上方「保存到作品库」即可把当前透卡存档，随后可新建更多透卡自由切换。',
      editingBadge: '编辑中',
      openCard: '打开编辑',
      renameCard: '重命名',
      confirmRename: '确认重命名',
      duplicateCard: '复制一张',
      exportCardJson: '导出单卡 JSON',
      deleteCard: '删除透卡',
      confirmDelete: '确认删除',
      cancel: '取消',
      uploadTargetCategory: '上传归类',
      uploadAssetsBtn: '批量上传图片 / SVG',
      collectCurrentLayersBtn: '一键收纳当前卡片 L1–L4 图层到素材库',
      emptyAssetsTitle: '素材资源库为空',
      emptyAssetsDesc: '上传常用背景、立绘、挂件或 SVG 边框，即可跨多张透卡一键复用。',
      deleteAsset: '删除素材',
      applyBehindSvg: '背印框',
      applyFrontSvg: '前排版',
      importBackup: '导入作品集备份或单卡 .parapane.json',
      exportBackup: '导出全部作品与素材备份 (.json)',
      importShort: '导入',
      backupShort: '整库备份',
      storageNotice: '纯本地离线存储 · 无需登录',
      catLabels: {
        all: '全部',
        l1: 'L1 远景',
        l2: 'L2 中景',
        l3: 'L3 主体',
        l4: 'L4 前景',
        svg: 'SVG 框',
      },
    },
    aiSplit: {
      relayTitle: '开放式 API 接入（无内置锁定）',
      relaySubtitle: '自由接入任意自定义中转、本地网关或开源模型，支持导入 JSON 配置',
      importJson: '导入配置',
      downloadTemplate: '下载 API 配置模板',
      protocolLabel: '请求协议',
      protoOpenAiChat: 'OpenAI 兼容多模态 (/v1/chat/completions)',
      protoGemini: 'Gemini 原生协议 (/v1beta generateContent)',
      protoOpenAiImages: 'OpenAI 图像编辑 (/v1/images/edits)',
      protoCustomJson: '完全自定义 JSON 端点 (任意 URL / 本地代理)',
      baseUrlLabel: 'API 地址 (Base URL / 完整端点)',
      modelLabel: '模型 ID（完全自由填写）',
      modelPlaceholder: '任意模型名（自定义端点可留空）',
      tokenLabel: 'API Token / 密钥（本地代理可留空）',
      tokenPlaceholder: 'sk-... / 任意自定义密钥',
      memoryOnlyHint: '无硬编码内置 API；密钥仅驻留当前页面内存，绝不写入本地缓存',
      testConnectionBtn: '测试连接',
      testingConnectionBtn: '检测中...',
      plannerOptionalTitle: '独立拆层规划模型（可选 · 如 DeepSeek + Banana3 协同）',
      plannerHint: '留空则默认复用上方主接口；填写后将用此模型规划 4 层蓝图，主接口专注出图',
      plannerBaseUrlLabel: '规划模型 API 地址',
      plannerModelLabel: '规划模型 ID（例如 deepseek-chat / gemini-2.5-flash）',
      plannerTokenLabel: '规划模型密钥（留空则复用上方密钥）',
      savedNonSecretHint: '仅安全缓存地址与模型名，密钥绝不落盘',
      pipelineTitle: 'AI 自主拆层与景深规划',
      pipelineSubtitle: '不限制框架：让 AI 自由发挥拆解内部元素，或直接编辑每层提示词与蓝图',
      uploadSource: '上传原图',
      useCurrentHero: '用当前 L3 立绘',
      noSourceYet: '请选择一张待拆分的原图',
      seedLabel: '提示词起点（均可自由改写）',
      seedFreeform: '自由发挥',
      seedPopout: '透卡精拆',
      seedScene25d: '2.5D 景深',
      directionLabel: '给 AI 的自由创作方向（选填）',
      directionPlaceholder: '例如：请自主拆解发丝、配饰、漂浮元素与空气感远景，突出清透景深',
      planBtn: 'AI 自主规划 4 层拆图蓝图',
      planningBtn: 'AI 正在分析构图并规划分层...',
      importPlanBtn: '导入蓝图',
      exportPlanBtn: '导出蓝图',
      editPromptLabel: '点击任意图层展开，自由编辑角色定义与提示词',
      rolePlaceholder: '自定义图层职责名称',
      generateBtn: '按当前蓝图执行 AI 分层生成',
      cancelBtn: '停止生成',
      exportPromptsBtn: '导出 Markdown 提示词 (prompts.md)',
      banana3Credit: '开放 schema（parapane.split-plan.v1），也可由外部 Agent / 脚本直接驱动',
      missingBaseUrl: '请先填写或导入你的 API 地址',
      missingSource: '请先上传一张待拆分的原图',
      selectAtLeastOne: '请至少勾选一个需要生成的图层',
      rateLimitStopped: '接口触发限流/配额不足 (429/503)，已停止后续请求',
      importSuccess: (name) => `已导入开放 API 配置 · ${name}`,
      importInvalid: (reason) => `配置 JSON 无效：${reason}`,
      planLoaded: '已载入外部拆层蓝图 (parapane.split-plan.v1)',
      planGenerated: 'AI 已自主生成 4 层拆图蓝图，可继续微调后执行',
      planExported: '已导出拆层蓝图 JSON (parapane.split-plan.v1)',
      templateDownloaded: '已下载 parapane-api-config.example.json 模板',
      promptsExported: '已导出当前拆层提示词 (.md)',
      generatedSuccess: (count) => `已生成并注入 ${count} 个透明景深图层`,
    },
    exportModal: {
      title: '导出与壁纸工坊',
      subtitle: '纯本地高清渲染，一键输出 Wallpaper Engine 壁纸包、手机免装动态壁纸或高清透卡',
      tabWallpaper: '4D 壁纸',
      tabCard: '透卡 PNG 与工程',
      wallpaperTargetLabel: '目标设备画幅',
      targetPhone209: '小米/安卓 9:20',
      targetPhone195: 'iPhone/华为 9:19.5',
      targetPhone169: '标准竖屏 9:16',
      targetDesktop169: '电脑 2K 16:9',
      targetDesktop1610: '笔记本 16:10',
      targetDesktop219: '带鱼屏 21:9',
      targetCurrent: '沿用当前画幅',
      weTitle: 'Wallpaper Engine 4D 壁纸包 (.zip)',
      weBadge: 'PC + 手机 WE',
      weDesc: '含 PC 版一键导入离线 4D 网页壁纸（鼠标视差+粒子+右侧参数调节）与预对齐 14% 出血 4 层素材包（30秒导入手机端 Scene 陀螺仪）',
      weBtn: '打包导出 Wallpaper Engine (.zip)',
      weHint: '已内附 README-WallpaperEngine.txt（含手机版 2D 场景视差深度参数 0.20 / 0.55 / 1.00 / 1.45）',
      videoTitle: '零安装 · 4D 无缝循环动态视频壁纸',
      videoBadge: '小米 / 华为 / O/V 通用',
      videoDesc: '纯浏览器 30fps 录制闭环 4D 视差动态视频（MP4 / WebM），存到手机相册直接设为锁屏/桌面动态壁纸，也兼容手机 Wallpaper Engine',
      videoDurationLabel: '循环时长',
      videoBtn: '生成动态壁纸视频',
      cancelExportBtn: '取消',
      webmHint: '当前浏览器将编码为 WebM；建议录制期间保持页面在前台以防降帧',
      vectorSvgBtn: '矢量刀版 .SVG',
      lockDepthTitle: '零安装 · 锁屏景深满屏高清图 (.png)',
      lockDepthBadge: '澎湃 OS / iOS 景深',
      lockDepthDesc: '自动去除圆角与边框的纯享满屏 PNG，适配小米澎湃 OS 锁屏景深与各主流手机静态/锁屏壁纸',
      lockDepthBtn: '导出无边框满屏 PNG',
      resolution: '输出倍率',
      pngGroupLabel: 'PNG 图片导出与分享',
      projectGroupLabel: '工程文件',
      shareTitle: '纯净分享 PNG',
      shareDesc: '无刀线高清成品卡片，自动匹配防发黑柔和底色，即刻发群分享',
      copyPngBtn: '复制 PNG',
      downloadBtn: '下载',
      transparentTitle: '纯透明底 PNG',
      transparentDesc: '纯透明 Alpha 通道，适合 UV 亚克力印制与二次排版',
      printTitle: '印刷刀版图 PNG',
      printDesc: '自动附加 3mm 出血、洋红激光切割刀线与挂孔定位',
      sceneTitle: '光影打卡图 PNG',
      sceneDesc: '合成当前环境光影背景与真实柔和投影，适合社交分享',
      layersTitle: '逐层导出 L1–L4 PNG',
      layersDesc: '依次导出当前所有可见图层的独立透明 PNG，便于二次创作或分享素材',
      projectTitle: '保存 .parapane.json 工程',
      projectDesc: '完整备份图层、文案、模板与工艺参数，便于开源分享',
      importBtn: '从本地打开 .parapane.json 工程文件',
      exporting: '正在渲染高清图像...',
    },
    stage: {
      dropOverlay: '松开鼠标即可载入图层（支持 1–4 张自动分配 L1–L4）',
      emptyTitle: 'L3 角色主体空置',
      emptyDesc: '拖入 PNG/JPG 立绘、Ctrl+V 粘贴，或一键载入内置示范套组',
      emptyUploadBtn: '导入本地图片',
      emptyDemoBtn: '载入内置 4 层示范',
      allLayers: '全部',
      layerSwitcherLabel: '点击切换单独查看的图层',
      layerShort: {
        l1: 'L1 远景',
        l2: 'L2 中景',
        l3: 'L3 主体',
        l4: 'L4 前景',
        l5: 'L5 镀膜',
      },
    },
    toasts: {
      sceneChanged: (name) => `环境光影 · ${name}`,
      explodedOn: '3D 五层拆解已展开，点击任意图层可单独查看',
      explodedOff: '3D 图层拆解已合拢',
      pureModeOn: '纯享模式已开启 · 已隐藏文字、粒子与镀膜',
      pureModeOff: '已退出纯享模式 · 恢复完整透卡效果',
      layerFocused: (name) => `正在单独查看 · ${name}`,
      layerFocusAll: '已恢复显示全部 5 个图层',
      viewReset: '已重置 4D 观察视角',
      loadedLayer: (name) => `已更新 ${name}`,
      batchLoaded: (count) => `已批量导入 ${count} 个图层并自动去底`,
      pastedImage: '已从剪贴板粘贴至 L3 角色主体层',
      packLoaded: (name) => `已切换示范套组 · ${name}`,
      exported: (label) => `已导出 ${label}`,
      copiedPng: '已复制高清 PNG 到剪贴板，可直接粘贴分享',
      layersExported: (count) => `已逐层导出 ${count} 张透明图层 PNG`,
      noLayersToExport: '当前没有可导出的可见图层',
      exportFailed: '导出失败，请检查图片后重试',
      projectSaved: '已下载 .parapane.json 工程文件',
      projectLoaded: '已恢复 ParaPane 工程配置',
      projectInvalid: (reason) => `工程文件无效：${reason}`,
      gyroOn: '设备陀螺仪已开启',
      gyroOff: '设备陀螺仪已关闭',
      gyroUnsupported: '当前设备不支持陀螺仪',
      copyFilled: '已填入模板推荐文案',
      cardSaved: (name) => `已保存透卡 · ${name}`,
      cardOpened: (name) => `已切换到透卡 · ${name}`,
      cardDuplicated: (name) => `已复制新透卡 · ${name}`,
      cardDeleted: '已从作品库移除该透卡',
      newCardCreated: '已新建空白透卡画布',
      assetsUploaded: (count) => `已存入 ${count} 项素材到资源库`,
      layersCollected: (count) => `已收纳 ${count} 个图层到素材库`,
      assetApplied: (slot) => `已将素材应用到 ${slot}`,
      workspaceExported: '已导出整库作品与素材备份 (.json)',
      workspaceImported: (cards, assets) => `已导入 ${cards} 张透卡与 ${assets} 项素材`,
      customSvgReset: '已恢复内置模板排版',
      customSvgLoaded: '已载入当前模板 SVG 源码，可直接自定义修改',
      wallpaperPresetApplied: (ratio) => `已切换为 ${ratio} 壁纸纯享画幅并铺满防露边`,
      wallpaperFitted: '已自动调整四层缩放比例，确保视差晃动不露边',
      weExported: '已导出 Wallpaper Engine 4D 壁纸包 (.zip)',
      videoExported: (ext) => `已导出 4D 无缝循环动态壁纸 (.${ext})，传到手机相册即可应用`,
      videoCancelled: '已取消动态壁纸视频录制',
      shareLinkCopied: '已复制当前作品直达分享链接',
    },
  },
  en: {
    appTagline: '4D Multi-Layer Acrylic Card Studio',
    scenes: {
      blinds: 'Sunlit Blinds',
      abyss: 'Abyss Darkroom',
      lighttable: 'Light Table',
      concrete: 'Warm Concrete',
      botanical: 'Window Light',
    },
    tabs: {
      layers: 'Layers',
      ai: 'AI Split',
      templates: 'Templates',
      text: 'Copy',
      optical: 'Optical',
      craft: 'Craft',
    },
    templates: {
      specimen: { name: 'Profile Card', desc: 'Crystal showcase window & frosted character bio tray' },
      magazine: { name: 'Editorial', desc: 'Giant behind-subject serif 4D occlusion' },
      ticket: { name: 'Film Ticket', desc: 'Perforated stub & exhibition stamp' },
      journal: { name: 'Journal', desc: 'Minimalist window matte & corner marks' },
      polaroid: { name: 'Instant', desc: 'Translucent matte frame & serif caption' },
      minimal: { name: 'Borderless', desc: 'Clean unframed acrylic with quiet mark' },
    },
    coatings: {
      holo: { name: 'Iridescent Holo', code: 'HOLO', desc: 'Tilted spectral foil sheen' },
      clear: { name: 'Clear Specular', code: 'CLEAR', desc: 'Pure optical acrylic glare' },
      glitter: { name: 'Frosted Sparkle', code: 'FROST', desc: 'Fine pearl shimmer & matte glow' },
      gold: { name: 'Champagne Gold', code: 'GOLD', desc: 'Warm metallic hot-foil sweep' },
      prism: { name: 'Prism Glass', code: 'PRISM', desc: 'Chromatic glass refraction' },
    },
    actions: {
      explode: '3D Explode',
      explodeActive: 'Collapse 3D',
      pureMode: 'Pure 3D',
      pureModeTooltip: 'Hide text, particles & foil for pure 3D depth (P)',
      pureModeNotice: 'Pure 3D Mode is active — overlays, text & coatings are hidden',
      exitPureMode: 'Exit Pure Mode',
      copyShareLink: 'Copy Share Link',
      resetView: 'Reset View',
      fullscreen: 'Fullscreen Preview',
      exitFullscreen: 'Exit Fullscreen',
      undo: 'Undo',
      redo: 'Redo',
      export: 'Export',
      quickPng: 'PNG',
      quickPngTooltip: 'Quick export shareable PNG',
      importProject: 'Open Project',
      saveProject: 'Save Project',
      batchImport: 'Batch Import 1–4',
      upload: 'Upload',
      replace: 'Replace',
      clear: 'Clear',
      show: 'Visible',
      hide: 'Hidden',
      resetLayer: 'Reset',
      fillTemplateCopy: 'Restore Template Copy',
      close: 'Close',
      library: 'Library',
      showcase: 'Showcase',
      quickSave: 'Save Card to Library',
      saveToVault: 'Save Asset',
    },
    showcase: {
      title: 'AI-Girl Multi-Style Acrylic Showcase',
      subtitle: 'Chibi 4-layer depth splits for 5 AI-girls across distinct templates, lighting scenes & optical coatings (hover for 4D glass parallax)',
      explodeToggle: 'Explode All 5 Cards',
      collapseToggle: 'Collapse All',
      pureToggle: 'Pure 3D',
      loadIntoStudio: 'Load in Studio',
      hoverHint: 'Hover card for live 4D tilt',
      tabAiGirls: 'AI-Girls (5)',
      tabPhoto25d: 'Photo 2.5D (4)',
    },
    layers: {
      samplePacksTitle: 'Built-In Sample Packs',
      samplePacksHint: 'Zero-config 4-layer transparent sets for instant 4D preview',
      photo25dTitle: 'Real-Photo 2.5D',
      photo25dHint: 'Pure 4-layer photo depth · One-click preview',
      dropHint: 'Drag & drop 1–4 PNGs onto stage, or paste with Ctrl/Cmd+V',
      customNameLabel: 'Custom Layer Name',
      customNamePlaceholder: 'Optional custom role, e.g., Flowing Ribbons / Halo',
      l1Name: 'L1 Far Atmosphere',
      l1Sub: 'Translucent backdrop & rear imprint (-12px)',
      l2Name: 'L2 Midground Decor',
      l2Sub: 'Rear depth elements behind subject (-4px)',
      l3Name: 'L3 Primary Subject',
      l3Sub: 'HD hero cutout inside clear window (+4px)',
      l4Name: 'L4 Foreground Accents',
      l4Sub: 'Floating side charms & near accents (+10px)',
      alphaMode: 'Smart Alpha',
      alphaFlood: 'Edge Flood-Fill',
      alphaLuma: 'Luminance Key',
      alphaNone: 'Raw Image',
      tolerance: 'Tolerance',
      feather: 'Edge Feather',
      edgeChoke: 'Edge Choke',
      moveUp: 'Swap forward with upper layer',
      moveDown: 'Swap backward with lower layer',
      blend: 'Blend Mode',
      blendNormal: 'Normal',
      blendMultiply: 'Multiply',
      blendScreen: 'Screen',
      blendOverlay: 'Overlay',
      scale: 'Scale',
      offsetX: 'Offset X',
      offsetY: 'Offset Y',
      rotation: 'Rotate',
      opacity: 'Opacity',
      zOffset: 'Z-Depth',
      zTagL1: 'L1 Atmosphere',
      zTagL2: 'L2 Midground',
      zTagL3: 'L3 Subject',
      zTagL4: 'L4 Foreground',
      zTagL5: 'L5 Acrylic Coating',
    },
    customSvg: {
      title: 'Custom SVG Frame & Overlays',
      subtitle: 'Edit live SVG markup for rear watermark or front card frame, or upload .svg files',
      activeBadge: 'Custom SVG Active',
      loadTemplateCode: 'Load Active Template SVG',
      resetBuiltIn: 'Reset Built-In',
      behindLabel: 'L1 Rear Watermark SVG (Behind Subject)',
      frontLabel: 'L5 Front Frame & Typography SVG',
      uploadSvg: 'Upload .svg',
      placeholder: '<svg viewBox="0 0 320 500" xmlns="http://www.w3.org/2000/svg">...</svg>',
    },
    copy: {
      title: 'Title',
      subtitle: 'Subtitle',
      quote: 'Caption / Quote',
      tag: 'Index / Coordinates',
      stamp: 'Stamp Seal',
      accentColor: 'Ink Color',
      customColor: 'Custom Hex',
    },
    craft: {
      aspectRatio: 'Card Dimensions',
      wallpaperRatiosLabel: 'Device Wallpaper Resolutions (Live Preview)',
      ratioPhone209Tag: 'Xiaomi / Android ★',
      ratioPhone195Tag: 'iPhone / Pro',
      ratioPhone169Tag: 'FHD Vertical',
      ratioDesktop169Tag: 'PC 2K QHD ★',
      ratioDesktop1610Tag: 'Laptop 16:10',
      ratioDesktop219Tag: 'Ultrawide',
      wallpaperWorkflowTitle: '4D Wallpaper Quick Workflow',
      wallpaperWorkflowDesc: 'Auto-applies Pure 3D Mode + 14% bleed fit; toggle Safe-Zone to check clock/taskbar clearance',
      safeZoneBtn: 'Safe-Zone Guide',
      fitCoverBtn: 'Auto-Cover Bleed',
      openWallpaperExportBtn: 'Export 4D Wallpaper / Live Video',
      customRatio: 'Custom',
      customWidthMm: 'Width (mm)',
      customHeightMm: 'Height (mm)',
      depth: '4D Parallax Depth',
      radius: 'Corner Radius',
      borderThick: 'Bevel Edge Thickness',
      punchHole: 'Top Keychain Punch Hole',
      grommetSilver: 'Silver Ring',
      grommetGold: 'Gold Ring',
      gyroscope: 'Gyroscope',
      fxTitle: '2.5D Depth Particle FX',
      fxOptions: {
        none: 'Off',
        fairy_motes: 'Motes',
        stars: 'Stars',
        embers: 'Embers',
        rain: 'Rain',
      },
      livingMotion: 'Living Micro-Motion',
      shortcutsTitle: 'Shortcuts',
      shortcutsHint: 'Space Explode · P Pure · F Fullscreen · Ctrl+S Save · 1–5 Scene · R Reset',
    },
    library: {
      title: 'Card Workspace & Asset Vault',
      subtitle: 'Local IndexedDB persistence for managing multiple cards and reusing transparent assets',
      cardsTab: 'My Cards',
      assetsTab: 'Asset Vault',
      currentCanvas: 'Active Canvas',
      untitledCard: 'Untitled Card',
      newBlankCard: 'New Blank Card',
      saveCurrentCard: 'Save to Library',
      updateCurrentCard: 'Update Saved Card',
      saveAsCopy: 'Save Copy',
      searchCardsPlaceholder: 'Search saved cards by name, title, or tag...',
      searchAssetsPlaceholder: 'Search assets by filename or category...',
      emptyCardsTitle: 'No saved cards yet',
      emptyCardsDesc: 'Save your current card above to start building a multi-card collection.',
      editingBadge: 'Editing',
      openCard: 'Open',
      renameCard: 'Rename',
      confirmRename: 'Confirm rename',
      duplicateCard: 'Duplicate',
      exportCardJson: 'Export card JSON',
      deleteCard: 'Delete card',
      confirmDelete: 'Delete',
      cancel: 'Cancel',
      uploadTargetCategory: 'Category',
      uploadAssetsBtn: 'Upload Images / SVG',
      collectCurrentLayersBtn: 'Collect Active L1–L4 Layers to Vault',
      emptyAssetsTitle: 'Asset vault is empty',
      emptyAssetsDesc: 'Upload PNGs, character cutouts, charms, or SVG frames to reuse across cards.',
      deleteAsset: 'Delete asset',
      applyBehindSvg: 'Rear SVG',
      applyFrontSvg: 'Front SVG',
      importBackup: 'Import workspace backup or single .parapane.json',
      exportBackup: 'Export full workspace backup (.json)',
      importShort: 'Import',
      backupShort: 'Backup',
      storageNotice: '100% Local Offline Storage · Zero Lock-In',
      catLabels: {
        all: 'All',
        l1: 'L1 Far',
        l2: 'L2 Mid',
        l3: 'L3 Hero',
        l4: 'L4 Near',
        svg: 'SVG',
      },
    },
    aiSplit: {
      relayTitle: 'Unlocked Custom API (No Lock-In)',
      relaySubtitle: 'Connect any relay, local proxy, or open model via freeform fields or JSON import',
      importJson: 'Import JSON',
      downloadTemplate: 'Download API config template',
      protocolLabel: 'Protocol',
      protoOpenAiChat: 'OpenAI Multimodal (/v1/chat/completions)',
      protoGemini: 'Gemini Native (/v1beta generateContent)',
      protoOpenAiImages: 'OpenAI Images Edit (/v1/images/edits)',
      protoCustomJson: 'Custom JSON Endpoint (Any URL / Local Proxy)',
      baseUrlLabel: 'Endpoint / Base URL',
      modelLabel: 'Model ID (Freeform)',
      modelPlaceholder: 'Any model ID (optional for custom-json)',
      tokenLabel: 'API Token (Optional for local proxy)',
      tokenPlaceholder: 'sk-... / any custom token',
      memoryOnlyHint: 'Zero hardcoded vendor APIs; credentials stay in page memory only',
      testConnectionBtn: 'Test Connection',
      testingConnectionBtn: 'Testing...',
      plannerOptionalTitle: 'Separate Planner Model (Optional, e.g. DeepSeek + Banana3)',
      plannerHint: 'Leave blank to reuse primary endpoint; fill to pair a reasoning LLM with an image model',
      plannerBaseUrlLabel: 'Planner Endpoint / Base URL',
      plannerModelLabel: 'Planner Model ID (e.g. deepseek-chat)',
      plannerTokenLabel: 'Planner Token (Optional, reuses main token)',
      savedNonSecretHint: 'Only non-secret URL/model names are cached locally; API keys never touch disk',
      pipelineTitle: 'Autonomous AI Layer Decomposition',
      pipelineSubtitle: 'No rigid framing—let AI freely design internal splits or edit every layer prompt directly',
      uploadSource: 'Upload Image',
      useCurrentHero: 'Use Current L3',
      noSourceYet: 'Pick an artwork to decompose',
      seedLabel: 'Prompt Seeds (100% Editable)',
      seedFreeform: 'Freeform AI',
      seedPopout: 'Acrylic Card',
      seedScene25d: '2.5D Scene',
      directionLabel: 'Open Creative Direction (Optional)',
      directionPlaceholder: 'e.g., Freely separate flowing hair, charms, light motes & atmospheric depth',
      planBtn: 'AI Autonomous 4-Layer Plan',
      planningBtn: 'AI is analyzing composition & designing layers...',
      importPlanBtn: 'Import Plan',
      exportPlanBtn: 'Export Plan',
      editPromptLabel: 'Click any layer to edit its custom role & full prompt',
      rolePlaceholder: 'Custom layer role',
      generateBtn: 'Run Split Plan via Custom API',
      cancelBtn: 'Stop Generation',
      exportPromptsBtn: 'Export Prompts Markdown (prompts.md)',
      banana3Credit: 'Open schema (parapane.split-plan.v1) — also scriptable by external AI agents',
      missingBaseUrl: 'Please enter or import your API URL first',
      missingSource: 'Please upload a source artwork first',
      selectAtLeastOne: 'Select at least one depth layer to generate',
      rateLimitStopped: 'API returned 429/503 rate limit — stopped remaining batches',
      importSuccess: (name) => `Imported open API config · ${name}`,
      importInvalid: (reason) => `Invalid JSON config: ${reason}`,
      planLoaded: 'Loaded external split plan (parapane.split-plan.v1)',
      planGenerated: 'AI autonomously generated a 4-layer split blueprint',
      planExported: 'Exported parapane.split-plan.v1 JSON blueprint',
      templateDownloaded: 'Downloaded parapane-api-config.example.json',
      promptsExported: 'Exported editable layer prompts (.md)',
      generatedSuccess: (count) => `Generated & injected ${count} transparent depth layer(s)`,
    },
    exportModal: {
      title: 'Export & Wallpaper Studio',
      subtitle: '100% client-side HD rendering for Wallpaper Engine, zero-install mobile live wallpapers & print PNGs',
      tabWallpaper: '4D Wallpaper',
      tabCard: 'Card PNG & JSON',
      wallpaperTargetLabel: 'Target Screen',
      targetPhone209: 'Android 9:20',
      targetPhone195: 'iPhone 9:19.5',
      targetPhone169: 'FHD 9:16',
      targetDesktop169: 'PC 2K 16:9',
      targetDesktop1610: 'Laptop 16:10',
      targetDesktop219: 'Wide 21:9',
      targetCurrent: 'Current Ratio',
      weTitle: 'Wallpaper Engine 4D Package (.zip)',
      weBadge: 'PC + Mobile WE',
      weDesc: 'Includes ready-to-open PC 4D Web Wallpaper (live right-panel controls & particles) plus pre-aligned 14% bleed L1–L4 PNGs for 30s Mobile Scene gyroscope setup',
      weBtn: 'Export Wallpaper Engine (.zip)',
      weHint: 'Includes README-WallpaperEngine.txt with exact 2D Scene parallax depths (0.20 / 0.55 / 1.00 / 1.45)',
      videoTitle: 'Zero-Install · Looping 4D Live Video Wallpaper',
      videoBadge: 'Xiaomi / Android / Gallery',
      videoDesc: 'Records a seamless closed-loop 4D parallax video (MP4 / WebM) ready to set directly as lock/home live wallpaper in Xiaomi/Android Gallery or Wallpaper Engine',
      videoDurationLabel: 'Loop Length',
      videoBtn: 'Record Live Video Wallpaper',
      cancelExportBtn: 'Cancel',
      webmHint: 'This browser encodes to WebM; keep tab active during recording for steady FPS',
      vectorSvgBtn: 'Vector Die-Cut .SVG',
      lockDepthTitle: 'Zero-Install · Full-Bleed Depth PNG',
      lockDepthBadge: 'HyperOS / iOS Depth',
      lockDepthDesc: 'Borderless square-edge pure-mode PNG ready for Xiaomi HyperOS Depth Lock Screen & mainstream phones',
      lockDepthBtn: 'Export Full-Bleed PNG',
      resolution: 'Resolution Scale',
      pngGroupLabel: 'PNG Export & Share',
      projectGroupLabel: 'Project File',
      shareTitle: 'Shareable Card PNG',
      shareDesc: 'Clean standalone card PNG with anti-black studio mat, ready to share',
      copyPngBtn: 'Copy PNG',
      downloadBtn: 'Download',
      transparentTitle: 'Transparent Card PNG',
      transparentDesc: 'Clean alpha channel ready for UV acrylic printing',
      printTitle: 'Print Die-Cut Sheet PNG',
      printDesc: 'Includes 3mm bleed, magenta laser cutline & punch guide',
      sceneTitle: 'Gallery Photo Card PNG',
      sceneDesc: 'Composites active ambient lighting backdrop & cast shadow',
      layersTitle: 'Export L1–L4 Layer PNGs',
      layersDesc: 'Download each visible layer as its own transparent PNG for remixing',
      projectTitle: 'Save .parapane.json',
      projectDesc: 'Portable open-source project snapshot with all layers & craft',
      importBtn: 'Load existing .parapane.json project',
      exporting: 'Rendering high-DPI output...',
    },
    stage: {
      dropOverlay: 'Drop 1–4 images to map onto L1–L4 depth layers',
      emptyTitle: 'L3 Subject Slot Empty',
      emptyDesc: 'Drop a PNG/JPG, paste with Ctrl/Cmd+V, or load a built-in 4-layer sample pack',
      emptyUploadBtn: 'Upload Local Image',
      emptyDemoBtn: 'Load 4-Layer Sample Pack',
      allLayers: 'All',
      layerSwitcherLabel: 'Click any layer to inspect solo',
      layerShort: {
        l1: 'L1 Far',
        l2: 'L2 Mid',
        l3: 'L3 Hero',
        l4: 'L4 Near',
        l5: 'L5 Foil',
      },
    },
    toasts: {
      sceneChanged: (name) => `Lighting · ${name}`,
      explodedOn: '3D Exploded View expanded — click any layer to inspect solo',
      explodedOff: '3D Exploded View collapsed',
      pureModeOn: 'Pure 3D Mode ON — text, particles & foil hidden',
      pureModeOff: 'Pure 3D Mode OFF — restored full acrylic card',
      layerFocused: (name) => `Inspecting solo · ${name}`,
      layerFocusAll: 'Showing all 5 layers',
      viewReset: 'Camera angle reset',
      loadedLayer: (name) => `Updated ${name}`,
      batchLoaded: (count) => `Imported ${count} layer(s) with smart matting`,
      pastedImage: 'Pasted image into L3 Primary Subject layer',
      packLoaded: (name) => `Loaded sample pack · ${name}`,
      exported: (label) => `Exported ${label}`,
      copiedPng: 'Copied PNG to clipboard — paste anywhere to share',
      layersExported: (count) => `Exported ${count} individual layer PNG(s)`,
      noLayersToExport: 'No visible image layers to export',
      exportFailed: 'Export failed, please try again',
      projectSaved: 'Downloaded .parapane.json project',
      projectLoaded: 'Restored ParaPane project',
      projectInvalid: (reason) => `Invalid project file: ${reason}`,
      gyroOn: 'Gyroscope enabled',
      gyroOff: 'Gyroscope disabled',
      gyroUnsupported: 'Gyroscope unavailable on this device',
      copyFilled: 'Applied template default copy',
      cardSaved: (name) => `Saved card · ${name}`,
      cardOpened: (name) => `Opened card · ${name}`,
      cardDuplicated: (name) => `Duplicated card · ${name}`,
      cardDeleted: 'Removed card from library',
      newCardCreated: 'Created new blank card canvas',
      assetsUploaded: (count) => `Saved ${count} asset(s) to vault`,
      layersCollected: (count) => `Collected ${count} layer(s) into vault`,
      assetApplied: (slot) => `Applied asset to ${slot}`,
      workspaceExported: 'Exported workspace backup (.json)',
      workspaceImported: (cards, assets) => `Imported ${cards} card(s) and ${assets} asset(s)`,
      customSvgReset: 'Restored built-in template overlay',
      customSvgLoaded: 'Loaded active template SVG markup for editing',
      wallpaperPresetApplied: (ratio) => `Switched to ${ratio} Pure 3D wallpaper mode with bleed fit`,
      wallpaperFitted: 'Auto-fitted L1–L4 layer scales for seamless parallax bleed',
      weExported: 'Exported Wallpaper Engine 4D package (.zip)',
      videoExported: (ext) => `Recorded 4D looping live wallpaper (.${ext})`,
      videoCancelled: 'Live video wallpaper recording cancelled',
      shareLinkCopied: 'Copied direct share link to clipboard',
    },
  },
};
