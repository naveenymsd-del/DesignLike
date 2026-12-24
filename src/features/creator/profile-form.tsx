"use client";

import { useId, useState } from "react";
import { updateProfileAction } from "./actions";
import { useFormAction } from "./use-form-action";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { FormMessage, fieldError, fieldProps } from "./form-bits";
import { AVATARS_BUCKET, AVATAR_RULE, checkUpload, formatBytes, safeFileName } from "./constants";

export interface ProfileValues {
  displayName: string;
  username: string;
  bio: string;
  website: string;
  avatarUrl: string;
}

export function ProfileForm({ userId, initial }: { userId: string; initial: ProfileValues }) {
  const [state, onSubmit, pending] = useFormAction(updateProfileAction);
  const [avatarUrl, setAvatarUrl] = useState(initial.avatarUrl);
  const [avatarStatus, setAvatarStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [uploading, setUploading] = useState(false);
  const avatarInputId = useId();

  async function uploadAvatar(file: File) {
    const problem = checkUpload(AVATAR_RULE, file);
    if (problem) {
      setAvatarStatus({ ok: false, message: problem });
      return;
    }
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setAvatarStatus({ ok: false, message: "Uploads need Supabase to be configured." });
      return;
    }
    setUploading(true);
    // Storage RLS: users write only under their own "<uid>/" folder.
    const path = `${userId}/avatar-${Date.now()}-${safeFileName(file.name)}`;
    const { error } = await supabase.storage.from(AVATARS_BUCKET).upload(path, file, { contentType: file.type, upsert: false });
    setUploading(false);
    if (error) {
      setAvatarStatus({ ok: false, message: `The upload failed: ${error.message}.` });
      return;
    }
    setAvatarUrl(supabase.storage.from(AVATARS_BUCKET).getPublicUrl(path).data.publicUrl);
    setAvatarStatus({ ok: true, message: "Avatar uploaded. Save your profile to use it." });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
      <FormMessage state={state} />
      <input type="hidden" name="avatarUrl" value={avatarUrl} />

      <div className="flex flex-wrap items-center gap-5">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- user upload from Supabase Storage; not configured for next/image
          <img src={avatarUrl} alt="Your avatar" className="size-20 rounded-full border border-rule object-cover" />
        ) : (
          <div className="grid size-20 place-items-center rounded-full border border-dashed border-rule text-xs text-graphite">No avatar</div>
        )}
        <div className="flex flex-col gap-1.5">
          <label htmlFor={avatarInputId} className="text-sm font-medium">
            Avatar
          </label>
          <input
            id={avatarInputId}
            type="file"
            accept={[...AVATAR_RULE.extensions, ...AVATAR_RULE.mimeTypes].join(",")}
            aria-describedby={`${avatarInputId}-hint${fieldError(state, "avatarUrl") ? " avatarUrl-error" : ""}`}
            disabled={uploading}
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void uploadAvatar(f);
            }}
            className="text-sm file:mr-3 file:rounded-control file:border file:border-rule file:bg-sheet-2 file:px-3 file:py-1.5 file:text-sm file:text-ink"
          />
          <p id={`${avatarInputId}-hint`} className="text-xs text-graphite">
            PNG, JPEG, WebP or AVIF, up to {formatBytes(AVATAR_RULE.maxBytes)}.
          </p>
          {fieldError(state, "avatarUrl") && (
            <p id="avatarUrl-error" role="alert" className="text-xs font-medium text-danger">
              {fieldError(state, "avatarUrl")}
            </p>
          )}
          {avatarUrl && (
            <Button size="sm" variant="ghost" className="self-start" onClick={() => setAvatarUrl("")}>
              Remove avatar
            </Button>
          )}
        </div>
      </div>
      <div aria-live="polite">{avatarStatus && <Notice tone={avatarStatus.ok ? "success" : "danger"} title={avatarStatus.message} />}</div>

      <Field id="displayName" label="Display name" error={fieldError(state, "displayName")}>
        <Input {...fieldProps(state, "displayName")} defaultValue={initial.displayName} maxLength={80} required autoComplete="name" />
      </Field>
      <Field id="username" label="Username" hint="Your public page lives at /creators/your-username. 3–32 lower-case letters, numbers, hyphens or underscores." error={fieldError(state, "username")}>
        <Input {...fieldProps(state, "username", true)} defaultValue={initial.username} maxLength={32} required autoComplete="username" />
      </Field>
      <Field id="bio" label="Bio" hint="Up to 2,000 characters." error={fieldError(state, "bio")}>
        <Textarea {...fieldProps(state, "bio", true)} defaultValue={initial.bio} maxLength={2000} />
      </Field>
      <Field id="website" label="Website" error={fieldError(state, "website")}>
        <Input {...fieldProps(state, "website")} type="url" inputMode="url" placeholder="https://" defaultValue={initial.website} maxLength={2048} />
      </Field>
      <Button type="submit" variant="ink" disabled={pending || uploading} className="self-start">
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
