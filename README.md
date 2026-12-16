# Pratiksha Khanal — Mountain Guide Website

Static single-page website for Pratiksha Khanal, a senior trek leader and mountain guide based in Pokhara, Nepal.

## Structure

- `index.html` — page markup, SEO/social meta tags, inquiry form
- `css/styles.css` — custom styling and responsive layout
- `js/main.js` — scroll reveal animations, mobile navigation, hero parallax, inquiry form handling
- `js/trek-routes.js` — trek data, route cards/filtering, itinerary modal, trek dropdown
- `js/hero-frames.js` — scroll-driven hero image sequence animation
- `send.php` — validates the inquiry form and emails `contact@khanalpratiksha.com.np`
- `assets/` — images, hero animation frames, favicon, topographic SVG
- `.htaccess` — HTTPS redirect, HSTS, security/cache headers, compression
- `robots.txt`, `sitemap.xml` — SEO files

## Requirements

- A PHP-capable web host (for `send.php` and `.htaccess`)
- A working `mail()` / sendmail configuration on the server
- `contact@khanalpratiksha.com.np` mailbox configured to receive inquiries

## Local preview

```powershell
php -S 127.0.0.1:8000 -t .
```

Then open `http://127.0.0.1:8000/`. Sending real email requires a configured mail server; without one, `send.php` returns HTTP 503 with a friendly error.

## Inquiry form protections

- Honeypot field (`website`) hidden from users
- Per-IP rate limit of 5 submissions per 10 minutes
- Server-side field validation and allow-lists for select options
- Client-side validation, AJAX submission, and fallback error message
