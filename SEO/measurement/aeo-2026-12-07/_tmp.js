(() => {
      const text = (document.querySelector('main')||document.body).innerText || '';
      const links = [...new Set(Array.from(document.querySelectorAll('a[href]')).map(a => a.href))].filter(h => h.startsWith('http')).slice(0,40);
      return JSON.stringify({len: text.length, title: document.title, links, b64: btoa(unescape(encodeURIComponent(text.slice(0,12000))))});
    })()