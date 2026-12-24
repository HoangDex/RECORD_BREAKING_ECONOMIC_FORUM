export function postUpload<T>(
  url: string,
  body: FormData,
  signal?: AbortSignal,
  onProgress?: (percent: number) => void,
): Promise<{ ok: boolean; data: T | null }> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Upload aborted", "AbortError"));
      return;
    }

    const request = new XMLHttpRequest();
    const abort = () => request.abort();
    request.open("POST", url);
    request.responseType = "json";
    request.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) onProgress?.(event.loaded * 100 / event.total);
    };
    request.onload = () => resolve({
      ok: request.status >= 200 && request.status < 300,
      data: request.response as T | null,
    });
    request.onerror = () => reject(new Error("Mất kết nối trong khi tải tệp. Hãy thử lại."));
    request.onabort = () => reject(new DOMException("Upload aborted", "AbortError"));
    request.onloadend = () => signal?.removeEventListener("abort", abort);
    signal?.addEventListener("abort", abort, { once: true });
    request.send(body);
  });
}
