import { clearAuth, getToken, saveAuth } from "@/lib/auth";

const API_BASE_URL = import.meta.env.VITE_API_URL || "/api";

type RequestOptions = {
  method?: "GET" | "POST";
  body?: unknown;
  auth?: boolean;
};

async function request<T>(path: string, options: RequestOptions = {}) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (options.auth) {
    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch (err: any) {
    throw new Error(
      `Unable to connect to backend at ${API_BASE_URL}. Make sure API server is running on ${API_BASE_URL}.`,
    );
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message = payload?.message || `Request failed: ${response.status} ${response.statusText}`;

    if (response.status === 401) {
      clearAuth();
    }

    throw new Error(message);
  }

  return payload as T;
}

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
};

export type AnalysisRecord = {
  _id: string;
  imageName: string;
  detected: boolean;
  confidence: number;
  stoneSize: string;
  stoneLocation: string;
  stoneType: string;
  recommendation: string;
  createdAt: string;
};

export async function login(payload: LoginPayload) {
  const data = await request<{ token: string; user: { id: string; name: string; email: string } }>(
    "/auth/login",
    {
      method: "POST",
      body: payload,
    },
  );

  saveAuth(data);
  return data;
}

export async function register(payload: RegisterPayload) {
  const data = await request<{ token: string; user: { id: string; name: string; email: string } }>(
    "/auth/register",
    {
      method: "POST",
      body: payload,
    },
  );

  saveAuth(data);
  return data;
}

export async function getProfile() {
  return request<{ user: { id: string; name: string; email: string } }>("/auth/profile", {
    auth: true,
  });
}

export async function analyzeImage(imageName: string) {
  return request<{ analysis: AnalysisRecord }>("/analysis", {
    method: "POST",
    body: { imageName },
    auth: true,
  });
}

export async function getAnalysisHistory() {
  return request<{ analyses: AnalysisRecord[] }>("/analysis/history", {
    auth: true,
  });
}
