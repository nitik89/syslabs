/** Title block at the top of every browsing page, with an optional control on the right. */
export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-5 px-6 pb-8 pt-10 sm:flex-row sm:items-end sm:justify-between md:px-10">
      <div className="space-y-2">
        <h1 className="text-balance text-3xl font-semibold tracking-[-0.02em]">{title}</h1>
        {description && <p className="max-w-2xl text-pretty text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  );
}
