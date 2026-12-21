export default {
  async fetch(request) {
    const url = new URL(request.url);
    const hostname = url.hostname;
    
    // Only handle robots.txt requests
    if (url.pathname !== '/robots.txt') {
      return fetch(request);
    }
    
    // Generate robots.txt content
    const robotsTxt = `User-agent: *
Allow: /

# AI Scraping - Restricted
User-agent: GPTBot
Disallow: /

User-agent: ChatGPT-User
Disallow: /

User-agent: CCBot
Disallow: /

User-agent: Google-Extended
Disallow: /

User-agent: anthropic-ai
Disallow: /

User-agent: ClaudeBot
Disallow: /

Sitemap: https://${hostname}/sitemap-index.xml
`;
    
    return new Response(robotsTxt, {
      headers: {
        'Content-Type': 'text/plain',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  }
};

--5fd3188b6efd8d15d3c578c7d5590d8c75dd5a7d9d8a64cd620d52122c5b--
