import { useState, type FormEvent } from "react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { useCatalogue } from "../../context/CatalogueContext";
import { categoriesApi } from "../../utils/api";

export function AdminCategories() {
  const { categories, categoryLoading, categoryError } = useCatalogue();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const category = await categoriesApi.create(name);
      setNotice(`${category.name} is now available in the catalogue.`);
      setName("");
      window.dispatchEvent(new Event("catalogue-updated"));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "The category could not be created.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AdminLayout>
      <h1 className="editorial-title">Categories</h1>
      <form className="panel mt-6 grid max-w-lg gap-4 p-5" onSubmit={create}>
        <label className="field-label">
          New category name
          <input className="field" value={name} onChange={(event) => setName(event.target.value)} minLength={2} maxLength={80} required />
        </label>
        <button className="btn-dark justify-self-start" disabled={busy}>{busy ? "Adding category…" : "Add category"}</button>
        {notice && <p className="text-sm text-cocoa" role="status">{notice}</p>}
        {error && <p className="text-sm text-clay" role="alert">{error}</p>}
      </form>
      <section className="mt-8 max-w-lg" aria-label="Existing categories">
        <h2 className="font-display text-3xl">Catalogue categories</h2>
        {categoryLoading && <p className="mt-3 text-muted" role="status">Loading categories…</p>}
        {categoryError && <p className="mt-3 text-clay" role="alert">{categoryError}</p>}
        <ul className="mt-3 divide-y divide-border border-y border-border">
          {categories.map((category) => <li key={category.slug} className="py-3">{category.name}</li>)}
        </ul>
      </section>
    </AdminLayout>
  );
}
