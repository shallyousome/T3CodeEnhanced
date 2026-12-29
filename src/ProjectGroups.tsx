import { useState, useEffect, useRef, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import {
  ChevronRight,
  Code2,
  BriefcaseBusiness,
  CirclePause,
  Folder,
  Layers,
  Boxes,
  Package,
  Database,
  Cloud,
  Server,
  Globe,
  Monitor,
  Smartphone,
  Cpu,
  Bot,
  Terminal,
  FlaskConical,
  Wrench,
  Rocket,
  Star,
  Heart,
  BookOpen,
  Palette,
  Archive,
  FolderOpen,
} from "lucide-react";
import { showContextMenuFallback } from "../../contextMenuFallback";
import { contextMenuSourceOf } from "../../contextMenuSource";
import type { SidebarProjectSnapshot } from "../../sidebarProjectGrouping";
import "./sidebar.css";
import { useLabels } from "./labels";

const icons: Record<string, typeof Folder> = {
  Folder,
  Code2,
  BriefcaseBusiness,
  CirclePause,
  Layers,
  Boxes,
  Package,
  Database,
  Cloud,
  Server,
  Globe,
  Monitor,
  Smartphone,
  Cpu,
  Bot,
  Terminal,
  FlaskConical,
  Wrench,
  Rocket,
  Star,
  Heart,
  BookOpen,
  Palette,
  Archive,
};
const ungrouped = "Ungrouped";
const defaults = [
  { name: "Development", icon: "Code2" },
  { name: "Everyday", icon: "BriefcaseBusiness" },
  { name: "Paused", icon: "CirclePause" },
];
const storageKey = "frostline:layout:v1";
type Entry = { id: string; category: string };
type Group = { name: string; icon: string };
type Layout = { groups: Group[]; entries: Entry[] };
function readGroups(): Layout {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    // The original format stored ordered assignments only.
    const groups: Group[] = Array.isArray(raw)
      ? defaults
      : raw.groups.filter(
          (g: Group) => typeof g?.name === "string" && g.name && g.name !== ungrouped,
        );
    const rows: Entry[] = Array.isArray(raw) ? raw : raw.entries;
    const entries = rows
      .filter((r) => typeof r?.id === "string")
      .map((r) => ({
        id: r.id,
        category: groups.some((g) => g.name === r.category) ? r.category : ungrouped,
      }));
    return { groups, entries };
  } catch {
    return { groups: defaults, entries: [] };
  }
}
function readClosed(): string[] {
  try {
    const rows = JSON.parse(localStorage.getItem("frostline:closed") ?? "null");
    if (Array.isArray(rows)) return rows.filter((s) => typeof s === "string");
  } catch {}
  return ["Paused"];
}
export function useProjectGroups(projects: readonly SidebarProjectSnapshot[]) {
  const label = useLabels();
  const [saved, setSaved] = useState(readGroups);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key === storageKey) setSaved(readGroups());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const order = new Map(saved.entries.map((row) => [row.id, row.category]));
  for (const p of projects) if (!order.has(p.projectKey)) order.set(p.projectKey, ungrouped);
  const entries = Array.from(order, ([id, category]) => ({ id, category }));
  const byId = new Map(entries.map((p, rank) => [p.id, { ...p, rank }]));
  const lookup = (group: SidebarProjectSnapshot) => byId.get(group.projectKey);
  function save(layout: Layout) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(layout));
      setSaved(layout);
      setError("");
      return true;
    } catch {
      setError(label("Could not save groups"));
      return false;
    }
  }
  const [expanded, setExpanded] = useState<readonly string[]>(() => {
    try {
      const ids = JSON.parse(localStorage.getItem("frostline:expanded") ?? "[]");
      return Array.isArray(ids) ? ids : [];
    } catch {
      return [];
    }
  });
  const toggleSingle = (key: string) => {
    const next = expanded.includes(key) ? expanded.filter((id) => id !== key) : [...expanded, key];
    setExpanded(next);
    localStorage.setItem("frostline:expanded", JSON.stringify(next));
  };
  const [closed, close] = useState(readClosed);
  const toggle = (stage: string) => {
    const next = closed.includes(stage) ? closed.filter((x) => x !== stage) : [...closed, stage];
    close(next);
    localStorage.setItem("frostline:closed", JSON.stringify(next));
  };

  function move(p: Entry, category: string, before?: string) {
    if (
      p.id === before ||
      !(category === ungrouped || saved.groups.some((g) => g.name === category))
    )
      return;
    const next = entries.filter((row) => row.id !== p.id);
    const index = next.findIndex((row) => row.id === before);
    next.splice(index < 0 ? next.length : index, 0, { id: p.id, category });
    if (save({ ...saved, entries: next }) && closed.includes(category)) toggle(category);
  }
  function create(group: Group) {
    if (save({ groups: [...saved.groups, group], entries })) {
      if (closed.includes(group.name)) toggle(group.name);
      setCreating(false);
    }
  }
  function remove(name: string) {
    if (name === ungrouped) return;
    const next = entries.map((e) => (e.category === name ? { ...e, category: ungrouped } : e));
    if (
      save({ groups: saved.groups.filter((g) => g.name !== name), entries: next }) &&
      closed.includes(ungrouped)
    )
      toggle(ungrouped);
  }
  async function menu(e: MouseEvent<HTMLElement>) {
    if (!(e.target instanceof Element) || !e.currentTarget.contains(e.target)) return;
    const name = e.target.closest<HTMLElement>("[data-group-name]")?.dataset.groupName;
    if (
      !name &&
      e.target.closest(
        "button,input,textarea,a,[data-sidebar-row],.fl-card,[role=option],[contenteditable=true]",
      )
    )
      return;
    e.preventDefault();
    e.stopPropagation();
    const action = await showContextMenuFallback(
      [
        { id: "create", label: label("New group"), icon: "plus" },
        ...(name && name !== ungrouped
          ? [{ id: "delete", label: label("Delete group"), icon: "trash-2", destructive: true }]
          : []),
      ],
      { x: e.clientX, y: e.clientY },
      contextMenuSourceOf(e),
    );
    if (action === "create") {
      setError("");
      setCreating(true);
    }
    if (action === "delete" && name) remove(name);
  }
  return {
    label,
    expanded,
    toggleSingle,
    lookup,
    closed,
    toggle,
    move,
    ready: projects.length > 0 || saved.groups.length > 0,
    groups: saved.groups,
    menu,
    creating,
    create,
    cancel: () => setCreating(false),
    error,
  };
}
type ProjectGroups = ReturnType<typeof useProjectGroups>;
export function sections<F extends { group: SidebarProjectSnapshot }>(
  folders: readonly F[],
  rd: ProjectGroups,
) {
  if (!rd.ready) return [{ stage: "", folders, hidden: false }];
  return [...rd.groups.map((g) => g.name), ungrouped]
    .map((stage) => ({
      stage,
      hidden: rd.closed.includes(stage),
      folders: folders
        .filter((f) => (rd.lookup(f.group)?.category ?? ungrouped) === stage)
        .sort((a, b) => (rd.lookup(a.group)?.rank ?? 0) - (rd.lookup(b.group)?.rank ?? 0)),
    }))
    .filter((part) => part.stage !== ungrouped || part.folders.length > 0);
}
export function Stage({
  name,
  count,
  rd,
  dragged,
  finish,
}: {
  name: string;
  count: number;
  rd: ProjectGroups;
  dragged: SidebarProjectSnapshot | undefined;
  finish: () => void;
}) {
  const display =
    name === ungrouped || defaults.some((g) => g.name === name) ? rd.label(name) : name;
  const source = dragged && rd.lookup(dragged);
  const [over, setOver] = useState(false);
  const icon = rd.groups.find((g) => g.name === name)?.icon ?? "Folder";
  const Icon = name === ungrouped ? FolderOpen : Object.hasOwn(icons, icon) ? icons[icon]! : Folder;
  return (
    <li className="fl-stage" data-group-name={name}>
      <button
        type="button"
        aria-expanded={!rd.closed.includes(name)}
        data-over={over && !!source}
        onClick={() => rd.toggle(name)}
        onDragOver={(e) => {
          if (source) {
            e.preventDefault();
            e.dataTransfer.dropEffect = "move";
            setOver(true);
          }
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          if (!source) return;
          e.preventDefault();
          setOver(false);
          finish();
          void rd.move(source, name);
        }}
      >
        <ChevronRight size={13} aria-hidden />
        <Icon aria-hidden className="fl-status" data-status={name} size={16} />
        <strong title={display}>{display}</strong> <span>{count}</span>
      </button>
    </li>
  );
}

export function GroupDialog({ rd }: { rd: ProjectGroups }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [name, setName] = useState("");
  const [icon, setIcon] = useState("");
  const clean = name.trim();
  const duplicate =
    [ungrouped, rd.label(ungrouped), "未分组"].some(
      (n) => n.toLowerCase() === clean.toLowerCase(),
    ) ||
    rd.groups.some((g) =>
      [g.name, rd.label(g.name)].some((n) => n.toLowerCase() === clean.toLowerCase()),
    );
  const error = duplicate ? rd.label("Group name already exists") : rd.error;
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return createPortal(
    <dialog
      className="fl-group-dialog"
      ref={ref}
      aria-label={rd.label("New group")}
      onCancel={rd.cancel}
      onClick={(e) => {
        if (e.target === ref.current) rd.cancel();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (clean && !duplicate) rd.create({ name: clean, icon: icon || "Folder" });
        }}
      >
        <h2>{rd.label("New group")}</h2>
        <input
          autoFocus
          aria-label={rd.label("Group name")}
          placeholder={rd.label("Group name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {error && <div role="alert">{error}</div>}
        <div className="fl-icon-grid" role="group" aria-label={rd.label("Group icon")}>
          {Object.entries(icons).map(([key, Icon]) => (
            <button
              type="button"
              key={key}
              title={rd.label(key)}
              aria-label={rd.label(key)}
              aria-pressed={icon === key}
              onClick={() => setIcon(icon === key ? "" : key)}
            >
              <Icon size={18} />
            </button>
          ))}
        </div>
        <footer>
          <button type="button" onClick={rd.cancel}>
            {rd.label("Cancel")}
          </button>
          <button type="submit" disabled={!clean || duplicate}>
            {rd.label("Create")}
          </button>
        </footer>
      </form>
    </dialog>,
    document.body,
  );
}
