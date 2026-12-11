"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { ProfileForm } from "@/components/profile-form";

export function ProfileEditModal({ name, bio, email, role, avatarUrl, backgroundUrl, triggerLabel }: { name: string; bio: string; email: string; role: string; avatarUrl: string | null; backgroundUrl: string | null; triggerLabel?: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const close = useCallback(() => setOpen(false), []);
  const saved = useCallback(() => { setOpen(false); router.refresh(); }, [router]);
  return <>
    <button type="button" className={triggerLabel ? "profile-outline-link profile-edit-trigger" : "profile-settings-button"} onClick={() => setOpen(true)} aria-label={triggerLabel ?? "Edit profile settings"} title={triggerLabel ?? "Edit profile settings"}>{triggerLabel ?? "⚙"}</button>
    <Modal open={open} title="Edit your profile" onClose={close} className="profile-edit-modal" backdropClassName="profile-edit-modal-backdrop">
      <ProfileForm name={name} bio={bio} email={email} role={role} avatarUrl={avatarUrl} backgroundUrl={backgroundUrl} onSaved={saved} />
    </Modal>
  </>;
}
