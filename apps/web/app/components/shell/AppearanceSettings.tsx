// 外观与字体设置：侧边栏「更多」菜单里的三个设置模块（外观模式、字体、字号），
// 我的 页的字号行也复用这里的 FontSizeTabs。偏好存 localStorage，见 lib/local-state。
import type { ReactNode } from "react";
import { IconCheck } from "../icons";
import { L, useT } from "../../lib/i18n";
import {
  setFontPreference,
  setFontSizePreference,
  setThemePreference,
  useFontPreference,
  useFontSizePreference,
  useThemePreference,
  type FontPreference,
} from "../../lib/local-state";

/** 三个外观模式的小预览卡：缩略图画的是各模式自己的样子，不随当前主题变。 */
function ThemeCards() {
  const pref = useThemePreference();
  const t = useT();
  const current = pref ?? "system";
  const options = [
    { key: "light", label: L("浅色", "Light"), thumb: "bg-white ring-[#dce5df] text-[#9fb3aa]" },
    { key: "dark", label: L("深色", "Dark"), thumb: "bg-[#101c19] ring-[#30463b] text-[#4a6459]" },
    {
      key: "system",
      label: L("跟随系统", "System"),
      thumb: "bg-[linear-gradient(90deg,#ffffff_50%,#101c19_50%)] ring-[#30463b] text-[#5f7a6d]",
    },
  ] as const;
  return (
    <div className="grid grid-cols-3 gap-1">
      {options.map((o) => {
        const active = current === o.key;
        return (
          <button
            key={o.key}
            type="button"
            aria-pressed={active}
            onClick={() => setThemePreference(o.key === "system" ? null : o.key)}
            className={`relative flex flex-col items-center gap-1 rounded-control p-1 ring-1 transition-colors ${
              active ? "bg-accent-soft ring-accent" : "ring-transparent hover:bg-bg-muted"
            }`}
          >
            <span aria-hidden="true" className={`flex h-8 w-full flex-col justify-center gap-[3px] rounded-[5px] px-1.5 ring-1 ${o.thumb}`}>
              <span className="h-[3px] w-3/5 rounded-full bg-[#123f35]/60" />
              <span className="h-[3px] w-4/5 rounded-full bg-current opacity-60" />
            </span>
            <span className={`flex items-center justify-center gap-0.5 whitespace-nowrap text-ui-micro-8 ${active ? "font-medium text-accent" : "text-ink-3"}`}>
              {t(o.label)}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** 字体的三个选项在 180px 侧栏里排不下分段按钮，用三行单选：选中行墨绿字加勾。 */
function FontRows() {
  const font = useFontPreference();
  const t = useT();
  const options: Array<{ key: FontPreference; label: ReturnType<typeof L> }> = [
    { key: null, label: L("默认", "Default") },
    { key: "browser", label: L("系统", "System") },
    { key: "source-han", label: L("思源黑体", "Noto Sans SC") },
  ];
  return (
    <div className="flex flex-col gap-0.5">
      {options.map((o) => {
        const active = font === o.key;
        return (
          <button
            key={String(o.key)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setFontPreference(o.key)}
            className={`flex h-7 items-center justify-between gap-1 rounded-control px-2 text-ui-label transition-colors ${
              active ? "font-medium text-accent" : "text-ink-3 hover:bg-bg-muted hover:text-ink"
            }`}
          >
            {t(o.label)}
            {active && <IconCheck size={12} />}
          </button>
        );
      })}
    </div>
  );
}

/** 字号：小/中/大三档，中为设计基准（无存储值）。 */
export function FontSizeTabs({ className = "" }: { className?: string }) {
  const size = useFontSizePreference();
  const t = useT();
  const active = size ?? "medium";
  const options = [
    { key: "small", label: L("小", "Small") },
    { key: "medium", label: L("中", "Medium") },
    { key: "large", label: L("大", "Large") },
  ] as const;
  return (
    <div className={`grid grid-cols-3 gap-1 ${className}`}>
      {options.map((o) => {
        const on = active === o.key;
        return (
          <button
            key={o.key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => setFontSizePreference(o.key === "medium" ? null : o.key)}
            className={`h-7 rounded-control border text-ui-caption-sm transition-colors ${
              on ? "border-accent bg-accent-soft font-medium text-accent" : "border-line text-ink-3 hover:bg-bg-muted hover:text-ink"
            }`}
          >
            {t(o.label)}
          </button>
        );
      })}
    </div>
  );
}

function ModuleLabel({ children }: { children: ReactNode }) {
  return <div className="px-0.5 text-ui-caption text-ink-4">{children}</div>;
}

/** 侧边栏「更多」菜单里的设置区：外观模式、字体、字号三个模块，紧凑竖排。 */
export function AppearanceSettings() {
  const t = useT();
  return (
    <div className="flex flex-col gap-1.5 px-2.5 pb-1">
      <ModuleLabel>{t("外观", "Appearance")}</ModuleLabel>
      <ThemeCards />
      <ModuleLabel>{t("字体", "Font")}</ModuleLabel>
      <FontRows />
      <ModuleLabel>{t("字号", "Font size")}</ModuleLabel>
      <FontSizeTabs />
    </div>
  );
}
