import { useEffect, useState } from "react";
import type { AuthState } from "@shared/types";
import { Login } from "./components/auth/Login";
import { Welcome } from "./components/welcome/Welcome";
import { Workbench } from "./components/workbench/Workbench";
import { api } from "./lib/api";

export function App() {
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [project, setProject] = useState<string | null | undefined>(undefined);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    void api.auth.state().then(setAuth);
    void api.project.current().then(setProject);
    return api.auth.onChange(setAuth);
  }, []);

  useEffect(() => {
    if (auth?.status === "signed_in" || auth?.status === "signed_out") setLoginOpen(false);
  }, [auth]);

  if (!auth || project === undefined) return null;
  const inApp = auth.status === "signed_in" || auth.status === "guest" || (auth.status === "waiting" && auth.guest);
  if (!inApp) return <Login state={auth} />;

  const user = auth.status === "signed_in" ? auth.user : null;
  const showLogin = !user && (loginOpen || auth.status === "waiting");
  const signIn = () => setLoginOpen(true);

  return (
    <>
      {project ? (
        <Workbench
          key={project}
          user={user}
          root={project}
          onSignIn={signIn}
          onSwitchProject={async (path) => {
            await api.project.close();
            setProject(path ? await api.project.open(path) : null);
          }}
        />
      ) : (
        <Welcome user={user} onOpen={setProject} onSignIn={signIn} />
      )}
      {showLogin && <Login state={auth} onClose={() => setLoginOpen(false)} />}
    </>
  );
}
