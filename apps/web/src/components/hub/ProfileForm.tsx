"use client";

import { type SubmitEvent, useState, useTransition } from "react";
import MemberCard from "@/components/MemberCard";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { type ProfileUpdate, updateMyProfile } from "@/lib/hub";
import { LINK_TYPES, MAX_LINKS, type TeamMember } from "@/lib/team";

function toWebUrl(value: string): string | null {
  const trimmed = value.trim();
  const url =
    trimmed.startsWith("http://") || trimmed.startsWith("https://")
      ? trimmed
      : `https://${trimmed}`;
  return URL.canParse(url) ? url : null;
}

export default function ProfileForm({
  initialProfile,
}: {
  initialProfile: TeamMember;
}) {
  const [name, setName] = useState(initialProfile.name);
  const [photoUrl, setPhotoUrl] = useState(initialProfile.photoUrl ?? "");
  const [links, setLinks] = useState(() =>
    Array.from(
      { length: MAX_LINKS },
      (_, i) => initialProfile.links[i] ?? { type: "link", url: "" },
    ),
  );
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState<"saved" | "error">();
  const [pending, startTransition] = useTransition();

  const nameMissing = !name.trim();
  const badLinks = links.map(
    (link) => !!link.url.trim() && !toWebUrl(link.url),
  );

  const input: ProfileUpdate = {
    name: name.trim(),
    photoUrl: photoUrl.trim() || null,
    links: links.flatMap((link) => {
      const url = toWebUrl(link.url);
      return url ? [{ type: link.type, url }] : [];
    }),
  };

  function setLink(i: number, change: { type?: string; url?: string }) {
    setLinks(links.map((link, j) => (j === i ? { ...link, ...change } : link)));
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (nameMissing || badLinks.includes(true)) return;

    startTransition(async () => {
      try {
        await updateMyProfile(input);
        setStatus("saved");
      } catch {
        setStatus("error");
      }
    });
  }

  return (
    <div className="flex lg:flex-row flex-col gap-10 lg:items-start lg:gap-12">
      <form onSubmit={handleSubmit} className="flex-1">
        <FieldGroup>
          <Field invalid={submitted && nameMissing}>
            <FieldLabel htmlFor="name">Name</FieldLabel>
            <Input
              id="name"
              autoComplete="name"
              required
              aria-invalid={submitted && nameMissing}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <FieldError>
              {submitted && nameMissing && "Enter your name."}
            </FieldError>
          </Field>

          <Field>
            <FieldLabel htmlFor="photoUrl">Photo URL</FieldLabel>
            <Input
              id="photoUrl"
              type="url"
              placeholder="https://github.com/acmfeup.png"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
            />
          </Field>

          <FieldSet>
            <FieldLegend>Links</FieldLegend>
            {links.map((link, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: they're fixed rows (never re-ordered). its fineee
              <Field key={i} invalid={submitted && badLinks[i]}>
                <div className="flex gap-2">
                  <Select
                    aria-label={`Link ${i + 1} platform`}
                    value={link.type}
                    onChange={(e) => setLink(i, { type: e.target.value })}
                    className="w-30"
                  >
                    {LINK_TYPES.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </Select>
                  <Input
                    aria-label={`Link ${i + 1} URL`}
                    aria-invalid={submitted && badLinks[i]}
                    inputMode="url"
                    placeholder="https://..."
                    value={link.url}
                    onChange={(e) => setLink(i, { url: e.target.value })}
                  />
                </div>
                <FieldError>
                  {submitted &&
                    badLinks[i] &&
                    "Enter a web address, like example.com."}
                </FieldError>
              </Field>
            ))}
            <FieldDescription>
              Leave empty to skip. Max {MAX_LINKS} links.
            </FieldDescription>
          </FieldSet>

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save profile"}
            </Button>
            {status === "saved" && (
              <div className="text-sm">Profile saved.</div>
            )}
            <FieldError>
              {status === "error" &&
                "Couldn't save your profile. Please try again."}
            </FieldError>
          </div>
        </FieldGroup>
      </form>

      <section>
        <h2 className="text-sm font-medium text-muted-foreground mb-3">
          Preview
        </h2>
        <div className="w-full sm:w-64">
          <MemberCard
            member={{
              ...initialProfile,
              ...input,
              photoUrl: toWebUrl(photoUrl),
            }}
          />
        </div>
      </section>
    </div>
  );
}
