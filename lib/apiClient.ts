type ApiFetchOptions = RequestInit & {
  userMessage: string;
  context: string;
};

function parsePayload(body: BodyInit | null | undefined) {
  if (typeof body !== "string") return body ?? null;

  try {
    return JSON.parse(body);
  } catch {
    return body;
  }
}

export async function apiFetch<T>(url: string, { userMessage, context, ...options }: ApiFetchOptions): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, options);
  } catch (error) {
    console.warn("[CCBB API] Network request failed", {
      context,
      url,
      method: options.method || "GET",
      payload: parsePayload(options.body),
      error,
    });
    throw new Error(userMessage);
  }

  const responseText = await response.text().catch((error) => {
    console.warn("[CCBB API] Failed to read response body", {
      context,
      url,
      status: response.status,
      error,
    });
    return "";
  });

  let data: unknown = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch (error) {
      console.warn("[CCBB API] Failed to parse JSON response", {
        context,
        url,
        status: response.status,
        responseBody: responseText,
        error,
      });
      throw new Error(userMessage);
    }
  }

  if (!response.ok) {
    const serverMessage = typeof data === "object" && data && "error" in data ? String((data as { error?: unknown }).error || "") : "";
    throw new Error(serverMessage || userMessage);
  }

  return data as T;
}
