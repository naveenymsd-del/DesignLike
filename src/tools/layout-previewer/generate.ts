export type UrlResult = { ok: true; url: string } | { ok: false; error: string };

/**
 * Validate a user-supplied address for the iframe preview. Only http(s) is allowed;
 * a missing scheme defaults to https://. Anything else (javascript:, data:, file:…) is rejected.
 */
export function validatePreviewUrl(input: string): UrlResult {
  const raw = input.trim();
  if (!raw) return { ok: false, error: "Enter a web address, for example https://example.com." };
  if (/\s/.test(raw)) return { ok: false, error: "Web addresses can't contain spaces." };

  const schemeMatch = /^([a-z][a-z0-9+.-]*):/i.exec(raw);
  let candidate = raw;
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    // "localhost:3000" or "example.com:8080/x" look like a scheme but are host:port.
    const looksLikeHostPort = /^[a-z0-9.-]+:\d+(\/|$)/i.test(raw);
    if (!looksLikeHostPort && scheme !== "http" && scheme !== "https") {
      return { ok: false, error: `Only http and https addresses can be previewed, not "${scheme}:".` };
    }
    if (looksLikeHostPort) candidate = `https://${raw}`;
  } else {
    candidate = `https://${raw.replace(/^\/\//, "")}`;
  }

  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return { ok: false, error: "That doesn't look like a valid web address. Check for typos." };
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return { ok: false, error: "Only http and https addresses can be previewed." };
  }
  if (!url.hostname || (!url.hostname.includes(".") && url.hostname !== "localhost" && !url.hostname.startsWith("["))) {
    return { ok: false, error: "Add a full domain name, for example example.com." };
  }
  if (url.username || url.password) {
    return { ok: false, error: "Addresses with embedded usernames or passwords aren't allowed." };
  }
  return { ok: true, url: url.href };
}

export interface Device {
  id: string;
  name: string;
  width: number;
  height: number;
}

export const DEVICES: ReadonlyArray<Device> = [
  { id: "320", name: "Small phone", width: 320, height: 568 },
  { id: "375", name: "Phone", width: 375, height: 812 },
  { id: "768", name: "Tablet", width: 768, height: 1024 },
  { id: "1024", name: "Small laptop", width: 1024, height: 768 },
  { id: "1280", name: "Laptop", width: 1280, height: 800 },
  { id: "1440", name: "Desktop", width: 1440, height: 900 },
];

/** Scale that fits a frame of w×h into the available box (never upscales). */
export function fitScale(frameW: number, frameH: number, boxW: number, boxH: number): number {
  if (frameW <= 0 || frameH <= 0 || boxW <= 0 || boxH <= 0) return 1;
  return Math.min(1, boxW / frameW, boxH / frameH);
}

/** A media-query snippet for the selected viewport width. */
export function mediaQuerySnippet(width: number): string {
  return `/* Styles for viewports ${width}px and wider */\n@media (min-width: ${width}px) {\n  .container {\n    /* … */\n  }\n}`;
}

/** Self-contained responsive sample page (no external resources) for the srcdoc preview. */
export const SAMPLE_PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sample page</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#141620;background:#f4f6f9;line-height:1.5}
  header{display:flex;justify-content:space-between;align-items:center;gap:1rem;padding:1rem 1.25rem;background:#fff;border-bottom:1px solid #d9dde5}
  .logo{font-weight:800;letter-spacing:-.02em}
  nav{display:none;gap:1.25rem;font-size:.95rem}
  .hero{padding:3rem 1.25rem;background:linear-gradient(135deg,#2433ff,#c8166a);color:#fff}
  .hero h1{font-size:clamp(2rem,7vw,3.8rem);line-height:1.05;margin:0 0 1rem;max-width:14ch}
  .hero p{max-width:46ch;margin:0 0 1.5rem;opacity:.9}
  .btn{display:inline-block;padding:.8rem 1.2rem;border-radius:10px;background:#fff;color:#141620;font-weight:600;text-decoration:none}
  .grid{display:grid;gap:1rem;padding:2rem 1.25rem;grid-template-columns:1fr}
  .card{background:#fff;border:1px solid #d9dde5;border-radius:14px;padding:1.25rem}
  .card h2{margin:0 0 .4rem;font-size:1.1rem}
  .badge{position:fixed;right:.75rem;bottom:.75rem;background:#141620;color:#fff;font:600 12px/1 system-ui;padding:.5rem .65rem;border-radius:999px}
  @media (min-width:768px){nav{display:flex}.grid{grid-template-columns:repeat(2,1fr)}.hero{padding:5rem 2.5rem}}
  @media (min-width:1024px){.grid{grid-template-columns:repeat(3,1fr);padding:3rem 2.5rem}}
</style>
</head>
<body>
<header><span class="logo">Northwind</span><nav><a>Product</a><a>Pricing</a><a>Docs</a></nav></header>
<section class="hero"><h1>Responsive layouts, checked fast</h1><p>Resize between devices to see the navigation appear and the card grid reflow from one to three columns.</p><a class="btn" href="#cards">See the grid</a></section>
<section class="grid" id="cards">
<div class="card"><h2>One column</h2><p>Below 768px everything stacks.</p></div>
<div class="card"><h2>Two columns</h2><p>From 768px the grid splits in two.</p></div>
<div class="card"><h2>Three columns</h2><p>From 1024px you get three.</p></div>
</section>
<span class="badge" id="w"></span>
<script>
  var b=document.getElementById("w");function u(){b.textContent=window.innerWidth+"px wide"}u();window.addEventListener("resize",u);
</script>
</body>
</html>`;
