import type { AiModel, User } from "@shared/types";
import mark from "../../mark.svg";
import { TitleBar } from "../ui/TitleBar";
import { AccountMenu } from "./AccountMenu";
import { BalancePill } from "./BalancePill";
import { Breadcrumbs } from "./Breadcrumbs";
import { ProjectMenu } from "./ProjectMenu";
import { useMenu } from "./useMenu";

type WorkbenchTitleBarProps = {
  user: User | null;
  root: string;
  projectName: string;
  recent: string[];
  path: string;
  model: AiModel | null;
  balances: Record<string, number>;
  onSwitchProject: (path: string | null) => Promise<void>;
  onSignIn: () => void;
  onOpenMarket: (model?: string) => void;
};

export function WorkbenchTitleBar(props: WorkbenchTitleBarProps) {
  const { menu, toggle } = useMenu();
  const { user, model } = props;

  return (
    <TitleBar>
      <img src={mark} alt="Stargem" width={20} height={24} style={{ flex: "none" }} />
      <ProjectMenu
        projectName={props.projectName}
        root={props.root}
        recent={props.recent}
        open={menu === "project"}
        onToggle={() => toggle("project")}
        onSwitchProject={props.onSwitchProject}
      />
      <Breadcrumbs path={props.path} />
      <div className="grow" />
      {model && (
        <BalancePill
          model={model}
          balance={props.balances[model.id] ?? 0}
          guest={user === null}
          onSignIn={props.onSignIn}
          onBuy={() => props.onOpenMarket(model.id)}
        />
      )}
      <AccountMenu
        user={user}
        open={menu === "account"}
        onToggle={() => toggle("account")}
        onSignIn={props.onSignIn}
        onOpenMarket={() => props.onOpenMarket()}
      />
    </TitleBar>
  );
}
