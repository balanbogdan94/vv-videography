export function workspacePath(value: unknown): string {
  if (
    typeof value === "string" &&
    /^\/(?:categories|videos)(?:[/?#]|$)/.test(value)
  ) {
    const origin = "https://studio.invalid";
    const url = new URL(value, origin);
    if (
      url.origin === origin &&
      /^\/(?:categories|videos(?:\/[^/]+)?)\/?$/.test(url.pathname)
    )
      return `${url.pathname}${url.search}${url.hash}`;
  }
  return "/videos";
}
