"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/modal";
import { ProfileForm } from "@/components/profile-form";

export function ProfileEditModal({ name, bio, email, role }: { name: string; bio: string; email: string; role: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const close = useCallback(() => setOpen(false), []);
  const saved = useCallback(() => { setOpen(false); router.refresh(); }, [router]);
  return <>
    <button type="button" className="profile-settings-button" onClick={() => setOpen(true)} aria-label="Edit profile settings" title="Edit profile settings">⚙</button>
    <Modal open={open} title="Edit your profile" onClose={close}>
      <ProfileForm name={name} bio={bio} email={email} role={role} onSaved={saved} />
    </Modal>
  </>;
}
