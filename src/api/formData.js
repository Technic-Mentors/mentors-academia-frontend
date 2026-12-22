/**
 * Builds a FormData body for endpoints that accept an optional file upload.
 * Arrays/objects are JSON-encoded in a single field, matching what the
 * backend's zod `jsonArray`/`jsonObject` helpers expect over multipart.
 */
export function toFormData(fields = {}, files = {}) {
    const form = new FormData();

    for (const [key, value] of Object.entries(fields)) {
        if (value === undefined || value === null || value === "") continue;
        form.append(key, typeof value === "object" ? JSON.stringify(value) : value);
    }

    for (const [key, file] of Object.entries(files)) {
        if (file) form.append(key, file);
    }

    return form;
}
