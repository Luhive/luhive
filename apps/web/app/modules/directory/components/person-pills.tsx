import { Badge } from "~/shared/components/ui/badge";
import { cn } from "~/shared/lib/utils/cn";
import {
	ROLE_ICON,
	TYPE_ICON,
	type DirectoryIcon,
} from "~/modules/directory/components/directory-icons";
import type {
	InmergeRole,
	PersonType,
} from "~/modules/directory/model/directory.types";
import {
	ROLE_LABEL,
	TYPE_LABEL,
} from "~/modules/directory/model/inmerge-2026-content";

/** Keynotes and INBattle judges are the only pills in orange. */
const HOT_ROLES: ReadonlySet<string> = new Set(["keynote", "judge"]);

function Pill({
	icon: Icon,
	hot = false,
	children,
}: {
	icon?: DirectoryIcon;
	hot?: boolean;
	children: React.ReactNode;
}) {
	return (
		<Badge
			variant="outline"
			className={cn(
				"gap-1 rounded-full px-1.5 py-0 text-[11.5px] leading-[18px] font-medium",
				hot ? "border-primary bg-primary/10 text-foreground" : "border-border text-foreground",
			)}
		>
			{Icon ? (
				<Icon
					size={12}
					className={hot ? "text-primary" : "text-muted-foreground"}
				/>
			) : null}
			{children}
		</Badge>
	);
}

export function TypePill({ type }: { type: PersonType }) {
	return <Pill icon={TYPE_ICON[type]}>{TYPE_LABEL[type] ?? type}</Pill>;
}

export function RolePills({ roles }: { roles: InmergeRole[] }) {
	return (
		<>
			{roles.map((role) => (
				<Pill key={role} icon={ROLE_ICON[role]} hot={HOT_ROLES.has(role)}>
					{ROLE_LABEL[role] ?? role}
				</Pill>
			))}
		</>
	);
}

export function Initials({
	value,
	size = "sm",
	className,
}: {
	value: string;
	size?: "sm" | "lg";
	className?: string;
}) {
	return (
		<span
			aria-hidden="true"
			className={cn(
				"grid shrink-0 place-items-center rounded-full bg-muted font-semibold text-muted-foreground",
				size === "lg" ? "size-12 text-[15px]" : "size-6 text-[10px]",
				className,
			)}
		>
			{value}
		</span>
	);
}
