import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, GraduationCap, LogOut, Moon, Sun, UserRound } from "lucide-react";
import api, { errorMessage } from "../lib/api";
import { ROLES, clearSession, logout } from "../lib/auth";
import { useConfirm, useSession, useTheme, useToast } from "../context/AppContext";
import { useTutorial } from "../components/Tutorial";
import useTitle from "../hooks/useTitle";
import { PageHead } from "../components/ui";

const THEMES = [
  { value: "light", label: "Light", hint: "Morning edition", icon: Sun },
  { value: "dark", label: "Dark", hint: "Evening edition", icon: Moon },
];

const Settings = () => {
  useTitle("Settings");
  const session = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { start } = useTutorial();
  const [deleting, setDeleting] = useState(false);
  const isAdmin = session.role === ROLES.ADMIN;

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const deleteAccount = async () => {
    const ok = await confirm({
      kicker: "Delete account",
      title: "Delete your NeighborAid account?",
      body: "Your profile, your requests and your project sign-ups are removed for good. Requests you were helping with go back on the noticeboard. This can't be undone.",
      confirmLabel: "Delete my account",
      cancelLabel: "Keep my account",
      tone: "danger",
    });
    if (!ok) return;
    setDeleting(true);
    try {
      await api.delete("/user/me");
      clearSession();
      toast("Your account has been deleted. Thank you for being a neighbor.");
      navigate("/", { replace: true });
    } catch (err) {
      toast(errorMessage(err, "We couldn't delete your account."), "error");
      setDeleting(false);
    }
  };

  return (
    <div className="container page page--narrow">
      <PageHead kicker="Your account" title="Settings" lede="Help, appearance and your account, all in one place." />

      <div className="stack">
        <section className="card card--pad setting" aria-labelledby="set-help">
          <div>
            <h2 id="set-help">Need a tutorial?</h2>
            <p className="small text-2">
              Take a one-minute guided tour of NeighborAid.
              {!isAdmin && (
                <>
                  {" "}
                  Still stuck? <Link to="/contact">Write to the team</Link>.
                </>
              )}
            </p>
          </div>
          <button type="button" className="btn btn--primary" onClick={start}>
            <GraduationCap size={18} /> Take the tutorial
          </button>
        </section>

        <section className="card card--pad setting" aria-labelledby="set-theme">
          <div>
            <h2 id="set-theme">Appearance</h2>
            <p className="small text-2">Remembered in this browser.</p>
          </div>
          <div className="segmented segmented--2" role="radiogroup" aria-labelledby="set-theme">
            {THEMES.map((t) => (
              <label key={t.value} className={`segmented__option ${theme === t.value ? "is-selected" : ""}`}>
                <input type="radio" name="theme" value={t.value} checked={theme === t.value} onChange={() => setTheme(t.value)} />
                <strong>
                  <t.icon size={16} aria-hidden="true" /> {t.label}
                </strong>
                <span>{t.hint}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="card card--pad setting" aria-labelledby="set-account">
          <div>
            <h2 id="set-account">Account</h2>
            <p className="small text-2 setting__email">Signed in as {session.email}</p>
            <Link to="/user-profile" className="arrow-link">
              <UserRound size={15} aria-hidden="true" /> View or edit your profile <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
          <button type="button" className="btn" onClick={handleLogout}>
            <LogOut size={16} /> Log out
          </button>
        </section>

        {!isAdmin && (
          <section className="card card--pad danger-zone" aria-labelledby="danger-title">
            <h2 id="danger-title" className="danger-zone__title">
              Leaving NeighborAid?
            </h2>
            <p className="small text-2">You can delete your account and everything attached to it at any time.</p>
            <button type="button" className="btn btn--danger" onClick={deleteAccount} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete my account"}
            </button>
          </section>
        )}
      </div>
    </div>
  );
};

export default Settings;
