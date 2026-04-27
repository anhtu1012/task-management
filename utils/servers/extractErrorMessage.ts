// Helper to extract error messages from server responses
function extractErrorMessage(error: unknown): string | undefined {
  try {
    if (error && typeof error === "object") {
      const errObj = error as Record<string, unknown>;
      const response = errObj["response"];
      const respData =
        response && typeof response === "object"
          ? (response as Record<string, unknown>)["data"]
          : undefined;

      if (respData && typeof respData === "object") {
        const respRec = respData as Record<string, unknown>;
        const message = respRec["message"];
        const errors = respRec["errors"];
        const suggestion = respRec["suggestion"];
        
        // Build detailed error message
        let result = "";
        
        // 1. Main message
        if (Array.isArray(message)) {
          result = message.join(", ");
        } else if (typeof message === "string") {
          result = message;
        }
        
        // 2. Add errors array if exists
        if (Array.isArray(errors) && errors.length > 0) {
          const errorDetails = errors
            .filter((e) => typeof e === "string")
            .join("\n• ");
          if (errorDetails) {
            result += result ? "\n\nDetails:\n• " + errorDetails : errorDetails;
          }
        }
        
        // 3. Add suggestion if exists
        if (typeof suggestion === "string" && suggestion) {
          result += result ? "\n\n💡 " + suggestion : suggestion;
        }
        
        if (result) return result;
        
        // Fallback to "error" field
        const err = respRec["error"];
        if (typeof err === "string") return err;
      }

      const msg = errObj["message"];
      if (typeof msg === "string") return msg;
    }
  } catch {
    // ignore parsing errors
  }
  return undefined;
}
export default extractErrorMessage;