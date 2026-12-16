const { VITE_API_BASE_URL } = import.meta.env;

// Error hasil verifikasi barcode (membawa alasan + daftar pengecekan dari server)
export class ScanError extends Error {
  constructor(message, { status, reason, checks, data } = {}) {
    super(message);
    this.status = status;
    this.reason = reason;
    this.checks = checks || [];
    this.data = data;
  }

  get isInvalidBarcode() {
    return this.status === 422 || this.status === 400;
  }
}

// api scan + verifikasi barcode -> { barcode, employeeId, cardNumber, date (dd-mm-yyyy), remarks }
export const scanBarcodeApi = async (barcode) => {
  let response;
  try {
    response = await fetch(`${VITE_API_BASE_URL}/scan/${encodeURIComponent(barcode)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });
  } catch {
    throw new ScanError("Unable to reach the server. Check your connection.", { status: 0 });
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ScanError(result.message || "Scan failed", {
      status: response.status,
      reason: result.reason || result.message,
      checks: result.checks,
      data: result.data,
    });
  }
  if (!result.data?.barcode) {
    throw new ScanError("Unexpected response from the server.", { status: response.status });
  }
  return result;
};
