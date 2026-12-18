import { FiMic } from "react-icons/fi";
import { useLanguage } from "./language";
export function MemorialEntry({ open }: { open: () => void }) {
  const { t } = useLanguage();
  const label = t("Homenaje");
  return (
    <button
      className="memorial-entry"
      onClick={(event) => {
        event.currentTarget.focus({ preventScroll: true });
        open();
      }}
      aria-haspopup="dialog"
      aria-label={label}
      title={label}
    >
      <FiMic aria-hidden="true" />
      <b>{label}</b>
    </button>
  );
}
