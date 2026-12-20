import { createServer } from 'node:http';
import { fileFor } from './site.mjs';

const port=Number(process.env.PORT || 3210);
const origin='http://127.0.0.1:'+port;
createServer(async (req,res)=>{
  try {
    if (!['GET','HEAD'].includes(req.method)) return res.writeHead(405).end();
    const path=new URL(req.url,origin).pathname.replace(/\/+$/,'') || '/';
    const file=await fileFor(path,origin);
    if (!file) return res.writeHead(404).end('Not found');
    const [body,type]=file;
    res.writeHead(200,{'Content-Type':type,'Content-Length':body.length,'X-Content-Type-Options':'nosniff'});
    res.end(body);
  } catch (error) {
    console.error(error);
    res.writeHead(500).end('Could not load this page.');
  }
}).listen(port,'127.0.0.1',()=>console.log('Portfolio running at '+origin));
