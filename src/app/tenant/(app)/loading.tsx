export default function TenantLoading() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-40 rounded-lg bg-stone-200" />
      <div className="h-36 rounded-2xl bg-stone-200" />
      <div className="h-24 rounded-2xl bg-stone-200" />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="h-24 rounded-2xl bg-stone-200" />
        <div className="h-24 rounded-2xl bg-stone-200" />
        <div className="h-24 rounded-2xl bg-stone-200" />
      </div>
    </div>
  );
}
