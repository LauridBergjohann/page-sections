export function youtube(src: string): string | undefined {
  if (/^[\w-]{11}$/.test(src)) return `https://www.youtube-nocookie.com/embed/${src}`;
  try {
    const url = new URL(src);
    const allowed = [
      'youtube.com',
      'www.youtube.com',
      'youtube-nocookie.com',
      'www.youtube-nocookie.com',
      'youtu.be'
    ];
    if (!allowed.includes(url.hostname)) return;
    const id =
      url.hostname === 'youtu.be'
        ? url.pathname.slice(1)
        : (url.searchParams.get('v') ?? url.pathname.split('/').pop());
    return id && /^[\w-]{11}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : undefined;
  } catch {
    return;
  }
}
