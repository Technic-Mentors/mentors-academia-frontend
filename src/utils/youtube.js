const YOUTUBE_RE = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/;

export function isYoutubeUrl(url) {
    return YOUTUBE_RE.test(url || "");
}

export function getYoutubeEmbedUrl(url) {
    const match = YOUTUBE_RE.exec(url || "");
    return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}
