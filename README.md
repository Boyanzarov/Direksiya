# Direksiya

Direksiya sayti (direksiya.netlify.app) va /tizim boshqaruv paneli kodi.
Sayt Netlify'da turadi, ma'lumotlar Firebase va Cloudflare Worker orqali ishlaydi.

## Fayllar

| Fayl | Nima |
|---|---|
| `index.html` | Ommaviy sayt: yangiliklar, bog'lanish formasi, 4 til (yangi lotin alifbosida) |
| `tizim.html` | Boshqaruv paneli (/tizim), kirish Firebase orqali |
| `404.html` | Topilmagan sahifa |
| `sw.js` | Service worker (oflayn kesh) |
| `manifest.webmanifest` | Telefonga o'rnatiladigan ilova sozlamasi |
| `version.json` | Build raqami; o'zgarsa ochiq oynalar yangi versiyani yuklaydi |
| `_headers`, `_redirects` | Netlify sarlavhalari va yo'naltirishlar (/kirish → /tizim) |
| `robots.txt`, `sitemap.xml` | Qidiruv tizimlari uchun |
| `netlify.toml` | Netlify'ga: build yo'q, sayt ildiz papkadan beriladi |
| `OQIB-CHIQING.txt` | 12.12.2026 dagi o'zgarishlar va qo'lda joylash yo'riqnomasi |

## `icons/` papkasi hali bu yerda yo'q

Logotip va bannerlar faqat kompyuteringizda va Netlify'da turibdi.
Netlify'ni shu repoga ulashdan **oldin** `icons/` papkasini qo'shing,
aks holda saytda logotip va banner yo'qoladi.

Kerakli fayllar: `icon-96.png`, `icon-192.png`, `icon-512.png`,
`icon-maskable-512.png`, `banner.png`, `banner.webp`, `login_side.png`, `login_side.webp`.
Saytda `.well-known/assetlinks.json` bo'lsa, uni ham qo'shing.

Qo'shish: GitHub'da repo sahifasi → **Add file → Upload files** →
kompyuterdagi `icons` papkasini sahifaga sudrab tashlang → **Commit changes**.

## Cloudflare Worker

Worker kodi (v10.47) bu repoga **ataylab qo'yilmagan**: repo ommaviy (public),
Worker ichida esa yashirin qolishi kerak bo'lgan sozlamalar bor.
Worker faqat Cloudflare'da va egasining kompyuterida saqlanadi.

## Yangilash tartibi

Netlify shu repoga ulangandan keyin `main` branchiga tushgan har bir o'zgarish
saytga avtomatik chiqadi. Netlify'ga papkani qo'lda sudrab tashlash endi kerak emas.
