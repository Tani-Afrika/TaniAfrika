import Link from 'next/link';
import type { ComponentType, SVGProps } from 'react';
import { ChevronRightIcon } from './DriverIcons';

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-col gap-2 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow ? (
          <p className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-[#006044] sm:block sm:text-xs">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="font-display text-xl font-extrabold tracking-tight text-[#1F1B17] sm:mt-0.5 sm:text-3xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 text-xs text-[#3F4943] sm:text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  icon: Icon,
  value,
  label,
  helper,
}: {
  icon: Icon;
  value: string | number;
  label: string;
  helper: string;
}) {
  return (
    <article className="native-card native-press rounded-[22px] border border-[#BEC9C1] bg-white p-3.5 transition hover:border-[#006044]/40 sm:p-4">
      <div className="flex items-center justify-between">
        <span className="grid h-8 w-8 place-items-center rounded-[12px] bg-[#D6F8DF] text-[#006044] sm:h-9 sm:w-9">
          <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
        </span>
        <span className="max-w-[90px] truncate text-right text-[10px] font-medium text-[#7A9080] sm:max-w-none sm:text-xs">
          {helper}
        </span>
      </div>
      <div className="mt-2.5">
        <p className="font-display text-lg font-extrabold tracking-tight tabular-nums text-[#1F1B17] sm:text-2xl">
          {value}
        </p>
        <p className="truncate text-[11px] font-semibold text-[#3F4943] sm:text-xs">
          {label}
        </p>
      </div>
    </article>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  href,
  actionLabel,
}: {
  icon: Icon;
  title: string;
  description: string;
  href?: string;
  actionLabel?: string;
}) {
  return (
    <div className="native-card rounded-[22px] border border-dashed border-[#BEC9C1] bg-[#FDF8F0] p-6 text-center sm:p-10">
      <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-[#D6F8DF] text-[#006044] sm:h-12 sm:w-12">
        <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
      </span>
      <h3 className="mt-3 text-sm font-bold text-[#1F1B17] sm:text-base">{title}</h3>
      <p className="mx-auto mt-1 max-w-sm text-xs text-[#3F4943] sm:text-sm">{description}</p>
      {href && actionLabel ? (
        <Link
          href={href}
          className="native-press mt-4 inline-flex h-9 items-center rounded-full bg-[#006044] px-5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#014D36]"
        >
          {actionLabel}
        </Link>
      ) : null}
    </div>
  );
}

export function ActionCard({
  icon: Icon,
  title,
  description,
  href,
}: {
  icon: Icon;
  title: string;
  description?: string;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="native-card native-press group flex items-center gap-3 rounded-[18px] border border-[#BEC9C1] bg-white px-3.5 py-3 transition hover:border-[#006044]/40 hover:shadow-xs sm:px-4 sm:py-3.5"
    >
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[12px] bg-[#D6F8DF] text-[#006044] sm:h-9 sm:w-9">
        <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-bold text-[#1F1B17] sm:text-sm">{title}</span>
        {description ? (
          <span className="mt-0.5 block truncate text-[11px] text-[#3F4943] sm:text-xs">{description}</span>
        ) : null}
      </span>
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#EAE1DA] text-[#3F4943] transition group-hover:bg-[#006044] group-hover:text-white sm:h-7 sm:w-7">
        <ChevronRightIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
      </span>
    </Link>
  );
}
