// STARFALL STATION — coordinates match map.png and collision.png (1536 x 570).
(function(g){
  const rooms=[
    ['Reactor',250,25,190,150],
    ['Security',100,205,190,155],
    ['MedBay',450,165,170,145],
    ['Cafeteria',620,0,330,285],
    ['Weapons',1040,15,190,160],
    ['Navigation',1280,105,245,180],
    ['Electrical',310,350,260,200],
    ['Admin',900,245,230,175],
    ['O2',1190,235,155,190],
    ['Storage',650,390,260,165],
    ['Shields',1030,420,220,140]
  ].map(([n,x,y,w,h])=>({n,x,y,w,h}));
  // The server uses collision.png as the authoritative walkable mask.
  // These rectangles are a lightweight fallback for client-side helpers.
  const halls=[
    [185,145,95,100],[270,170,210,45],[400,250,85,55],
    [500,255,160,45],[620,235,420,55],[930,205,170,60],
    [1100,155,220,65],[1220,245,90,120],[1080,340,150,55],
    [850,330,210,60],[540,350,150,60],[450,420,110,60],
    [600,440,100,55],[850,430,230,55],[1050,480,80,50]
  ].map(([x,y,w,h])=>({x,y,w,h}));
  const areas=rooms.concat(halls);
  const inside=(x,y)=>areas.some(a=>x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h);
  const walkable=(x,y,r=5)=>inside(x-r,y-r)&&inside(x+r,y-r)&&inside(x-r,y+r)&&inside(x+r,y+r);
  const tasks=[
    {id:'wire',t:'wiring',x:421,y:434,n:'Fix Wiring'},
    {id:'card',t:'card',x:775,y:85,n:'Swipe Card'},
    {id:'up',t:'upload',x:1000,y:320,n:'Upload Data'},
    {id:'down',t:'download',x:758,y:468,n:'Download Data'},
    {id:'react',t:'reactor',x:350,y:105,n:'Start Reactor'},
    {id:'ast',t:'asteroids',x:1130,y:100,n:'Clear Asteroids'},
    {id:'garb',t:'garbage',x:1245,y:350,n:'Empty Garbage'},
    {id:'fuel',t:'fuel',x:184,y:314,n:'Fuel Engines'},
    {id:'scan',t:'scan',x:520,y:235,n:'Submit Scan'},
    {id:'sort',t:'sort',x:850,y:480,n:'Sort Boxes'}
  ];
  const fix={lights:{x:430,y:440},reactor:{x:350,y:100},o2:{x:1270,y:325}};
  const vents=[{x:360,y:160},{x:690,y:475},{x:1100,y:470},{x:1280,y:360}];
  const M={w:1536,h:570,rooms,halls,areas,walkable,tasks,fix,vents,button:{x:780,y:140},spawn:{x:780,y:190}};
  if(typeof module!='undefined')module.exports=M;else g.M=M;
})(this);
