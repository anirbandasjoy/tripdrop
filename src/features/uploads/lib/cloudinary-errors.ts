/** Never show provider internals (account ids, permission names) to members. */
export function friendlyCloudinaryError(status: number, message?: string) {
  if (status === 401 || status === 403) {
    return "Photo storage refused the upload. The admin needs to check the Cloudinary API key permissions.";
  }
  if (message?.toLowerCase().includes("format")) return "This file type is not supported.";
  if (message?.toLowerCase().includes("file size")) return "This file is too large for the photo storage plan.";
  return status >= 500 ? "Photo storage is temporarily unavailable. Tap to retry." : "Upload failed. Tap to retry.";
}
