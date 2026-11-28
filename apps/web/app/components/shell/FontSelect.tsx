import { Select } from "../ui/Controls";
import { setFontPreference, useFontPreference, type FontPreference } from "../../lib/local-state";
import { useT } from "../../lib/i18n";

/** The reader's font: the site's default, the device's own, or 思源黑体 (我的 page and the desktop 更多 menu). */
export function FontSelect() {
  const font = useFontPreference();
  const t = useT();
  return (
    <Select aria-label={t("字体", "Font")} value={font ?? "system"} onChange={(e) => setFontPreference(e.target.value === "system" ? null : (e.target.value as FontPreference))}>
      <option value="system">{t("默认", "Default")}</option>
      <option value="browser">{t("系统字体", "System font")}</option>
      <option value="source-han">{t("思源黑体", "Noto Sans SC")}</option>
    </Select>
  );
}
