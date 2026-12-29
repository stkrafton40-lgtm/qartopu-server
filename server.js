
Server
 · JS
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const page=path.join(__dirname,'index.html');
const server=http.createServer((req,res)=>{res.writeHead(200,{'content-type':'text/html; charset=utf-8'});fs.createReadStream(page).pipe(res)});
const wss=new WebSocketServer({server,maxPayload:16384}),rooms=new Map();let next=1;
wss.on('connection',(ws,req)=>{
  const code=(new URL(req.url,'http://x').searchParams.get('oda')||'umumi').toUpperCase().slice(0,12);
  const room=rooms.get(code)||new Map();rooms.set(code,room);
  if(room.size>=8)return ws.close(4000,'full');
  const id='p'+next++;room.set(id,ws);ws.alive=true;
  const others=m=>{for(const[k,c]of room)if(k!==id&&c.readyState===1)c.send(m)};
  ws.on('pong',()=>ws.alive=true);
  ws.on('message',data=>{try{others(JSON.stringify({id,p:JSON.parse(data)}))}catch(e){}});
  ws.on('close',()=>{room.delete(id);others(JSON.stringify({id,left:true}));if(!room.size)rooms.delete(code)});
});
setInterval(()=>{for(const ws of wss.clients){if(!ws.alive){ws.terminate();continue}ws.alive=false;ws.ping()}},15000);
server.listen(process.env.PORT||3000,'0.0.0.0');
 
