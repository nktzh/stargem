import mark from "../../mark.svg";

const DIALOG_LEAD = "Вход откроет платные модели и покупку токенов. Открытые файлы и агенты останутся на месте.";
const SCREEN_LEAD = "Пришлём ссылку для входа на Вашу почту.";

export function LoginHeader({ dialog }: { dialog: boolean }) {
  return (
    <header style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div className="row" style={{ gap: 6 }}>
        <img src={mark} alt="Stargem" width={27} height={32} style={{ display: "block", height: 32, width: "auto" }} />
        <h1 className="login-title" id="login-title">
          Вход
        </h1>
      </div>
      <p className="lead">{dialog ? DIALOG_LEAD : SCREEN_LEAD}</p>
    </header>
  );
}
