// GitHub can proxy BOTH <source srcset> and <img src>, including dark variants.
export function counterProxyUrls(html){
 return new Set((html.match(/<(?:source|img)\b[^>]*>/g)||[])
  .filter(tag=>tag.includes('data-canonical-src="https://komarev.com/')||tag.includes('alt="GitHub profile views'))
  .map(tag=>tag.match(/\s(?:src|srcset)="([^"]+)"/)?.[1]).filter(Boolean));
}
