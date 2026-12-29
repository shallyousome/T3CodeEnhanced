import { useLocale } from "gt-react";

const chinese: Record<string, string> = {
  "New group": "新建分组",
  "Delete group": "删除分组",
  "Group name": "分组名",
  "Group icon": "分组图标",
  "Group name already exists": "分组名已存在",
  "Could not save groups": "分组保存失败",
  Cancel: "取消",
  Create: "创建",
  Ungrouped: "未分组",
  Development: "研发中",
  Everyday: "日常开发",
  Paused: "暂停中",
  "New thread": "新建会话",
  "Pinned threads": "置顶会话",
  Threads: "会话列表",
  Folder: "文件夹",
  Code2: "代码",
  BriefcaseBusiness: "公文包",
  CirclePause: "暂停",
  Layers: "图层",
  Boxes: "组件",
  Package: "软件包",
  Database: "数据库",
  Cloud: "云端",
  Server: "服务器",
  Globe: "网络",
  Monitor: "电脑",
  Smartphone: "手机",
  Cpu: "芯片",
  Bot: "机器人",
  Terminal: "终端",
  FlaskConical: "实验",
  Wrench: "工具",
  Rocket: "火箭",
  Star: "星标",
  Heart: "收藏",
  BookOpen: "文档",
  Palette: "设计",
  Archive: "归档",
};

export function translate(locale: string, text: string) {
  return /^zh(?:-|$)/i.test(locale) && Object.hasOwn(chinese, text) ? chinese[text]! : text;
}
export function useLabels() {
  const locale = useLocale();
  return (text: string) => translate(locale, text);
}
