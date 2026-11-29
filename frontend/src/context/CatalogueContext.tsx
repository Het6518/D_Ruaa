import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { categoriesApi, publicProductsApi } from "../utils/api";
import type { Category, Product } from "../types/product";

const initialState = {
  products: [] as Product[],
  categories: [] as Category[],
  loading: true,
  categoryLoading: true,
  error: "",
  categoryError: "",
};
const CatalogueContext = createContext(initialState);

export function CatalogueProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(initialState);
  const { pathname } = useLocation();

  useEffect(() => {
    let controller: AbortController | undefined;

    function refresh() {
      controller?.abort();
      const request = new AbortController();
      controller = request;
      const { signal } = request;

      void categoriesApi.list(signal).then((categories) => {
        if (!signal.aborted) setState((current) => ({ ...current, categories, categoryLoading: false, categoryError: "" }));
      }).catch(() => {
        if (!signal.aborted) setState((current) => ({ ...current, categoryLoading: false, categoryError: "Categories are temporarily unavailable." }));
      });

      if (pathname.startsWith("/admin")) return;
      void publicProductsApi.getAll(signal).then((products) => {
        if (!signal.aborted) setState((current) => ({ ...current, products, loading: false, error: "" }));
      }).catch(() => {
        if (!signal.aborted) setState((current) => ({ ...current, products: [], loading: false, error: "The catalogue is temporarily unavailable." }));
      });
    }

    refresh();
    window.addEventListener("focus", refresh);
    window.addEventListener("catalogue-updated", refresh);
    return () => {
      controller?.abort();
      window.removeEventListener("focus", refresh);
      window.removeEventListener("catalogue-updated", refresh);
    };
  }, [pathname]);

  return <CatalogueContext.Provider value={state}>{children}</CatalogueContext.Provider>;
}

export function useCatalogue() {
  return useContext(CatalogueContext);
}
