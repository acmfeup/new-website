import {
  Github,
  Globe,
  Instagram,
  Link,
  Linkedin,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getInitials } from "@/lib/initials";
import { LINK_TYPES, type LinkType, type TeamMember } from "@/lib/team";

const LINK_ICONS: Record<LinkType, LucideIcon> = {
  link: Link,
  github: Github,
  linkedin: Linkedin,
  instagram: Instagram,
  website: Globe,
};

function linkDisplay(type: string): { label: string; icon: LucideIcon } {
  const known = LINK_TYPES.find((t) => t.value === type);
  return known
    ? { label: known.label, icon: LINK_ICONS[known.value] }
    : { label: type, icon: Link };
}

interface MemberCardProps {
  member: TeamMember;
}

export default function MemberCard({ member }: MemberCardProps) {
  return (
    <Card className="h-full border-border hover:shadow-lg transition-shadow duration-300">
      <CardContent className="flex h-full flex-col items-center gap-4 text-center">
        {member.photoUrl ? (
          <Image
            src={member.photoUrl}
            alt=""
            width={128}
            height={128}
            unoptimized={member.photoUrl.startsWith("http")}
            className="size-32 rounded-full object-cover"
          />
        ) : (
          <div
            aria-hidden
            className="flex size-32 items-center justify-center rounded-full bg-primary/10 text-3xl font-semibold text-primary"
          >
            {getInitials(member.name)}
          </div>
        )}

        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-card-foreground wrap-break-word">
            {member.name}
          </h3>
          <p className="text-sm text-muted-foreground wrap-break-word">
            {member.role}
          </p>
        </div>

        <div className="mt-auto flex gap-2">
          {member.links.map((link, i) => {
            const { label, icon: Icon } = linkDisplay(link.type);

            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: its fineee
              <Button key={i} variant="ghost" size="icon" asChild>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${member.name} on ${label} (opens in a new tab)`}
                >
                  <Icon aria-hidden />
                </a>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
