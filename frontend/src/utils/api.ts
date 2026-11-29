import type { Category, Product } from "../types/product";

export const API_ORIGIN = (import.meta.env.VITE_PAYMENT_API_URL ?? "").trim().replace(/\/+$/, "");
const API_BASE = `${API_ORIGIN}/api`;

const getHeaders = (includeAuth = false): HeadersInit => {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (includeAuth) {
    const token = localStorage.getItem("admin_token");
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }
  return headers;
};

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = data.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data;
}

export const authApi = {
  async login(email: string, password: string): Promise<{ success: boolean; token: string; user: { id: string; name: string; email: string; role: string } }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify({ email, password }),
    });
    return handleResponse(res);
  },

  async getMe(): Promise<{ success: boolean; user: { id: string; name: string; email: string; role: string } }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },
};

export const publicProductsApi = {
  async getAll(signal?: AbortSignal): Promise<Product[]> {
    const res = await fetch(`${API_BASE}/products`, { signal });
    const json = await handleResponse<{ success: boolean; data: Product[] }>(res);
    if (!Array.isArray(json.data)) throw new Error("The catalogue API returned an invalid response.");
    return json.data;
  },
};

export const categoriesApi = {
  async list(signal?: AbortSignal): Promise<Category[]> {
    const res = await fetch(`${API_BASE}/categories`, { signal });
    const { data } = await handleResponse<{ data: Category[] }>(res);
    if (!Array.isArray(data)) throw new Error("The categories API returned an invalid response.");
    return data;
  },
  async create(name: string): Promise<Category> {
    const res = await fetch(`${API_BASE}/categories`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify({ name }),
    });
    return (await handleResponse<{ data: Category }>(res)).data;
  },
};

export interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  featuredProducts: number;
  fragrances: number;
  candles: number;
  outOfStock: number;
}

export const adminProductsApi = {
  async getStats(): Promise<DashboardStats> {
    const res = await fetch(`${API_BASE}/admin/products/stats`, {
      headers: getHeaders(true),
    });
    const json = await handleResponse<{ success: boolean; data: DashboardStats }>(res);
    return json.data;
  },

  async getAll(params?: { category?: string; status?: string; search?: string; sort?: string }): Promise<Product[]> {
    const query = new URLSearchParams();
    if (params?.category) query.append("category", params.category);
    if (params?.status) query.append("status", params.status);
    if (params?.search) query.append("search", params.search);
    if (params?.sort) query.append("sort", params.sort);

    const queryString = query.toString();
    const url = `${API_BASE}/admin/products${queryString ? `?${queryString}` : ""}`;
    const res = await fetch(url, { headers: getHeaders(true) });
    const json = await handleResponse<{ success: boolean; data: Product[] }>(res);
    return json.data || [];
  },

  async getById(id: string): Promise<Product> {
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      headers: getHeaders(true),
    });
    const json = await handleResponse<{ success: boolean; data: Product }>(res);
    return json.data;
  },

  async create(productData: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE}/admin/products`, {
      method: "POST",
      headers: getHeaders(true),
      body: JSON.stringify(productData),
    });
    const json = await handleResponse<{ success: boolean; message: string; data: Product }>(res);
    return json.data;
  },

  async update(id: string, productData: Partial<Product>): Promise<Product> {
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: "PUT",
      headers: getHeaders(true),
      body: JSON.stringify(productData),
    });
    const json = await handleResponse<{ success: boolean; message: string; data: Product }>(res);
    return json.data;
  },

  async delete(id: string): Promise<{ success: boolean; message: string }> {
    const res = await fetch(`${API_BASE}/admin/products/${id}`, {
      method: "DELETE",
      headers: getHeaders(true),
    });
    return handleResponse(res);
  },

  async updateStatus(id: string, status: { isActive?: boolean; featured?: boolean }): Promise<Product> {
    const res = await fetch(`${API_BASE}/admin/products/${id}/status`, {
      method: "PATCH",
      headers: getHeaders(true),
      body: JSON.stringify(status),
    });
    const json = await handleResponse<{ success: boolean; data: Product }>(res);
    return json.data;
  },
};

export async function uploadProductImage(file: File): Promise<{ url: string }> {
  if (file.size > 5 * 1024 * 1024) throw new Error("Each photo must be 5 MB or smaller.");
  const headers = new Headers(getHeaders(true));
  headers.set("Content-Type", file.type);
  return handleResponse(await fetch(`${API_BASE}/admin/products/upload`, { method: "POST", headers, body: file }));
}

export type AdminOrder = {
  id: string;
  created_at: string;
  mode: "test" | "live";
  payment_id: string | null;
  fulfilledAt: string | null;
  inventoryIssue: boolean;
  amount: number;
  customer: { name: string; phone: string; email: string; address: string; city: string; state: string; pincode: string; notes: string };
  items: Array<{ productId: string; name: string; variant: string; quantity: number }>;
};

export const adminOrdersApi = {
  async list(status: string, page: number) {
    const query = new URLSearchParams({ status, page: String(page) });
    return handleResponse<{ data: AdminOrder[]; count: number; pageSize: number }>(
      await fetch(`${API_BASE}/admin/orders?${query}`, { headers: getHeaders(true) }),
    );
  },
  async retryStock(id: string) {
    return handleResponse(await fetch(`${API_BASE}/admin/orders/${id}/retry-stock`, { method: "PATCH", headers: getHeaders(true) }));
  },
  async fulfil(id: string) {
    return handleResponse(await fetch(`${API_BASE}/admin/orders/${id}/fulfil`, { method: "PATCH", headers: getHeaders(true) }));
  },
};
