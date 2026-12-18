






















(function(root){
'use strict';
var TC=root.TC=root.TC||{};
var PS=TC.PlaySides={};

function D(){return TC.Data||null;}
function PD(){return TC.ProData||null;}
function ML(){return TC.ManagerLegends||null;}
function nationOf(code){var P=PD();try{return P&&P.nation?P.nation(code):null;}catch(e){return null;}}
function strengthOf(code){var n=nationOf(code);return n&&typeof n.strength==='number'?n.strength:0.5;}
function round2(v){return Math.round(v*100)/100;}


var GREAT_RE= /^GR-([A-Z]{3})$/;
var WORLD_KIT={shirt:'#0B1733',trousers:'#F4ECD8',accent:'#E2B23A',helmet:'#0B1733',cap:'#0B1733'};
var BUILT={stamp:null,t:{}};
function isGreat(id){return typeof id==='string'&&GREAT_RE.test(id);}
function greatCodes(){
var R=TC.RealData;
if(!R|| !R.nations)return[];
var P=PD(),order=P&&Array.isArray(P.NATION_CODES)?P.NATION_CODES.filter(function(c){return!!R.nations[c];}):Object.keys(R.nations);
return order;
}
function rosterStamp(){try{return(root.localStorage&&root.localStorage.getItem('tonk.roster.v1'))||'';}catch(e){return'';}}

function greatsTeam(id){
var m=GREAT_RE.exec(String(id||'')),Dt=D(),L=ML();
if(!m|| !Dt||typeof Dt.realPlayer!=='function'|| !L||typeof L.allTime!=='function')return null;
var stamp=rosterStamp();
if(BUILT.stamp!==stamp)BUILT={stamp:stamp,t:{}};
if(BUILT.t[id]!==undefined)return BUILT.t[id];
var code=m[1],at=L.allTime(code==='WLD'?'world':'nat:'+code,'T20'),out=null;
if(at&&at.players.length===11){
var players=at.players.map(function(x){var p=Dt.realPlayer(x);delete p.keeper;delete p.captain;return p;});
var k=at.keeper>=0?at.keeper:Math.min(4,players.length-1);
players[k].keeper=true;
var cap=0;
for(var i=0;i<at.players.length;i++)if(at.players[i].star&&i!==k){cap=i;break;}
players[cap].captain=true;
var n=nationOf(code),nk=(n&&n.kit)||{};
var kit=code==='WLD'?WORLD_KIT:{shirt:'#F4ECD8',trousers:'#F4ECD8',accent:nk.shirt||'#1E3563',helmet:nk.helmet||nk.shirt||'#14264A',cap:nk.cap||nk.shirt||'#1E3563'};
var blurb=code==='WLD'?'The best players of every nation in one side.'
:'The best '+((n&&n.adj)||at.name.replace(/ Greats$/,''))+' side the game can pick. In creams, because some things should not change.';
out=Dt.makeTeam(id,at.name,at.short,blurb,kit,players);
out.greats=true;
out.abbr=code==='WLD'?'WORLD XI':code+' GREATS';
if(code!=='WLD')out.nation=code;
}
BUILT.t[id]=out;
return out;
}
PS.isGreat=isGreat;
PS.greatsTeam=greatsTeam;
PS.reset=function(){BUILT={stamp:null,t:{}};};


function nationSides(){
var Dt=D(),list=[];
try{list=Dt&&typeof Dt.nationalTeams==='function'?Dt.nationalTeams():[];}catch(e){list=[];}
return list.map(function(t){
return{id:t.id,name:t.name,short:t.short||t.name,abbr:t.id,flag:t.id,strength:strengthOf(t.id),set:'intl'};
});
}
function greatSides(){
var out=greatCodes().map(function(c){
var n=nationOf(c),nm=n?n.name:c;
return{id:'GR-'+c,name:nm+' Greats',short:(n?n.short||n.name:c)+' Greats',abbr:c+' GREATS',flag:c,strength:round2(Math.min(0.97,strengthOf(c)+0.05)),set:'greats'};
});
if(out.length)out.push({id:'GR-WLD',name:'World XI',short:'World XI',abbr:'WORLD XI',flag:null,strength:0.98,set:'greats'});
return out;
}

function womenStrength(code){
var P=PD(),w=P&&P.WOMEN&&P.WOMEN.strength?P.WOMEN.strength[code]:undefined;
return typeof w==='number'?w:strengthOf(code);
}
function womenSides(){
var Dt=D(),list=[];
try{list=Dt&&typeof Dt.womenTeams==='function'?Dt.womenTeams():[];}catch(e){list=[];}
return list.map(function(t){
var c=t.nation||String(t.id).replace(/-W$/,'');
return{id:t.id,name:t.name,short:t.name,abbr:t.abbr||t.id,flag:c,strength:round2(womenStrength(c)),set:'women'};
});
}
var W_RE= /^[A-Z]{3}-W$/;
function isWomen(id){return typeof id==='string'&&W_RE.test(id);}
PS.isWomen=isWomen;

PS.line=function(id){return isWomen(id)?'f':'m';};

PS.counterpart=function(id){
var Dt=D(),s=String(id||''),g=GREAT_RE.exec(s);
if(isWomen(s))return s.slice(0,3);
var c=g?g[1]: /^[A-Z]{3}$/.test(s)?s:null;
try{return c&&Dt&&typeof Dt.womenId==='function'?Dt.womenId(c):null;}catch(e){return null;}
};

var SETS=[{id:'intl',label:'NATIONS',order:10,sides:nationSides},{id:'women',label:'WOMEN\'S',order:20,sides:womenSides},
{id:'greats',label:'THE GREATS',order:30,sides:greatSides}];

PS.register=function(set){
if(!set||typeof set.id!=='string'||typeof set.sides!=='function')return false;
SETS=SETS.filter(function(s){return s.id!==set.id;});
SETS.push({id:set.id,label:String(set.label||set.id).toUpperCase(),order:typeof set.order==='number'?set.order:50,sides:set.sides});
SETS.sort(function(a,b){return a.order-b.order;});
if(typeof set.team==='function'&&D()&&typeof D().addTeamSource==='function')D().addTeamSource(set.team);
return true;
};
PS.sets=function(){
return SETS.map(function(s){
var l=[];
try{l=s.sides()||[];}catch(e){l=[];}
l.forEach(function(x){if(!x.set)x.set=s.id;});
return{id:s.id,label:s.label,sides:l};
}).filter(function(s){return s.sides.length>0;});
};
PS.all=function(){var out=[];PS.sets().forEach(function(s){out=out.concat(s.sides);});return out;};
PS.side=function(id){
var l=PS.all();
for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];
return null;
};

var GREATS_NOTE='Each nation\'s best-ever XI, and a World XI, picked from the game\'s own players.';
PS.GREATS_NOTE=GREATS_NOTE;

PS.pickerTeams=function(){
return greatSides().map(function(s){
var t=greatsTeam(s.id);
var n=s.flag?nationOf(s.flag):null;
return t?{id:s.id,name:s.name,sheetName:s.flag?(n?n.name:s.flag):s.name,short:s.short,kit:t.kit||{},code:s.flag||'WLD',intl: !!s.flag,group:'greats',groupLabel:'THE GREATS',
groupNote:GREATS_NOTE,tag:s.flag?s.flag+' GREATS':'ALL NATIONS'}:null;
}).filter(Boolean);
};


function hook(){var Dt=D();if(Dt&&typeof Dt.addTeamSource==='function'){Dt.addTeamSource(function(id){return isGreat(id)?greatsTeam(id):null;});return true;}return false;}
if(!hook()&&root.setTimeout)root.setTimeout(hook,0);
})(typeof window!=='undefined'?window:globalThis);
