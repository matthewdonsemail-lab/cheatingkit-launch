// CheatingKit site-style exposition shots, batch 2. Near-black, mono, green accent, dithered.
// Grounded in CheatingKit-frontend/src/data/product.js and src/components/docs/content.
#include "C:/Users/0/Videos/launch/relate/claudeCode/scripts/lib.jsx"
var F = 30;
var INKc=[0.047,0.047,0.047], PAPERc=[0.98,0.98,0.98], PANELc=[0.09,0.09,0.09], LINEc=[0.19,0.19,0.19], STEELc=[0.283,0.283,0.283], ASHc=[0.549,0.549,0.549], GREENc=[0.329,0.831,0.514], GREENBG=[0.078,0.2,0.133];
app.beginUndoGroup("Expo2"); K=1; DX=DY=0;
function ckComp(nm,dur){ var c=comp(nm,1920,1080,dur); c.bgColor=INKc; rect(c,"bg",960,540,1920,1080,INKc); return c; }
function ckHead(c,eyebrow,title,sub){ span(text(c,"eyebrow",eyebrow,120,150,20,GREENc,MONO),0.1); span(text(c,"title",title,118,212,58,PAPERc,MONO),0.2); if(sub) span(text(c,"sub",sub,120,274,22,ASHc,FONT),0.3); }
function ckPanel(c,nm,x,y,w,h,at,accent){ var pan=rect(c,nm,x,y,w,h,accent?GREENBG:PANELc,accent?GREENc:STEELc,0,accent?2.5:1.5); var sc=T(pan,"Scale"),fr0=Math.round(at*F); sc.setValueAtTime(0,[0,0]); for(var ff=fr0;ff<=fr0+10;ff++){var u=(ff-fr0)/10;var s=100*(1-Math.exp(-7*u)*Math.cos(9*u));sc.setValueAtTime(ff/F,[Math.max(2,s),Math.max(2,s)]);} span(pan,at); return pan; }
function put(c,nm,str,px,py,size,col,font,parent){ var L=text(c,nm,str,px,py,size,col,font); if(parent)L.parent=parent; return L; }
function dither(c){ var g=c.layers.add(foot("assets/pixelgrid.png")); g.name="dither"; g.blendingMode=BlendingMode.MULTIPLY; T(g,"Opacity").setValue(30); T(g,"Position").setValue([960,540]); T(g,"Scale").setValue([1920/g.source.width*200,1080/g.source.height*200]); }

// 2. the worked example: "Continue is not a task." three stacked cards
(function(){ var c=ckComp("EXPO · continue is not a task · master",6); ckHead(c,"WORKED EXAMPLE","\u201CContinue\u201D is not a task.","CheatingKit finds the earlier goal and the correction, and treats the later correction as the one that counts.");
  var rows=[["EARLIER SESSION","Inspect this game DLL and find the crash.","Goal",true],["LATER MESSAGE","Continue the crash analysis, but only cover the loader.","Correction",true],["NEW PROMPT","Continue the loader issue.","Unchanged",false]];
  var W=1400,H=150,X=960,Y0=470,GAP=40;
  for(var i=0;i<3;i++){ var y=Y0+i*(H+GAP),at=0.6+i*0.55,r=rows[i],acc=r[3];
    var pan=ckPanel(c,"row"+i,X,y,W,H,at,acc);
    put(c,"lab"+i,r[0],X-W/2+30,y-38,18,acc?GREENc:ASHc,MONO,pan);
    put(c,"txt"+i,r[1],X-W/2+30,y+12,30,PAPERc,MONO,pan);
    var tag=rect(c,"tag"+i,X+W/2-120,y,150,40,acc?GREENBG:PANELc,acc?GREENc:STEELc,0,1.5); tag.parent=pan; put(c,"tagt"+i,r[2],X+W/2-120,y+6,19,acc?GREENc:ASHc,MONO,pan);
  }
  // green link from the two found rows down to the new prompt
  span(path(c,"link",[[[0,0],[0,H+GAP]]],X-W/2-30,Y0+H/2,null,GREENc,2),2.0);
  dither(c); writeLn("built continue"); })();

// 3. recall: sessions searched
(function(){ var c=ckComp("EXPO · recall · master",6); ckHead(c,"RECALL","Every session, searched.","Your agent starts from zero. Your history doesn\u2019t. ck searches all three harnesses by meaning and by keyword.");
  var harn=["Claude Code","Codex","Hermes"]; var SX=430,SW=560,SH=90;
  for(var i=0;i<9;i++){ var y=430+i*100, hi=i%3, acc=(i==1||i==4||i==7);
    var pan=ckPanel(c,"ses"+i,SX,y,SW,SH,0.5+i*0.07,acc);
    put(c,"sl"+i,harn[hi],SX-SW/2+24,y-18,18,acc?GREENc:ASHc,MONO,pan);
    put(c,"st"+i,"session "+(i+1)+" \u00b7 "+(acc?"match":"\u2014"),SX-SW/2+24,y+14,20,acc?PAPERc:ASHc,MONO,pan);
  }
  // search sweep line moving down the stack
  var sweep=rect(c,"sweep",SX,430,SW+40,4,GREENc); T(sweep,"Opacity").setValue(60); sweep.blendingMode=BlendingMode.SCREEN;
  var sp=T(sweep,"Position"); sp.setValueAtTime(1.2,[SX,400]); sp.setValueAtTime(3.8,[SX,1240]); hold(sp); span(sweep,1.2,4.0);
  // pulled matches on the right
  var pm=["MiniLM \u00b7 meaning","FTS5 \u00b7 keyword"];
  for(i=0;i<2;i++){ var pan2=ckPanel(c,"match"+i,1360,560+i*170,760,120,3.0+i*0.4,true); put(c,"ml"+i,pm[i],1360-350,560+i*170-18,19,GREENc,MONO,pan2); put(c,"mt"+i,"matching window pulled",1360-350,560+i*170+16,23,PAPERc,MONO,pan2); }
  span(path(c,"arrow",[[[-10,-8],[8,0],[-10,8]]],1010,620,null,STEELc,3),2.8);
  dither(c); writeLn("built recall"); })();

// 4. context pack with receipts
(function(){ var c=ckComp("EXPO · context pack · master",6); ckHead(c,"CONTEXT","The right history, with receipts.","Related requests, corrections and past warnings arrive beside your prompt. Each one carries its message ID. What you typed stays as you typed it.");
  // the prompt on the left
  var pp=ckPanel(c,"prompt",470,560,560,150,0.6,false); put(c,"pl","YOUR PROMPT",470-250,560-42,18,ASHc,MONO,pp); put(c,"pt","Continue the loader issue.",470-250,560+6,26,PAPERc,MONO,pp);
  put(c,"punch","unchanged",470-250,560+48,19,GREENc,MONO,pp);
  span(path(c,"arr",[[[-10,-8],[8,0],[-10,8]]],800,560,null,STEELc,3),1.0);
  // the context pack building on the right, cited lines
  var lines=[["Goal","Inspect this game DLL, find the crash","cc\u00b7a1f"],["Correction","Only cover the loader","cc\u00b78b2"],["Warning","model switched to 4.8 here","cx\u00b733d"]];
  var PX=1380,PW=800;
  var head=ckPanel(c,"packhead",PX,430,PW,60,1.2,true); put(c,"ph","CONTEXT PACK \u00b7 cited, \u2264 4,500 chars",PX-PW/2+24,430-14,19,GREENc,MONO,head);
  for(var i=0;i<3;i++){ var y=520+i*120, at=1.6+i*0.5; var pan=ckPanel(c,"ln"+i,PX,y,PW,100,at,false); put(c,"lk"+i,lines[i][0],PX-PW/2+24,y-30,17,GREENc,MONO,pan); put(c,"lt"+i,lines[i][1],PX-PW/2+24,y+4,22,PAPERc,MONO,pan); put(c,"lid"+i,"["+lines[i][2]+"]",PX+PW/2-150,y+4,19,ASHc,MONO,pan); }
  dither(c); writeLn("built context pack"); })();

// 5. on your machine: 327.6 MB split
(function(){ var c=ckComp("EXPO · on your machine · master",6); ckHead(c,"RUNS ON YOUR CPU","Your history stays home.","Two small pinned models index and extract on your machine, into a SQLite file you own. No GPU.");
  var rows=[["GLiNER 2.5","Pulls out goals and limits \u00b7 303.9 MB",0.93,true],["MiniLM","Finds similar messages \u00b7 23.7 MB",0.07,false]];
  var BX=960,BW=1500,BH=150,Y0=520;
  for(var i=0;i<2;i++){ var y=Y0+i*(BH+60),at=0.7+i*0.5,r=rows[i]; var pan=ckPanel(c,"mrow"+i,BX,y,BW,BH,at,r[3]);
    put(c,"mn"+i,r[0],BX-BW/2+30,y-42,30,r[3]?GREENc:PAPERc,MONO,pan); put(c,"mnn"+i,r[1],BX-BW/2+30,y+6,22,ASHc,FONT,pan);
    // the proportional bar
    var track=rect(c,"trk"+i,BX+300,y,820,26,PANELc,STEELc,0,1); track.parent=pan;
    var fillW=820*r[2], fillx=BX+300-410+fillW/2; var fill=rect(c,"fill"+i,fillx,y,2,26,r[3]?GREENc:STEELc); fill.parent=pan;
    var fw=T(fill,"Scale"); fw.setValueAtTime(at+0.3,[0,100]); for(var ff=Math.round((at+0.3)*F);ff<=Math.round((at+0.9)*F);ff++){var u=(ff-Math.round((at+0.3)*F))/(0.6*F); fw.setValueAtTime(ff/F,[Math.min(1,u)*fillW*50,100]);} hold(fw);
    put(c,"pct"+i,Math.round(r[2]*100)+"%",BX+300+430,y+2,24,r[3]?GREENc:ASHc,MONO,pan);
  }
  span(text(c,"total","327.6 MB total \u00b7 no GPU \u00b7 your SQLite, your machine",120,980,24,GREENc,MONO),2.2);
  dither(c); writeLn("built on your machine"); })();

// 6. the gate
(function(){ var c=ckComp("EXPO · the gate · master",6.5); ckHead(c,"THE GATE \u00b7 LOCAL PROXY","Checked before it leaves.","Route through the local proxy and each request is checked for scope, authorization and lost meaning. Observe first. Enforce when you trust it.");
  var req=ckPanel(c,"req",360,620,480,150,0.6,false); put(c,"rl","REQUEST",360-210,620-42,18,ASHc,MONO,req); put(c,"rt","do the security task",360-210,620+6,25,PAPERc,MONO,req);
  var gate=ckPanel(c,"gate",960,620,420,330,1.2,true); put(c,"gl","GATE",960-180,620-130,20,GREENc,MONO,gate);
  var checks=["scope","authorization","meaning preserved"]; for(var i=0;i<3;i++){ put(c,"ck"+i,"\u2713 "+checks[i],960-180,620-70+i*54,24,PAPERc,MONO,gate); }
  var outs=[["ALLOW",GREENc,GREENBG,440],["ASK",ASHc,PANELc,620],["BLOCK",ASHc,PANELc,800]];
  for(i=0;i<3;i++){ var o=outs[i]; var p=ckPanel(c,"out"+i,1560,o[3],360,120,2.2+i*0.35,i==0); put(c,"ot"+i,o[0],1560-150,o[3]-14,26,o[1],MONO,p); }
  span(path(c,"a1",[[[-10,-8],[8,0],[-10,8]]],650,620,null,STEELc,3),1.0);
  span(path(c,"a2",[[[-10,-8],[8,0],[-10,8]]],1230,620,null,STEELc,3),2.0);
  span(text(c,"note","Nothing is sent on a block. observe \u00b7 enforce \u00b7 off",120,990,24,ASHc,MONO),3.0);
  dither(c); writeLn("built the gate"); })();
app.endUndoGroup(); writeLn("expo2 done");
