import { defineConfig } from "vitepress"

const siteUrl = "https://docs.reliaforge.dev/"
const englishDescription =
  "Practical SRE and homelab documentation for deploying ReliaForge, connecting infrastructure plugins, and building Python ops tools."

export default defineConfig({
  lang: "en-US",
  title: "ReliaForge Docs",
  description: englishDescription,
  base: "/",
  locales: {
    root: {
      label: "English",
      lang: "en-US",
      title: "ReliaForge Docs",
      description: englishDescription,
    },
    zh: {
      label: "简体中文",
      lang: "zh-CN",
      title: "ReliaForge 文档",
      description: "面向 SRE 与自建基础设施运维的 ReliaForge 部署、插件集成与开发手册。",
      link: "/zh/",
      themeConfig: {
        nav: [
          { text: "快速开始", link: "/zh/guide/getting-started" },
          { text: "基础设施套件", link: "/zh/guide/infrastructure-suite" },
          { text: "开发插件", link: "/zh/guide/plugin-development" },
          { text: "安全模型", link: "/zh/reference/security" },
          { text: "官网", link: "https://reliaforge.dev/" },
          { text: "演示", link: "https://demo.reliaforge.dev/?lang=zh" },
        ],
        sidebar: [
          {
            text: "入门",
            items: [
              { text: "文档总览", link: "/zh/" },
              { text: "快速开始", link: "/zh/guide/getting-started" },
              { text: "接入基础设施套件", link: "/zh/guide/infrastructure-suite" },
            ],
          },
          {
            text: "开发与部署",
            items: [
              { text: "编写自定义插件", link: "/zh/guide/plugin-development" },
              { text: "插件工作方式", link: "/zh/guide/core-concepts" },
              { text: "系统架构", link: "/zh/guide/architecture" },
              { text: "生产部署", link: "/zh/guide/deploying-console" },
            ],
          },
          {
            text: "参考",
            items: [
              { text: "安全模型", link: "/zh/reference/security" },
              { text: "仓库索引", link: "/zh/reference/repositories" },
              { text: "版本兼容与环境变量", link: "/zh/reference/compatibility" },
              { text: "路线图", link: "/zh/project/roadmap" },
            ],
          },
        ],
        search: {
          provider: "local",
          options: {
            translations: {
              button: {
                buttonText: "搜索文档",
                buttonAriaLabel: "搜索文档",
              },
              modal: {
                displayDetails: "显示详细列表",
                resetButtonTitle: "清除搜索",
                backButtonTitle: "关闭搜索",
                noResultsText: "没有找到相关结果",
                footer: {
                  selectText: "选择",
                  selectKeyAriaLabel: "回车键",
                  navigateText: "切换",
                  navigateUpKeyAriaLabel: "向上箭头",
                  navigateDownKeyAriaLabel: "向下箭头",
                  closeText: "关闭",
                  closeKeyAriaLabel: "Esc 键",
                },
              },
            },
          },
        },
        editLink: {
          pattern: "https://github.com/ReliaForge/reliaforge-docs/edit/main/docs/:path",
          text: "在 GitHub 上编辑此页",
        },
        footer: {
          message: "基于 MIT 许可证发布。",
          copyright: "版权所有 © 2026 Sajo Luo",
        },
        outline: { level: [2, 3], label: "本页目录" },
        lastUpdated: { text: "最后更新" },
        darkModeSwitchLabel: "外观",
        lightModeSwitchTitle: "切换到浅色主题",
        darkModeSwitchTitle: "切换到深色主题",
        sidebarMenuLabel: "菜单",
        returnToTopLabel: "返回顶部",
        langMenuLabel: "切换语言",
        skipToContentLabel: "跳到正文",
        docFooter: { prev: "上一页", next: "下一页" },
        notFound: {
          title: "页面未找到",
          quote: "该文档页面不存在或已移动。",
          linkLabel: "返回文档首页",
          linkText: "返回文档首页",
        },
      },
    },
  },
  lastUpdated: true,
  cleanUrls: false,
  sitemap: { hostname: siteUrl },
  head: [
    ["meta", { name: "theme-color", content: "#f8f9fb", media: "(prefers-color-scheme: light)" }],
    ["meta", { name: "theme-color", content: "#0b0c0e", media: "(prefers-color-scheme: dark)" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:title", content: "ReliaForge Docs" }],
    ["meta", { property: "og:description", content: englishDescription }],
    ["meta", { property: "og:image", content: `${siteUrl}og-preview.png` }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:image", content: `${siteUrl}og-preview.png` }],
    ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    ["link", { rel: "apple-touch-icon", href: "/mark.png" }],
  ],
  themeConfig: {
    logo: { light: "/mark-light.svg", dark: "/mark-dark.svg", alt: "" },
    siteTitle: "ReliaForge Docs",
    nav: [
      { text: "Quick start", link: "/guide/getting-started" },
      { text: "Infrastructure", link: "/guide/infrastructure-suite" },
      { text: "Build a plugin", link: "/guide/plugin-development" },
      { text: "Security", link: "/reference/security" },
      { text: "Home", link: "https://reliaforge.dev/" },
      { text: "Demo", link: "https://demo.reliaforge.dev/" },
    ],
    sidebar: [
      {
        text: "Start",
        items: [
          { text: "Documentation overview", link: "/" },
          { text: "Quick start", link: "/guide/getting-started" },
          { text: "Connect infrastructure", link: "/guide/infrastructure-suite" },
        ],
      },
      {
        text: "Build & operate",
        items: [
          { text: "Build a plugin", link: "/guide/plugin-development" },
          { text: "How plugins work", link: "/guide/core-concepts" },
          { text: "Architecture", link: "/guide/architecture" },
          { text: "Deploy in production", link: "/guide/deploying-console" },
        ],
      },
      {
        text: "Reference",
        items: [
          { text: "Security model", link: "/reference/security" },
          { text: "Repositories", link: "/reference/repositories" },
          { text: "Compatibility & env vars", link: "/reference/compatibility" },
          { text: "Roadmap", link: "/project/roadmap" },
        ],
      },
    ],
    socialLinks: [{ icon: "github", link: "https://github.com/ReliaForge" }],
    search: { provider: "local" },
    i18nRouting: true,
    editLink: {
      pattern: "https://github.com/ReliaForge/reliaforge-docs/edit/main/docs/:path",
      text: "Edit this page on GitHub",
    },
    footer: {
      message: "Released under the MIT License.",
      copyright: "Copyright © 2026 Sajo Luo",
    },
    outline: { level: [2, 3], label: "On this page" },
    lastUpdated: { text: "Last updated" },
  },
})
