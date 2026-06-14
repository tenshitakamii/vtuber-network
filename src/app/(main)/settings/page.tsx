"use client";

import React, { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { updateProfile, changePassword } from "@/app/actions/profile";
import { Save, Lock, Check } from "lucide-react";

export default function SettingsPage() {
  const { user, updateUser } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [bannerUrl, setBannerUrl] = useState(user?.bannerUrl || "");
  const [streamUrl, setStreamUrl] = useState(user?.streamUrl || "");
  const [scheduleText, setScheduleText] = useState(user?.scheduleText || "");
  const [commissionInfo, setCommissionInfo] = useState(user?.commissionInfo || "");
  const [saved, setSaved] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState("");

  const handleSave = async () => {
    if (!user) return;
    const res = await updateProfile(user.id, { displayName, bio, avatarUrl, bannerUrl, streamUrl, scheduleText, commissionInfo });
    if (res.success) {
      updateUser({ displayName, bio, avatarUrl, bannerUrl, streamUrl, scheduleText, commissionInfo });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  const handleChangePw = async () => {
    if (!user) return;
    const res = await changePassword(user.id, currentPw, newPw);
    setPwMsg(res.success ? "✅ Đổi mật khẩu thành công!" : `❌ ${res.error}`);
    if (res.success) { setCurrentPw(""); setNewPw(""); }
  };

  const Field = ({ label, value, onChange, type = "text", textarea = false }: { label: string; value: string; onChange: (v: string) => void; type?: string; textarea?: boolean }) => (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-bold uppercase tracking-wider text-text-muted">{label}</label>
      {textarea ? (
        <textarea value={value} onChange={(e) => onChange(e.target.value)} rows={3}
          className="bg-bg-dark border border-border-dark rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary resize-none" />
      ) : (
        <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
          className="bg-bg-dark border border-border-dark rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-primary" />
      )}
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-45 glass-panel border-b border-border-dark px-4 py-3.5 backdrop-blur">
        <h2 className="font-heading text-lg tracking-wider text-white uppercase">Cài đặt</h2>
        <span className="text-[10px] text-text-muted font-bold">Chỉnh sửa hồ sơ cá nhân</span>
      </header>

      <div className="p-4 flex flex-col gap-6">
        <div className="flex flex-col gap-4 p-4 border border-border-dark rounded-2xl bg-bg-card/20">
          <h3 className="font-heading text-sm text-white uppercase tracking-wider">Thông tin hồ sơ</h3>
          <Field label="Tên hiển thị" value={displayName} onChange={setDisplayName} />
          <Field label="Tiểu sử" value={bio} onChange={setBio} textarea />
          <Field label="Avatar URL" value={avatarUrl} onChange={setAvatarUrl} />
          <Field label="Banner URL" value={bannerUrl} onChange={setBannerUrl} />
          {user?.role === "VTUBER" && (
            <>
              <Field label="Link Stream" value={streamUrl} onChange={setStreamUrl} />
              <Field label="Lịch Stream" value={scheduleText} onChange={setScheduleText} />
              <Field label="Commission Info" value={commissionInfo} onChange={setCommissionInfo} textarea />
            </>
          )}
          <button onClick={handleSave} className="w-full py-3 rounded-xl font-heading text-sm uppercase block-btn-primary cursor-pointer flex items-center justify-center gap-2">
            {saved ? <><Check className="w-4 h-4" /> Đã lưu!</> : <><Save className="w-4 h-4" /> Lưu thay đổi</>}
          </button>
        </div>

        <div className="flex flex-col gap-4 p-4 border border-border-dark rounded-2xl bg-bg-card/20">
          <h3 className="font-heading text-sm text-white uppercase tracking-wider flex items-center gap-1.5"><Lock className="w-4 h-4" /> Đổi mật khẩu</h3>
          <Field label="Mật khẩu hiện tại" value={currentPw} onChange={setCurrentPw} type="password" />
          <Field label="Mật khẩu mới (tối thiểu 8 ký tự)" value={newPw} onChange={setNewPw} type="password" />
          {pwMsg && <p className="text-xs">{pwMsg}</p>}
          <button onClick={handleChangePw} disabled={!currentPw || !newPw} className="w-full py-3 rounded-xl font-heading text-sm uppercase block-btn-cta cursor-pointer disabled:opacity-50">
            Đổi mật khẩu
          </button>
        </div>
      </div>
    </>
  );
}
