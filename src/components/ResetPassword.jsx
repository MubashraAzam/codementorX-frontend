import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { apiRequest } from "../utils/api";
import "./landing/resetPassword.css";

/**
 * ResetPassword — opened from the "Reset your password" email (/reset-password/:token).
 * The student types a new password twice; the server checks the token and the password rule.
 */
const RULES = [
  { test: (p) => p.length >= 8, label: "8+ characters" },
  { test: (p) => /[A-Z]/.test(p), label: "an upper case letter" },
  { test: (p) => /[a-z]/.test(p), label: "a lower case letter" },
  { test: (p) => /\d/.test(p), label: "a number" },
  { test: (p) => /[^A-Za-z0-9]/.test(p), label: "a special character" },
];

export default function ResetPassword() {
  const { token } = useParams();
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState({ status: "form", message: "" });
  const theme = (() => { try { return localStorage.getItem("cmx-theme") || "light"; } catch { return "light"; } })();

  const missing = RULES.filter((r) => !r.test(pw));
  const canSubmit = !missing.length && pw === pw2 && state.status !== "saving";

  async function submit(e) {
    e.preventDefault();
    if (!canSubmit) return;
    setState({ status: "saving", message: "" });
    try {
      const res = await apiRequest("/api/auth/reset-password", { method: "POST", body: { token, password: pw }, auth: false });
      setState({ status: "done", message: res.message });
    } catch (err) {
      setState({ status: "form", message: err.message || "Could not change the password. Please try again." });
    }
  }

  return (
    <div className="cmxrp" data-theme={theme}>
      <div className="rp-card">
        <div className="rp-brand"><i>&gt;_</i>CodeMentor<span>-X</span></div>
        {state.status === "done" ? (
          <>
            <div className="rp-ok" aria-hidden="true">✓</div>
            <h1>Password changed</h1>
            <p className="rp-sub">{state.message}</p>
            <Link to="/?login=1" className="rp-btn">Go to log in</Link>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <h1>Choose a new password</h1>
            <p className="rp-sub">After this, you will be logged out on every device and can log in with the new password.</p>
            <label className="rp-lbl" htmlFor="rp-pw">New password</label>
            <div className="rp-inp">
              <input id="rp-pw" type={show ? "text" : "password"} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} maxLength={128} />
              <button type="button" onClick={() => setShow((s) => !s)}>{show ? "Hide" : "Show"}</button>
            </div>
            <ul className="rp-rules">
              {RULES.map((r) => <li key={r.label} className={r.test(pw) ? "on" : ""}>{r.label}</li>)}
            </ul>
            <label className="rp-lbl" htmlFor="rp-pw2">Type it again</label>
            <div className="rp-inp">
              <input id="rp-pw2" type={show ? "text" : "password"} autoComplete="new-password" value={pw2} onChange={(e) => setPw2(e.target.value)} maxLength={128} />
            </div>
            {pw2 && pw !== pw2 && <p className="rp-err">The two passwords are not the same.</p>}
            {state.message && <p className="rp-err" role="alert">{state.message}</p>}
            <button type="submit" className="rp-btn" disabled={!canSubmit}>{state.status === "saving" ? "Saving…" : "Save new password"}</button>
            <Link to="/" className="rp-link">Back to the home page</Link>
          </form>
        )}
      </div>
    </div>
  );
}
