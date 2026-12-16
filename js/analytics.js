const measurementId = 'G-346EQ1HBQ8';

window.dataLayer = window.dataLayer || [];
function gtag() {
  window.dataLayer.push(arguments);
}

gtag('js', new Date());
gtag('config', measurementId, {
  allow_google_signals: false,
  allow_ad_personalization_signals: false,
  cookie_path: '/MiyakoStoreKarimun/',
});

const googleTag = document.createElement('script');
googleTag.async = true;
googleTag.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
document.head.append(googleTag);
