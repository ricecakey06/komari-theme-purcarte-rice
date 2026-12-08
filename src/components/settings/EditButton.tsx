import { Palette } from "lucide-react";
import { preloadSettingsPanel } from "@/utils/preload";

interface EditButtonProps {
  onClick: () => void;
}

const EditButton = ({ onClick }: EditButtonProps) => {
  return (
    <button
      type="button"
      className="tg-btn"
      data-icon=""
      aria-label="编辑主题配置"
      title="编辑主题配置"
      onMouseEnter={preloadSettingsPanel}
      onFocus={preloadSettingsPanel}
      onClick={onClick}
    >
      <Palette size={16} aria-hidden="true" />
    </button>
  );
};

export default EditButton;
