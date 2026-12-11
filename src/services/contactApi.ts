
export type ApiResponse = {
  success?: boolean;
  message?: string;
  [key: string]: unknown;
};

/**
 * Common GET API function
 * Used to fetch contacts from Google Sheets.
 */
export async function fetchContacts<T>(
  apiUrl: string
): Promise<T[]> {
  const response = await fetch(apiUrl);

  if (!response.ok) {
    throw new Error("Unable to fetch spreadsheet data.");
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("The API did not return a row array.");
  }

  return data as T[];
}

/**
 * Common POST API function
 * Used for add, update, delete, login,
 * expert list and other API operations.
 */
export async function postContactApi<T = ApiResponse>(
  apiUrl: string,
  payload: Record<string, unknown>
): Promise<T> {
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("The server request failed. Please try again.");
  }

  return (await response.json()) as T;
}
