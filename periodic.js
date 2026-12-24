/* NU Chemistry Study — পর্যায় সারণি (periodic.js)
   Pure client-side, no external libraries. Globals prefixed with "per",
   except the required entry point showPeriodic(). */
(function(){
'use strict';
function perEsc(s){return (typeof esc==='function')?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function perBn(n){return String(n).replace(/[0-9]/g,function(d){return '০১২৩৪৫৬৭৮৯'[+d];});}

/* [Z, symbol, English name, Bengali name, atomic mass, group (0 = f-block), period, category]
   Masses are standard atomic weights; [n] = mass number of the most stable known isotope. */
var perElements=[
[1,'H','Hydrogen','হাইড্রোজেন','1.008',1,1,'nonmetal'],
[2,'He','Helium','হিলিয়াম','4.003',18,1,'noble'],
[3,'Li','Lithium','লিথিয়াম','6.94',1,2,'alkali'],
[4,'Be','Beryllium','বেরিলিয়াম','9.012',2,2,'alkaline'],
[5,'B','Boron','বোরন','10.81',13,2,'metalloid'],
[6,'C','Carbon','কার্বন','12.011',14,2,'nonmetal'],
[7,'N','Nitrogen','নাইট্রোজেন','14.007',15,2,'nonmetal'],
[8,'O','Oxygen','অক্সিজেন','15.999',16,2,'nonmetal'],
[9,'F','Fluorine','ফ্লোরিন','18.998',17,2,'halogen'],
[10,'Ne','Neon','নিয়ন','20.180',18,2,'noble'],
[11,'Na','Sodium','সোডিয়াম','22.990',1,3,'alkali'],
[12,'Mg','Magnesium','ম্যাগনেসিয়াম','24.305',2,3,'alkaline'],
[13,'Al','Aluminium','অ্যালুমিনিয়াম','26.982',13,3,'post'],
[14,'Si','Silicon','সিলিকন','28.085',14,3,'metalloid'],
[15,'P','Phosphorus','ফসফরাস','30.974',15,3,'nonmetal'],
[16,'S','Sulfur','সালফার','32.06',16,3,'nonmetal'],
[17,'Cl','Chlorine','ক্লোরিন','35.45',17,3,'halogen'],
[18,'Ar','Argon','আর্গন','39.948',18,3,'noble'],
[19,'K','Potassium','পটাশিয়াম','39.098',1,4,'alkali'],
[20,'Ca','Calcium','ক্যালসিয়াম','40.078',2,4,'alkaline'],
[21,'Sc','Scandium','স্ক্যান্ডিয়াম','44.956',3,4,'transition'],
[22,'Ti','Titanium','টাইটানিয়াম','47.867',4,4,'transition'],
[23,'V','Vanadium','ভ্যানাডিয়াম','50.942',5,4,'transition'],
[24,'Cr','Chromium','ক্রোমিয়াম','51.996',6,4,'transition'],
[25,'Mn','Manganese','ম্যাঙ্গানিজ','54.938',7,4,'transition'],
[26,'Fe','Iron','আয়রন','55.845',8,4,'transition'],
[27,'Co','Cobalt','কোবাল্ট','58.933',9,4,'transition'],
[28,'Ni','Nickel','নিকেল','58.693',10,4,'transition'],
[29,'Cu','Copper','কপার','63.546',11,4,'transition'],
[30,'Zn','Zinc','জিংক','65.38',12,4,'transition'],
[31,'Ga','Gallium','গ্যালিয়াম','69.723',13,4,'post'],
[32,'Ge','Germanium','জার্মেনিয়াম','72.630',14,4,'metalloid'],
[33,'As','Arsenic','আর্সেনিক','74.922',15,4,'metalloid'],
[34,'Se','Selenium','সেলেনিয়াম','78.971',16,4,'nonmetal'],
[35,'Br','Bromine','ব্রোমিন','79.904',17,4,'halogen'],
[36,'Kr','Krypton','ক্রিপ্টন','83.798',18,4,'noble'],
[37,'Rb','Rubidium','রুবিডিয়াম','85.468',1,5,'alkali'],
[38,'Sr','Strontium','স্ট্রনশিয়াম','87.62',2,5,'alkaline'],
[39,'Y','Yttrium','ইট্রিয়াম','88.906',3,5,'transition'],
[40,'Zr','Zirconium','জিরকোনিয়াম','91.224',4,5,'transition'],
[41,'Nb','Niobium','নায়োবিয়াম','92.906',5,5,'transition'],
[42,'Mo','Molybdenum','মলিবডেনাম','95.95',6,5,'transition'],
[43,'Tc','Technetium','টেকনেশিয়াম','[98]',7,5,'transition'],
[44,'Ru','Ruthenium','রুথেনিয়াম','101.07',8,5,'transition'],
[45,'Rh','Rhodium','রোডিয়াম','102.91',9,5,'transition'],
[46,'Pd','Palladium','প্যালাডিয়াম','106.42',10,5,'transition'],
[47,'Ag','Silver','সিলভার','107.87',11,5,'transition'],
[48,'Cd','Cadmium','ক্যাডমিয়াম','112.41',12,5,'transition'],
[49,'In','Indium','ইন্ডিয়াম','114.82',13,5,'post'],
[50,'Sn','Tin','টিন','118.71',14,5,'post'],
[51,'Sb','Antimony','অ্যান্টিমনি','121.76',15,5,'metalloid'],
[52,'Te','Tellurium','টেলুরিয়াম','127.60',16,5,'metalloid'],
[53,'I','Iodine','আয়োডিন','126.90',17,5,'halogen'],
[54,'Xe','Xenon','জেনন','131.29',18,5,'noble'],
[55,'Cs','Caesium','সিজিয়াম','132.91',1,6,'alkali'],
[56,'Ba','Barium','বেরিয়াম','137.33',2,6,'alkaline'],
[57,'La','Lanthanum','ল্যান্থানাম','138.91',0,6,'lanthanide'],
[58,'Ce','Cerium','সেরিয়াম','140.12',0,6,'lanthanide'],
[59,'Pr','Praseodymium','প্রাসিওডিমিয়াম','140.91',0,6,'lanthanide'],
[60,'Nd','Neodymium','নিওডিমিয়াম','144.24',0,6,'lanthanide'],
[61,'Pm','Promethium','প্রোমেথিয়াম','[145]',0,6,'lanthanide'],
[62,'Sm','Samarium','সামারিয়াম','150.36',0,6,'lanthanide'],
[63,'Eu','Europium','ইউরোপিয়াম','151.96',0,6,'lanthanide'],
[64,'Gd','Gadolinium','গ্যাডোলিনিয়াম','157.25',0,6,'lanthanide'],
[65,'Tb','Terbium','টার্বিয়াম','158.93',0,6,'lanthanide'],
[66,'Dy','Dysprosium','ডিসপ্রোসিয়াম','162.50',0,6,'lanthanide'],
[67,'Ho','Holmium','হোলমিয়াম','164.93',0,6,'lanthanide'],
[68,'Er','Erbium','আর্বিয়াম','167.26',0,6,'lanthanide'],
[69,'Tm','Thulium','থুলিয়াম','168.93',0,6,'lanthanide'],
[70,'Yb','Ytterbium','ইটার্বিয়াম','173.05',0,6,'lanthanide'],
[71,'Lu','Lutetium','লুটেশিয়াম','174.97',0,6,'lanthanide'],
[72,'Hf','Hafnium','হাফনিয়াম','178.49',4,6,'transition'],
[73,'Ta','Tantalum','ট্যান্টালাম','180.95',5,6,'transition'],
[74,'W','Tungsten','টাংস্টেন','183.84',6,6,'transition'],
[75,'Re','Rhenium','রেনিয়াম','186.21',7,6,'transition'],
[76,'Os','Osmium','অস্মিয়াম','190.23',8,6,'transition'],
[77,'Ir','Iridium','ইরিডিয়াম','192.22',9,6,'transition'],
[78,'Pt','Platinum','প্লাটিনাম','195.08',10,6,'transition'],
[79,'Au','Gold','গোল্ড','196.97',11,6,'transition'],
[80,'Hg','Mercury','মার্কারি','200.59',12,6,'transition'],
[81,'Tl','Thallium','থ্যালিয়াম','204.38',13,6,'post'],
[82,'Pb','Lead','লেড','207.2',14,6,'post'],
[83,'Bi','Bismuth','বিসমাথ','208.98',15,6,'post'],
[84,'Po','Polonium','পোলোনিয়াম','[209]',16,6,'post'],
[85,'At','Astatine','অ্যাস্টাটিন','[210]',17,6,'halogen'],
[86,'Rn','Radon','রেডন','[222]',18,6,'noble'],
[87,'Fr','Francium','ফ্রান্সিয়াম','[223]',1,7,'alkali'],
[88,'Ra','Radium','রেডিয়াম','226',2,7,'alkaline'],
[89,'Ac','Actinium','অ্যাক্টিনিয়াম','[227]',0,7,'actinide'],
[90,'Th','Thorium','থোরিয়াম','232.04',0,7,'actinide'],
[91,'Pa','Protactinium','প্রোট্যাক্টিনিয়াম','231.04',0,7,'actinide'],
[92,'U','Uranium','ইউরেনিয়াম','238.03',0,7,'actinide'],
[93,'Np','Neptunium','নেপচুনিয়াম','[237]',0,7,'actinide'],
[94,'Pu','Plutonium','প্লুটোনিয়াম','[244]',0,7,'actinide'],
[95,'Am','Americium','অ্যামেরিসিয়াম','[243]',0,7,'actinide'],
[96,'Cm','Curium','কিউরিয়াম','[247]',0,7,'actinide'],
[97,'Bk','Berkelium','বার্কেলিয়াম','[247]',0,7,'actinide'],
[98,'Cf','Californium','ক্যালিফোর্নিয়াম','[251]',0,7,'actinide'],
[99,'Es','Einsteinium','আইনস্টাইনিয়াম','[252]',0,7,'actinide'],
[100,'Fm','Fermium','ফার্মিয়াম','[257]',0,7,'actinide'],
[101,'Md','Mendelevium','মেন্ডেলেভিয়াম','[258]',0,7,'actinide'],
[102,'No','Nobelium','নোবেলিয়াম','[259]',0,7,'actinide'],
[103,'Lr','Lawrencium','লরেনসিয়াম','[266]',0,7,'actinide'],
[104,'Rf','Rutherfordium','রাদারফোর্ডিয়াম','[267]',4,7,'transition'],
[105,'Db','Dubnium','ডুবনিয়াম','[268]',5,7,'transition'],
[106,'Sg','Seaborgium','সিবোর্গিয়াম','[269]',6,7,'transition'],
[107,'Bh','Bohrium','বোরিয়াম','[270]',7,7,'transition'],
[108,'Hs','Hassium','হ্যাসিয়াম','[277]',8,7,'transition'],
[109,'Mt','Meitnerium','মাইটনেরিয়াম','[278]',9,7,'transition'],
[110,'Ds','Darmstadtium','ডার্মস্টাডটিয়াম','[281]',10,7,'transition'],
[111,'Rg','Roentgenium','রন্টজেনিয়াম','[282]',11,7,'transition'],
[112,'Cn','Copernicium','কোপার্নিসিয়াম','[285]',12,7,'transition'],
[113,'Nh','Nihonium','নিহোনিয়াম','[286]',13,7,'post'],
[114,'Fl','Flerovium','ফ্লেরোভিয়াম','[289]',14,7,'post'],
[115,'Mc','Moscovium','মস্কোভিয়াম','[290]',15,7,'post'],
[116,'Lv','Livermorium','লিভারমোরিয়াম','[293]',16,7,'post'],
[117,'Ts','Tennessine','টেনেসিন','[294]',17,7,'halogen'],
[118,'Og','Oganesson','ওগানেসন','[294]',18,7,'noble']
];
var perCats={
 alkali:{bn:'ক্ষার ধাতু',color:'#fca5a5'},
 alkaline:{bn:'মৃৎক্ষার ধাতু',color:'#fdba74'},
 transition:{bn:'অবস্থান্তর ধাতু',color:'#fde68a'},
 post:{bn:'পরবর্তী ধাতু',color:'#a7f3d0'},
 metalloid:{bn:'ধাতুকল্প',color:'#6ee7b7'},
 nonmetal:{bn:'অধাতু',color:'#93c5fd'},
 halogen:{bn:'হ্যালোজেন',color:'#c4b5fd'},
 noble:{bn:'নিষ্ক্রিয় গ্যাস',color:'#f9a8d4'},
 lanthanide:{bn:'ল্যান্থানাইড',color:'#fda4af'},
 actinide:{bn:'অ্যাক্টিনাইড',color:'#f0abfc'}
};
/* Common oxidation states + a short fact, where well established. Absent = shown honestly as unknown. */
var perFacts={
1:['−1, +1','সবচেয়ে হালকা মৌল; মহাবিশ্বে সবচেয়ে বেশি পরিমাণে আছে।'],
2:['0','নিষ্ক্রিয় গ্যাস; বেলুন ও ক্রায়োজেনিক শীতলীকরণে ব্যবহৃত হয়।'],
3:['+1','সবচেয়ে হালকা ধাতু; রিচার্জেবল ব্যাটারিতে গুরুত্বপূর্ণ।'],
4:['+2','হালকা ও শক্ত; বিষাক্ত যৌগ তৈরি করে।'],
5:['+3','ধাতুকল্প; বোরিক অম্ল ও বোরাক্সের উপাদান।'],
6:['−4, +2, +4','জৈব রসায়নের ভিত্তি; হীরা ও গ্রাফাইট এর রূপভেদ।'],
7:['−3, +3, +5','বায়ুমণ্ডলের প্রায় ৭৮%; অ্যামোনিয়া ও সারের মূল উপাদান।'],
8:['−2, −1','শ্বসন ও দহনের জন্য অপরিহার্য; ভূত্বকে সবচেয়ে বেশি।'],
9:['−1','সবচেয়ে তড়িৎ-ঋণাত্মক ও সবচেয়ে সক্রিয় অধাতু।'],
10:['0','নিষ্ক্রিয় গ্যাস; বিজ্ঞাপন বাতিতে কমলা-লাল আলো দেয়।'],
11:['+1','পানির সঙ্গে তীব্রভাবে বিক্রিয়া করে; NaCl সাধারণ লবণ।'],
12:['+2','ক্লোরোফিলের কেন্দ্রীয় ধাতু; হালকা সংকর ধাতুতে ব্যবহৃত।'],
13:['+3','ভূত্বকে সবচেয়ে বেশি ধাতু; হালকা ও মরিচা-প্রতিরোধী।'],
14:['−4, +4','অর্ধপরিবাহী শিল্পের ভিত্তি; বালি মূলত SiO₂।'],
15:['−3, +3, +5','DNA ও ATP-র অপরিহার্য উপাদান; সাদা ফসফরাস স্বতঃদাহ্য।'],
16:['−2, +4, +6','সালফিউরিক অম্লের উপাদান; প্রোটিনেও থাকে।'],
17:['−1, +1, +5, +7','সবুজাভ-হলুদ বিষাক্ত গ্যাস; পানি জীবাণুমুক্ত করতে ব্যবহৃত।'],
18:['0','বায়ুমণ্ডলের প্রায় ০.৯৩%; ঢালাইয়ে নিষ্ক্রিয় পরিবেশ দেয়।'],
19:['+1','উদ্ভিদের অপরিহার্য পুষ্টি উপাদান; পটাশ সারে থাকে।'],
20:['+2','হাড় ও দাঁতের প্রধান উপাদান; চুনাপাথরে CaCO₃ থাকে।'],
22:['+4','হালকা, শক্ত ও ক্ষয়-প্রতিরোধী; TiO₂ সাদা রঞ্জক।'],
23:['+2, +3, +4, +5','ইস্পাতকে শক্ত করে; নানা রঙের যৌগ দেয়।'],
24:['+2, +3, +6','স্টেইনলেস স্টিল ও ক্রোম প্রলেপে ব্যবহৃত; ডাইক্রোমেট জারক।'],
25:['+2, +4, +7','KMnO₄ শক্তিশালী জারক; ইস্পাত শিল্পে গুরুত্বপূর্ণ।'],
26:['+2, +3','হিমোগ্লোবিনের কেন্দ্র; ইস্পাতের মূল উপাদান, চুম্বকীয়।'],
27:['+2, +3','ভিটামিন B₁₂-তে থাকে; শক্তিশালী চুম্বক সংকরে ব্যবহৃত।'],
28:['+2, +3','স্টেইনলেস স্টিল ও মুদ্রায় ব্যবহৃত; ক্ষয়-প্রতিরোধী।'],
29:['+1, +2','তড়িৎ পরিবাহিতায় রুপার পরেই; নীল CuSO₄ পরিচিত যৌগ।'],
30:['+2','গ্যালভানাইজিংয়ে লোহাকে মরিচা থেকে বাঁচায়।'],
33:['−3, +3, +5','বিষাক্ত ধাতুকল্প; ভূগর্ভস্থ পানিতে দূষণ ঘটাতে পারে।'],
35:['−1, +1, +5','কক্ষ তাপমাত্রায় তরল অধাতু; লালচে-বাদামি বাষ্প দেয়।'],
36:['0','নিষ্ক্রিয় গ্যাস; বিশেষ বাতিতে ব্যবহৃত হয়।'],
47:['+1','সব ধাতুর মধ্যে সেরা তড়িৎ পরিবাহী।'],
50:['+2, +4','টিনের প্রলেপ (টিনপ্লেট) ও সোল্ডারে ব্যবহৃত।'],
53:['−1, +1, +5, +7','থাইরয়েড হরমোনের উপাদান; আয়োডিনযুক্ত লবণে থাকে।'],
54:['0','নিষ্ক্রিয় গ্যাস হলেও XeF₂, XeF₄-এর মতো যৌগ তৈরি করে।'],
56:['+2','BaSO₄ এক্স-রে পরীক্ষায় (বেরিয়াম মিল) ব্যবহৃত হয়।'],
74:['+6','সব ধাতুর মধ্যে সর্বোচ্চ গলনাঙ্ক; বাতির ফিলামেন্টে ব্যবহৃত।'],
78:['+2, +4','অনুঘটক হিসেবে বিখ্যাত; গাড়ির ক্যাটালিটিক কনভার্টারে থাকে।'],
79:['+1, +3','ক্ষয় হয় না; অলংকার ও ইলেকট্রনিক্সে ব্যবহৃত।'],
80:['+1, +2','কক্ষ তাপমাত্রায় তরল ধাতু; বিষাক্ত।'],
82:['+2, +4','ঘন ও নরম ধাতু; বিষাক্ত, ব্যাটারিতে ব্যবহৃত হয়।'],
86:['0','তেজস্ক্রিয় নিষ্ক্রিয় গ্যাস; ঘরে জমলে স্বাস্থ্যঝুঁকি।'],
88:['+2','তীব্র তেজস্ক্রিয়; মেরি কুরি আবিষ্কার করেন।'],
92:['+4, +6','পারমাণবিক জ্বালানি; U-235 বিভাজনযোগ্য।'],
94:['+3, +4, +6','কৃত্রিমভাবে তৈরি তেজস্ক্রিয় মৌল; পারমাণবিক অস্ত্র ও জ্বালানিতে ব্যবহৃত।']
};
/* Electron-configuration exceptions to simple Aufbau filling (noble-gas shorthand). */
var perExc={
24:'[Ar] 3d5 4s1',29:'[Ar] 3d10 4s1',41:'[Kr] 4d4 5s1',42:'[Kr] 4d5 5s1',
44:'[Kr] 4d7 5s1',45:'[Kr] 4d8 5s1',46:'[Kr] 4d10',47:'[Kr] 4d10 5s1',
57:'[Xe] 5d1 6s2',58:'[Xe] 4f1 5d1 6s2',64:'[Xe] 4f7 5d1 6s2',
78:'[Xe] 4f14 5d9 6s1',79:'[Xe] 4f14 5d10 6s1',89:'[Rn] 6d1 7s2',
90:'[Rn] 6d2 7s2',91:'[Rn] 5f2 6d1 7s2',92:'[Rn] 5f3 6d1 7s2',
93:'[Rn] 5f4 6d1 7s2',96:'[Rn] 5f7 6d1 7s2',103:'[Rn] 5f14 7s2 7p1'
};
var perNoble={He:2,Ne:10,Ar:18,Kr:36,Xe:54,Rn:86};
var perAufbau=[['1s',2],['2s',2],['2p',6],['3s',2],['3p',6],['4s',2],['3d',10],['4p',6],['5s',2],['4d',10],['5p',6],['6s',2],['4f',14],['5d',10],['6p',6],['7s',2],['5f',14],['6d',10],['7p',6]];
var perState={q:'',cat:'',sel:1};

function perSortTokens(tokens){
  var order={s:0,p:1,d:2,f:3};
  return tokens.slice().sort(function(a,b){
    var ma=a.match(/^(\d)([spdf])(\d+)$/),mb=b.match(/^(\d)([spdf])(\d+)$/);
    if(!ma||!mb)return 0;
    return (+ma[1]-+mb[1])||(order[ma[2]]-order[mb[2]]);
  });
}
function perConfig(z){
  if(perExc[z])return perExc[z];
  var left=z,parts=[],counts=[];
  for(var i=0;i<perAufbau.length&&left>0;i++){
    var take=Math.min(perAufbau[i][1],left);
    parts.push(perAufbau[i][0]+take);counts.push(take);left-=take;
  }
  /* Noble-gas shorthand: largest noble core strictly below z. */
  var cores=[[86,'Rn'],[54,'Xe'],[36,'Kr'],[18,'Ar'],[10,'Ne'],[2,'He']];
  for(var c=0;c<cores.length;c++){
    if(z>cores[c][0]){
      var sum=0,k=0;
      while(k<counts.length&&sum<cores[c][0]){sum+=counts[k];k++;}
      if(sum===cores[c][0]&&k<parts.length)
        return '['+cores[c][1]+'] '+perSortTokens(parts.slice(k)).join(' ');
      break;
    }
  }
  return perSortTokens(parts).join(' ');
}
function perShells(z){
  var tokens=perConfig(z).split(' '),shells={};
  tokens.forEach(function(t){
    var m=t.match(/^\[(\w+)\]$/);
    if(m){perShells(perNoble[m[1]]).forEach(function(n,i){shells[i+1]=(shells[i+1]||0)+n;});return;}
    var m2=t.match(/^(\d)[spdf](\d+)$/);
    if(m2)shells[+m2[1]]=(shells[+m2[1]]||0)+(+m2[2]);
  });
  var out=[];for(var i=1;shells[i];i++)out.push(shells[i]);
  return out;
}
function perSup(cfg){
  return perEsc(cfg).replace(/([spdf])(\d+)/g,function(_,l,n){
    return l+n.replace(/[0-9]/g,function(d){return '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d];});
  });
}
function perByZ(z){for(var i=0;i<perElements.length;i++)if(perElements[i][0]===z)return perElements[i];return null;}
function perMatches(e){
  if(perState.cat&&e[7]!==perState.cat)return false;
  var q=perState.q.trim().toLowerCase();
  if(!q)return true;
  return e[1].toLowerCase()===q||e[1].toLowerCase().indexOf(q)===0||
    e[2].toLowerCase().indexOf(q)>=0||e[3].indexOf(perState.q.trim())>=0||String(e[0])===q;
}
function perCell(e){
  var dim=perMatches(e)?'':' per-dim';
  var sel=perState.sel===e[0]?' per-sel':'';
  return '<button type="button" class="per-el'+dim+sel+'" style="background:'+perCats[e[7]].color+'" '+
    'onclick="perSelect('+e[0]+')" title="'+perEsc(e[3])+' ('+perEsc(e[2])+')">'+
    '<span class="per-z">'+perBn(e[0])+'</span><span class="per-sym">'+perEsc(e[1])+'</span>'+
    '<span class="per-name">'+perEsc(e[3])+'</span><span class="per-mass">'+perEsc(e[4])+'</span></button>';
}
function perGridHTML(){
  var byPos={};
  perElements.forEach(function(e){if(e[5]>0)byPos[e[6]+'-'+e[5]]=e;});
  var html='<div class="per-scroll"><div class="per-grid">';
  for(var g=1;g<=18;g++)html+='<div class="per-head">'+perBn(g)+'</div>';
  for(var p=1;p<=7;p++){
    for(var gg=1;gg<=18;gg++){
      if((p===6||p===7)&&gg===3){
        var lab=p===6?'৫৭–৭১':'৮৯–১০৩';
        var cls=p===6?'lanthanide':'actinide';
        html+='<div class="per-el per-place" style="background:'+perCats[cls].color+'"><span class="per-sym" style="font-size:.72rem">'+lab+'</span><span class="per-name">'+perCats[cls].bn+'</span></div>';
        continue;
      }
      var e=byPos[p+'-'+gg];
      html+=e?perCell(e):'<div class="per-empty"></div>';
    }
  }
  html+='<div class="per-fgap"></div>';
  [57,89].forEach(function(start){
    for(var i=0;i<3;i++)html+='<div class="per-empty"></div>';
    for(var z=start;z<start+15;z++)html+=perCell(perByZ(z));
  });
  html+='</div></div>';
  return html;
}
function perShellSVG(e){
  var shells=perShells(e[0]),size=240,c=size/2,maxR=c-14;
  var step=shells.length>1?maxR/shells.length:maxR;
  var svg='<svg class="per-svg" viewBox="0 0 '+size+' '+size+'" role="img" aria-label="'+perEsc(e[3])+'-এর কক্ষপথ চিত্র">';
  shells.forEach(function(n,i){
    var r=step*(i+0.72);
    svg+='<circle cx="'+c+'" cy="'+c+'" r="'+r.toFixed(1)+'" fill="none" stroke="#c4b5fd" stroke-width="1.5"/>';
    for(var k=0;k<n;k++){
      var a=(2*Math.PI*k/n)-Math.PI/2+(i%2?0.18:0);
      svg+='<circle cx="'+(c+r*Math.cos(a)).toFixed(1)+'" cy="'+(c+r*Math.sin(a)).toFixed(1)+'" r="3.2" fill="#6d28d9"/>';
    }
  });
  svg+='<circle cx="'+c+'" cy="'+c+'" r="17" fill="#4c1d95"/><text x="'+c+'" y="'+(c+5)+'" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">'+perEsc(e[1])+'</text></svg>';
  return svg;
}
function perDetailHTML(){
  var e=perByZ(perState.sel);if(!e)return '';
  var fact=perFacts[e[0]];
  var shells=perShells(e[0]);
  var groupTxt=e[5]>0?('গ্রুপ '+perBn(e[5])):(e[7]==='lanthanide'?'f-ব্লক (ল্যান্থানাইড সারি)':'f-ব্লক (অ্যাক্টিনাইড সারি)');
  var predicted=e[0]>=104?' <span class="per-note">(ভারী মৌল — ধর্মসমূহ মূলত পূর্বানুমানভিত্তিক)</span>':'';
  return '<div class="per-detail"><div class="per-detail-main">'+
    '<h3><span class="per-big" style="background:'+perCats[e[7]].color+'">'+perEsc(e[1])+'</span> '+
    perEsc(e[3])+' <span class="per-en">('+perEsc(e[2])+')</span></h3>'+
    '<table class="per-table">'+
    '<tr><th>পারমাণবিক সংখ্যা (Z)</th><td>'+perBn(e[0])+' ('+e[0]+')</td></tr>'+
    '<tr><th>পারমাণবিক ভর</th><td>'+perEsc(e[4])+' u</td></tr>'+
    '<tr><th>শ্রেণি</th><td>'+perCats[e[7]].bn+predicted+'</td></tr>'+
    '<tr><th>অবস্থান</th><td>'+groupTxt+' · পর্যায় '+perBn(e[6])+'</td></tr>'+
    '<tr><th>ইলেকট্রন বিন্যাস</th><td class="per-cfg">'+perSup(perConfig(e[0]))+'</td></tr>'+
    '<tr><th>কক্ষ অনুযায়ী ইলেকট্রন</th><td>'+shells.map(perBn).join(', ')+' <span class="per-note">(K, L, M…)</span></td></tr>'+
    '<tr><th>সাধারণ জারণ অবস্থা</th><td>'+(fact?perEsc(fact[0]):'নির্ভরযোগ্য তথ্য এখানে দেওয়া নেই')+'</td></tr>'+
    (fact?'<tr><th>জানার মতো তথ্য</th><td>'+perEsc(fact[1])+'</td></tr>':'')+
    '</table></div><div class="per-detail-side">'+perShellSVG(e)+
    '<p class="per-note">দ্বিমাত্রিক কক্ষপথ চিত্র — প্রতিটি বিন্দু একটি ইলেকট্রন (মোট '+perBn(e[0])+'টি)</p></div></div>';
}
function perLegendHTML(){
  var html='<div class="per-legend">';
  Object.keys(perCats).forEach(function(k){
    html+='<button type="button" class="per-leg'+(perState.cat===k?' per-leg-on':'')+'" onclick="perFilterCat(\''+k+'\')">'+
      '<span class="per-swatch" style="background:'+perCats[k].color+'"></span>'+perCats[k].bn+'</button>';
  });
  if(perState.cat)html+='<button type="button" class="per-leg" onclick="perFilterCat(\'\')">✕ ফিল্টার মুছুন</button>';
  return html+'</div>';
}
function perRender(){
  var root=document.getElementById('per-root');if(!root)return;
  var count=perElements.filter(perMatches).length;
  root.innerHTML=
    '<h2>পর্যায় সারণি</h2>'+
    '<p class="per-intro">১১৮টি মৌলের সম্পূর্ণ সারণি। যেকোনো মৌলে চাপ দিলে বিস্তারিত তথ্য, ইলেকট্রন বিন্যাস ও কক্ষপথ চিত্র দেখা যাবে। '+
    'মোবাইলে সারণিটি পাশে টেনে (স্ক্রল করে) দেখুন।</p>'+
    '<div class="per-tools"><input id="per-search" type="search" placeholder="খুঁজুন: নাম, প্রতীক বা পারমাণবিক সংখ্যা — যেমন Fe, লোহা, 26" value="'+perEsc(perState.q)+'" oninput="perSearch(this.value)">'+
    '<span class="per-count">'+perBn(count)+'টি মৌল দেখাচ্ছে</span></div>'+
    perLegendHTML()+perGridHTML()+
    '<p class="per-note">ল্যান্থানাইড (৫৭–৭১) ও অ্যাক্টিনাইড (৮৯–১০৩) সারি মূল সারণির নিচে আলাদা করে দেখানো হয়েছে। '+
    'বন্ধনীতে দেওয়া ভর [n] হলো সবচেয়ে স্থিতিশীল পরিচিত আইসোটোপের ভর সংখ্যা।</p>'+
    '<div id="per-detail">'+perDetailHTML()+'</div>';
  var inp=document.getElementById('per-search');
  if(inp&&perState.q){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);}
}
function perInjectCSS(){
  if(document.getElementById('per-css'))return;
  var st=document.createElement('style');st.id='per-css';
  st.textContent=
  '.per-intro{line-height:1.8}.per-tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0}'+
  '.per-tools input{flex:1;min-width:220px;padding:12px 16px;border:2px solid #c4b5fd;border-radius:999px;font-size:1rem;background:#fff;color:#172554}'+
  '.per-count{font-weight:700;color:#6d28d9}.per-legend{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 14px}'+
  '.per-leg{display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.85);color:#3730a3;border:2px solid #ddd6fe;border-radius:999px;padding:6px 13px;font-size:.9rem;font-weight:700;cursor:pointer}'+
  '.per-leg-on{border-color:#6d28d9;background:#ede9fe}.per-swatch{width:14px;height:14px;border-radius:4px;border:1px solid rgba(0,0,0,.18);display:inline-block}'+
  '.per-scroll{overflow-x:auto;padding-bottom:8px;-webkit-overflow-scrolling:touch}'+
  '.per-grid{display:grid;grid-template-columns:repeat(18,minmax(52px,1fr));gap:3px;min-width:980px}'+
  '.per-head{text-align:center;font-weight:700;color:#6d28d9;font-size:.8rem;padding:2px 0}'+
  '.per-el{position:relative;border:1px solid rgba(76,29,149,.25);border-radius:8px;padding:13px 2px 5px;min-height:58px;color:#1e1b4b;cursor:pointer;font-family:inherit;text-align:center;line-height:1.15}'+
  '.per-el:hover{outline:2px solid #6d28d9}.per-sel{outline:3px solid #4c1d95;outline-offset:-1px}'+
  '.per-dim{opacity:.14}.per-z{position:absolute;top:2px;left:4px;font-size:.62rem;font-weight:700}'+
  '.per-sym{display:block;font-size:1.02rem;font-weight:800}.per-name{display:block;font-size:.6rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.per-mass{display:block;font-size:.58rem;color:#4338ca}.per-place{cursor:default;display:flex;flex-direction:column;justify-content:center}'+
  '.per-empty{min-height:58px}.per-fgap{grid-column:1/-1;height:12px}'+
  '.per-note{color:#6d28d9;font-size:.9rem;line-height:1.7}'+
  '.per-detail{display:flex;gap:22px;flex-wrap:wrap;background:rgba(255,255,255,.92);border-radius:20px;padding:22px;margin:16px 0;box-shadow:0 10px 26px rgba(30,27,75,.1)}'+
  '.per-detail-main{flex:1;min-width:260px}.per-detail-side{text-align:center}.per-svg{width:240px;max-width:80vw;height:auto}'+
  '.per-big{display:inline-block;border-radius:12px;padding:6px 14px;border:1px solid rgba(76,29,149,.3)}'+
  '.per-en{color:#6d28d9;font-size:1rem}.per-table{border-collapse:collapse;width:100%;line-height:1.7}'+
  '.per-table th,.per-table td{border:1px solid #ddd6fe;padding:8px 10px;text-align:left;vertical-align:top}'+
  '.per-table th{background:#ede9fe;white-space:nowrap}.per-cfg{font-weight:700;letter-spacing:.02em}'+
  '@media(max-width:560px){.per-table th{white-space:normal}.per-detail{padding:16px}}';
  document.head.appendChild(st);
}
window.perSelect=function(z){perState.sel=z;perRender();
  var d=document.getElementById('per-detail');if(d)d.scrollIntoView({behavior:'smooth',block:'nearest'});};
window.perSearch=function(v){perState.q=v;perRender();};
window.perFilterCat=function(k){perState.cat=(perState.cat===k?'':k);perRender();};
window.showPeriodic=function(){
  if(typeof setTab==='function')setTab('periodic');
  perInjectCSS();
  app.innerHTML='<div id="per-root"></div>';
  perRender();window.scrollTo(0,0);
};
/* Exposed for verification / reuse. */
window.perElements=perElements;window.perConfig=perConfig;window.perShells=perShells;
})();
