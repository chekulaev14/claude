// Визит посетителя для заявок: страница входа, откуда пришёл, страницы и время на сайте.
// Формы берут данные через window.dcVisit(). Визит как в Метрике: 30 мин без новых страниц = новый визит.
// localStorage, а не sessionStorage: ссылки в новой вкладке остаются тем же визитом.
// shortcut: активность считается только по загрузке страниц, долгое чтение одной страницы (>30 мин) рвёт визит.
(function () {
    var KEY = 'dc_visit', GAP = 30 * 60 * 1000, MAX_PAGES = 50;

    function read() {
        try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
    }

    var now = Date.now();
    var v = read();
    if (!v || !Array.isArray(v.pages) || now - v.last > GAP) {
        var ref = document.referrer || '';
        try { if (ref && new URL(ref).host === location.host) ref = ''; } catch (e) { ref = ''; }
        v = { start: now, last: now, landing: location.href, ref: ref, pages: [] };
    }
    v.last = now;
    if (v.pages.length < MAX_PAGES) v.pages.push([Math.round((now - v.start) / 1000), location.pathname]);
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}

    window.dcVisit = function () {
        var cur = read() || v; // другая вкладка могла дописать страницы
        return {
            landingPage: cur.landing,
            referrer: cur.ref,
            visitSeconds: Math.round((Date.now() - cur.start) / 1000),
            pages: cur.pages
        };
    };
})();
