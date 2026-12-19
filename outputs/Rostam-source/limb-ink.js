// The rig comparison in the viewer uses the same soft light as the paintings.
function ember(x,y,a,s,k){
 if(!k)return
 move(x,y,a,s)
 c.globalAlpha*=k
 glow(0,0,205,186,'#ce1414b0')
 glow(0,0,101,96,'#ff4324b8')
 end()
}
function cuffShine(x,y,b,i,k){
 if(!(k>0))return
 move(x,y,b+(i?2.87:2.96),i?1.21:1.05)
 c.globalAlpha*=k
 glow(i?-91:-146,i?-22:-19,115,137,'#fff9ecdf')
 end()
}
