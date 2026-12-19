/* 方角は上・右・下・左の順に0〜3。2桁の敵は交互に向きを変える。 */
(function(root){
  const levels = [
    {"name":"星灯りの村","cat":12,"limit":2,"walls":[],"enemies":[["push",17,"0"],["gun",4,"2"],["king",13,"",2]]},
    {"name":"木漏れ月の森","cat":12,"limit":3,"walls":[7,22],"enemies":[["gun",10,"1"],["push",18,"0"],["king",14,"",2]]},
    {"name":"繭の小径","cat":22,"limit":4,"walls":[8,13],"enemies":[["hook",20,"1"],["gun",15,"1"],["push",9,"2"],["king",2,"",3]]},
    {"name":"水車の河原","cat":8,"limit":4,"walls":[7,17],"enemies":[["gun",14,"30"],["push",13,"0"],["gun",20,"1"],["king",11,"",3]]},
    {"name":"鏡の湖","cat":22,"limit":4,"walls":[6,8,16,18],"enemies":[["swap",12,"1"],["gun",20,"10"],["push",7,"2"],["king",24,"",3]]},
    {"name":"舟歌の港","cat":23,"limit":6,"walls":[6,13],"enemies":[["hook",15,"1"],["gun",2,"32"],["swap",21,"1"],["king",20,"",4]]},
    {"name":"風渡る丘","cat":7,"limit":3,"walls":[0,24],"enemies":[["push",12,"0"],["gun",4,"2"],["gun",19,"0"],["king",8,"",3]]},
    {"name":"浮かぶ花園","cat":16,"limit":5,"walls":[6,8,17],"enemies":[["push",13,"3"],["hook",3,"31"],["gun",10,"10"],["gun",14,"3"],["king",5,"",4]]},
    {"name":"雲の架け橋","cat":12,"limit":5,"walls":[11,13],"enemies":[["hook",22,"0"],["gun",4,"32"],["swap",7,"2"],["push",16,"1"],["king",24,"",4]]},
    {"name":"王城の門","cat":11,"limit":7,"walls":[7,15,19],"enemies":[["swap",10,"10"],["push",8,"2"],["hook",16,"1"],["gun",20,"1"],["king",14,"",4]]},
    {"name":"月影の回廊","cat":24,"limit":6,"walls":[3,11,18],"enemies":[["push",23,"3"],["hook",14,"32"],["gun",6,"10"],["swap",10,"0"],["king",4,"",4]]},
    {"name":"黒月の玉座","cat":17,"limit":6,"walls":[6,8,16,18],"enemies":[["hook",7,"02"],["swap",4,"32"],["push",24,"0"],["gun",0,"12"],["king",11,"",5]]}
  ];
  if(typeof module!=='undefined')module.exports=levels;
  else root.Floors=levels;
})(globalThis);
