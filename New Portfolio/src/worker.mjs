export function serve(request,files) {
  if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
  const url=new URL(request.url);
  const path=url.pathname.replace(/\/+$/,'') || '/';
  if (!Object.hasOwn(files,path)) return new Response('Not found',{status:404});
  const [data,type]=files[path];
  let body=request.method==='HEAD'?null:Uint8Array.from(atob(data),char=>char.charCodeAt(0));
  if (body && type.startsWith('text/html')) {
    body=new TextDecoder().decode(body).replace(/content="https?:\/\/[^"]+\/media\/social.png"/,
      'content="'+url.origin+'/media/social.png"');
  }
  return new Response(body,{headers:{'Content-Type':type,'X-Content-Type-Options':'nosniff'}});
}
