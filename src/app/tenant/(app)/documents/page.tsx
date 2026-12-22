import { DOCUMENT_GROUP_LABELS, groupTenantDocuments, type DocumentGroupId } from "@/lib/tenant/documents";
import { formatIstDate } from "@/lib/tenant/format";
import { getTenantPortalContext, loadTenantDocuments } from "@/lib/tenant/session";

export const dynamic = "force-dynamic";

const GROUP_ORDER: DocumentGroupId[] = ["lease", "move_in", "other"];

export default async function TenantDocumentsPage() {
  const context = await getTenantPortalContext();
  if (context.kind !== "ready") return null;

  const documents =
    context.tenancy != null
      ? await loadTenantDocuments(context.tenancy.customer_property_id, context.tenancy.id)
      : [];
  const groups = groupTenantDocuments(documents);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-stone-900">Documents</h1>
        <p className="mt-1 text-sm text-stone-600">Only files RelyBricks has shared with you are listed here.</p>
      </div>

      {documents.length === 0 ? (
        <p className="rounded-2xl border border-stone-200 bg-white p-5 text-sm text-stone-600">
          No shared documents yet.
        </p>
      ) : (
        GROUP_ORDER.map((groupId) => {
          const items = groups[groupId];
          if (items.length === 0) return null;
          return (
            <section key={groupId} className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
              <h2 className="font-display text-lg font-semibold text-stone-900">
                {DOCUMENT_GROUP_LABELS[groupId]}
              </h2>
              <ul className="mt-3 space-y-3">
                {items.map((doc) => (
                  <li key={doc.id} className="flex flex-col gap-2 rounded-xl border border-stone-200 p-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium text-stone-900">{doc.file_name}</p>
                      <p className="text-xs text-stone-500">
                        {doc.content_type ?? "file"} · {formatIstDate(doc.created_at)}
                      </p>
                    </div>
                    <a
                      href={`/api/tenant/documents/${doc.id}`}
                      className="inline-flex rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-medium text-stone-900 hover:bg-stone-50"
                    >
                      View / Download
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
  );
}
