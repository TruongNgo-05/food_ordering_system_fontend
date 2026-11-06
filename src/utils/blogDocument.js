export function editBlogField(document, field, value) {
  if (
    !document ||
    typeof field !== "string" ||
    !/^[a-zA-Z][a-zA-Z0-9_.-]{0,119}$/.test(field) ||
    typeof value !== "string"
  )
    return document;
  return { ...document, fields: { ...document.fields, [field]: value } };
}
export function trustedBlogMessage(event, expectedWindow, origin) {
  return (
    !!expectedWindow &&
    event.source === expectedWindow &&
    event.origin === origin
  );
}
