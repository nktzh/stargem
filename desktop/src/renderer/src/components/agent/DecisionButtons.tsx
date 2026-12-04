import { Icon } from "../ui/Icon";

type DecisionButtonsProps = {
  acceptIcon: string;
  acceptLabel: string;
  rejectIcon: string;
  onAccept: () => void;
  onReject: () => void;
};

const FILL = { flex: 1, justifyContent: "center" } as const;

export function DecisionButtons({ acceptIcon, acceptLabel, rejectIcon, onAccept, onReject }: DecisionButtonsProps) {
  return (
    <div className="row" style={{ gap: 4, paddingTop: 4 }}>
      <button className="btn primary sm" style={FILL} onClick={onAccept}>
        <Icon name={acceptIcon} size={16} />
        {acceptLabel}
      </button>
      <button className="btn ghost sm" style={FILL} onClick={onReject}>
        <Icon name={rejectIcon} size={16} />
        Отклонить
      </button>
    </div>
  );
}
