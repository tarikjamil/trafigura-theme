(() => {
      const text = document.body.innerText || '';
      const links = [...new Set(Array.from(document.querySelectorAll('a[href]')).map(a => a.href))].filter(h => h.startsWith('http')).slice(0,80);
      const stop = !!document.querySelector('button[aria-label*="Stop"]');
      const responses = (text.match(/Claude responded:/g) || []).length;
      const yousaid = (text.match(/You said:/g) || []).length;
      const chunk = 9000;
      const parts = [];
      for (let i=0; i<text.length; i+=chunk) parts.push(btoa(unescape(encodeURIComponent(text.slice(i,i+chunk)))));
      return JSON.stringify({len: text.length, title: document.title, stop, responses, yousaid, links, parts});
    })()