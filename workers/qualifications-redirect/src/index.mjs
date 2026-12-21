export default {
  async fetch(request) {
    const url = new URL(request.url);
    const headers = {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'SAMEORIGIN',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    };

    // File surfaces first: the main site owns the estate-wide llms.txt.
    if (url.pathname === '/llms.txt' || url.pathname === '/llms-full.txt') {
      return Response.redirect('https://wyattau.com' + url.pathname, 301);
    }

    // Section prefixes map 1:1 onto the per-subject sites (prefix stripped,
    // remainder kept). Verified live 2026-12-19: highers/gcse/cbse 1:1;
    // ilc content lives on leaving-cert at the stripped path.
    const sections = [
      ['highers', 'https://highers.wyattau.com'],
      ['gcse', 'https://gcse.wyattau.com'],
      ['ilc', 'https://leaving-cert.wyattau.com'],
      ['cbse', 'https://cbse.wyattau.com'],
    ];
    for (const [section, base] of sections) {
      const re = new RegExp('^/' + section + '(/|$)');
      const m = url.pathname.match(re);
      if (m) {
        const rest = url.pathname.slice(('/' + section).length) || '/';
        const target = base + rest + url.search;
        return new Response(null, { status: 301, headers: { ...headers, Location: target } });
      }
    }

    // Root, sitemap, and anything unknown: hand off to the main site.
    return new Response(null, {
      status: 301,
      headers: { ...headers, Location: 'https://wyattau.com' + url.search },
    });
  },
};
