/* NU Chemistry Study — পর্যায় সারণি (periodic.js)
   Pure client-side, no external libraries. Globals prefixed with "per",
   except the required entry point showPeriodic(). */
(function(){
'use strict';
function perEsc(s){return (typeof esc==='function')?esc(s):String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function perBn(n){return String(n).replace(/[\u09E6-\u09EF]/g,function(d){return String(d.charCodeAt(0)-0x09E6);});}
/* Escaped text -> chemical formulas get real subscripts: H2O, Ca(OH)2, SiO\u2082 -> H<sub>2</sub>O etc.
   Digits after a letter or ')' only, so 104.5, U-235 and Bengali digits are untouched;
   sp2/sp3 become superscripts, not subscripts. */
function perFormula(t){
  return String(t)
    .replace(/([\u2080-\u2089]+)/g,function(m){return '<sub>'+m.replace(/[\u2080-\u2089]/g,function(d){return '0123456789'['\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'.indexOf(d)];})+'</sub>';})
    .replace(/\bsp([0-9])/g,'sp<sup>$1</sup>')
    .replace(/([A-Za-z\u0029])([0-9]+)/g,'$1<sub>$2</sub>');
}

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
/* Physical state at ~25 °C + melting / boiling points in °C, keyed by Z.
   [state, melt, boil]; null = not reliably known (shown honestly as unknown).
   'unknown' state = superheavy / barely synthesised; presumed solid unless noted. */
var perStates={solid:'কঠিন',liquid:'তরল',gas:'গ্যাস',unknown:'অজানা'};
var perPhys={
1:['gas','−259.14','−252.87'],2:['gas','−272.2 (চাপে)','−268.93'],3:['solid','180.54','1342'],
4:['solid','1287','2469'],5:['solid','2075','3927'],6:['solid','— (ঊর্ধ্বপাতন)','3642 (ঊর্ধ্বপাতন)'],
7:['gas','−210.1','−195.79'],8:['gas','−218.79','−182.96'],9:['gas','−219.67','−188.11'],
10:['gas','−248.59','−246.05'],11:['solid','97.79','883'],12:['solid','650','1090'],
13:['solid','660.32','2519'],14:['solid','1414','3265'],15:['solid','44.15 (সাদা ফসফরাস)','280.5'],
16:['solid','115.21','444.6'],17:['gas','−101.5','−34.04'],18:['gas','−189.35','−185.85'],
19:['solid','63.38','759'],20:['solid','842','1484'],21:['solid','1541','2836'],
22:['solid','1668','3287'],23:['solid','1910','3407'],24:['solid','1907','2671'],
25:['solid','1246','2061'],26:['solid','1538','2861'],27:['solid','1495','2927'],
28:['solid','1455','2913'],29:['solid','1084.62','2562'],30:['solid','419.53','907'],
31:['solid','29.76','2204'],32:['solid','938.25','2833'],33:['solid','817 (চাপে)','614 (ঊর্ধ্বপাতন)'],
34:['solid','221','685'],35:['liquid','−7.2','58.8'],36:['gas','−157.36','−153.22'],
37:['solid','39.31','688'],38:['solid','777','1382'],39:['solid','1526','3345'],
40:['solid','1855','4409'],41:['solid','2477','4744'],42:['solid','2623','4639'],
43:['solid','2157','4265'],44:['solid','2334','4150'],45:['solid','1964','3695'],
46:['solid','1554.9','2963'],47:['solid','961.78','2162'],48:['solid','321.07','767'],
49:['solid','156.6','2072'],50:['solid','231.93','2602'],51:['solid','630.63','1587'],
52:['solid','449.51','988'],53:['solid','113.7','184.3'],54:['gas','−111.75','−108.04'],
55:['solid','28.44','671'],56:['solid','727','1897'],57:['solid','920','3464'],
58:['solid','798','3443'],59:['solid','931','3520'],60:['solid','1024','3074'],
61:['solid','1042','3000'],62:['solid','1072','1794'],63:['solid','822','1529'],
64:['solid','1313','3273'],65:['solid','1356','3230'],66:['solid','1407','2567'],
67:['solid','1474','2700'],68:['solid','1529','2868'],69:['solid','1545','1950'],
70:['solid','824','1196'],71:['solid','1652','3402'],72:['solid','2233','4603'],
73:['solid','3017','5458'],74:['solid','3422','5555'],75:['solid','3186','5596'],
76:['solid','3033','5012'],77:['solid','2446','4428'],78:['solid','1768.3','3825'],
79:['solid','1064.18','2856'],80:['liquid','−38.83','356.73'],81:['solid','304','1473'],
82:['solid','327.46','1749'],83:['solid','271.4','1564'],84:['solid','254','962'],
85:['solid','302 (আনুমানিক)','337 (আনুমানিক)'],86:['gas','−71','−61.7'],
87:['unknown','27 (আনুমানিক)','677 (আনুমানিক)'],88:['solid','700','1737'],
89:['solid','1050','3200'],90:['solid','1750','4788'],91:['solid','1568','4027'],
92:['solid','1132.2','4131'],93:['solid','639','4174'],94:['solid','639.4','3228'],
95:['solid','1176','2607'],96:['solid','1340','3110'],97:['solid','986','2627'],
98:['solid','900','1470 (আনুমানিক)'],99:['solid','860','1260 (আনুমানিক)'],
100:['unknown','1527 (আনুমানিক)',null],101:['unknown','827 (আনুমানিক)',null],
102:['unknown','827 (আনুমানিক)',null],103:['unknown','1627 (আনুমানিক)',null],
104:['unknown','2100 (আনুমানিক)','5500 (আনুমানিক)'],105:['unknown',null,null],
106:['unknown',null,null],107:['unknown',null,null],108:['unknown',null,null],
109:['unknown',null,null],110:['unknown',null,null],111:['unknown',null,null],
112:['unknown',null,null],113:['unknown',null,null],114:['unknown',null,null],
115:['unknown',null,null],116:['unknown',null,null],117:['unknown',null,null],
118:['unknown',null,null]
};
/* Everyday Bengali aliases so search finds e.g. লোহা -> Fe, সোনা -> Au. */
var perAlias={26:['লোহা'],47:['রুপা','রূপা'],79:['সোনা'],29:['তামা'],30:['দস্তা'],
82:['সীসা'],80:['পারদ'],16:['গন্ধক'],50:['রাং'],11:['লবণ-ধাতু']};
/* Common oxidation states + a short fact, where well established. Absent = shown honestly as unknown. */
var perFacts={
1:['−1, +1','সবচেয়ে হালকা মৌল; মহাবিশ্বে সবচেয়ে বেশি পরিমাণে আছে।'],
2:['0','নিষ্ক্রিয় গ্যাস; বেলুন ও ক্রায়োজেনিক শীতলীকরণে ব্যবহৃত হয়।'],
3:['+1','সবচেয়ে হালকা ধাতু; রিচার্জেবল ব্যাটারিতে গুরুত্বপূর্ণ।'],
4:['+2','হালকা ও শক্ত; বিষাক্ত যৌগ তৈরি করে।'],
5:['+3','ধাতুকল্প; বোরিক অম্ল ও বোরাক্সের উপাদান।'],
6:['−4, +2, +4','জৈব রসায়নের ভিত্তি; হীরা ও গ্রাফাইট এর রূপভেদ।'],
7:['−3, +3, +5','বায়ুমণ্ডলের প্রায় 78%; অ্যামোনিয়া ও সারের মূল উপাদান।'],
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
18:['0','বায়ুমণ্ডলের প্রায় 0.93%; ঢালাইয়ে নিষ্ক্রিয় পরিবেশ দেয়।'],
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
var perState={q:'',cat:'',st:'',view:'table',sel:1};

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
function perStateOf(e){var p=perPhys[e[0]];return p?p[0]:'unknown';}
function perBlock(e){
  if(e[5]===0)return 'f';
  if(e[0]===2)return 'p'; /* He: 1s2 but placed with noble gases (p-block position) */
  if(e[5]<=2)return 's';
  if(e[5]<=12)return 'd';
  return 'p';
}
function perNeutrons(e){
  var m=parseFloat(String(e[4]).replace(/[\[\]]/g,''));
  return isNaN(m)?null:Math.max(0,Math.round(m)-e[0]);
}
function perMatches(e){
  if(perState.cat&&e[7]!==perState.cat)return false;
  if(perState.st&&perStateOf(e)!==perState.st)return false;
  var q=perState.q.trim().toLowerCase();
  if(!q)return true;
  var alias=perAlias[e[0]]||[];
  for(var i=0;i<alias.length;i++)if(alias[i].indexOf(perState.q.trim())>=0)return true;
  return e[1].toLowerCase()===q||e[1].toLowerCase().indexOf(q)===0||
    e[2].toLowerCase().indexOf(q)>=0||e[3].indexOf(perState.q.trim())>=0||String(e[0])===q;
}
/* Full (expanded) subshell tokens, e.g. Fe -> 1s2 2s2 2p6 3s2 3p6 3d6 4s2 */
function perFullTokens(z){
  var out=[];
  perConfig(z).split(' ').forEach(function(t){
    var m=t.match(/^\[(\w+)\]$/);
    if(m){
      var left=perNoble[m[1]];
      for(var i=0;i<perAufbau.length&&left>0;i++){
        var take=Math.min(perAufbau[i][1],left);
        out.push(perAufbau[i][0]+take);left-=take;
      }
    }else out.push(t);
  });
  return perSortTokens(out);
}
function perOrbitalHTML(e){
  var cap={s:1,p:3,d:5,f:7};
  var html='<div class="per-orb-wrap" aria-label="অরবিটাল বাক্স চিত্র">';
  perFullTokens(e[0]).forEach(function(t){
    var m=t.match(/^(\d)([spdf])(\d+)$/);if(!m)return;
    var boxes=cap[m[2]],count=+m[3],cells=[];
    for(var i=0;i<boxes;i++)cells.push('');
    for(var k=0;k<count;k++){ /* Hund: singly first, then pair */
      if(k<boxes)cells[k]='↑';else cells[k-boxes]+='↓';
    }
    html+='<span class="per-orb"><span class="per-orb-lab">'+m[1]+m[2]+'<sup>'+perBn(count)+'</sup></span><span class="per-orb-boxes">'+
      cells.map(function(c){return '<span class="per-orb-box">'+(c||'&nbsp;')+'</span>';}).join('')+'</span></span>';
  });
  return html+'</div><p class="per-note">হুন্ডের নিয়ম অনুযায়ী: আগে প্রতিটি বাক্সে একটি করে ↑, তারপর জোড়া ↓।</p>';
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
  var html='<div class="per-scroll-hint" aria-hidden="true">← পাশে টেনে পুরো সারণি দেখুন →</div>'+'<div class="per-scroll" tabindex="0" aria-label="পর্যায় সারণি — প্রয়োজনে পাশে স্ক্রল করুন"><div class="per-grid">';
  for(var g=1;g<=18;g++)html+='<div class="per-head">'+perBn(g)+'</div>';
  for(var p=1;p<=7;p++){
    for(var gg=1;gg<=18;gg++){
      if((p===6||p===7)&&gg===3){
        var lab=p===6?'57–71':'89–103';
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
function perListHTML(){
  var rows=perElements.filter(perMatches);
  if(!rows.length)return '<p class="per-note">কোনো মৌল মিলল না — খোঁজ বা ফিল্টার বদলে দেখুন।</p>';
  var html='<div class="per-list">';
  rows.forEach(function(e){
    html+='<button type="button" class="per-row'+(perState.sel===e[0]?' per-sel':'')+'" onclick="perSelect('+e[0]+')">'+
      '<span class="per-row-sym" style="background:'+perCats[e[7]].color+'">'+perEsc(e[1])+'</span>'+
      '<span class="per-row-name"><b>'+perEsc(e[3])+'</b> <span class="per-en">'+perEsc(e[2])+'</span></span>'+
      '<span class="per-row-meta">Z = '+perBn(e[0])+' · ভর '+perEsc(e[4])+' u</span>'+
      '<span class="per-row-meta">'+perCats[e[7]].bn+' · '+perStates[perStateOf(e)]+' · '+
        (e[5]>0?'গ্রুপ '+perBn(e[5]):'f-ব্লক')+' · পর্যায় '+perBn(e[6])+'</span></button>';
  });
  return html+'</div>';
}
function perControlsHTML(){
  var html='<div class="per-controls" role="group" aria-label="ভিউ ও অবস্থা ফিল্টার">'+
    '<button type="button" class="per-leg'+(perState.view==='table'?' per-leg-on':'')+'" onclick="perSetView(\'table\')">▦ সারণি ভিউ</button>'+
    '<button type="button" class="per-leg'+(perState.view==='list'?' per-leg-on':'')+'" onclick="perSetView(\'list\')">☰ তালিকা ভিউ</button>'+
    '<span class="per-ctl-sep"></span>'+
    '<button type="button" class="per-leg'+(!perState.st?' per-leg-on':'')+'" onclick="perFilterState(\'\')">সব অবস্থা</button>';
  ['solid','liquid','gas','unknown'].forEach(function(s){
    html+='<button type="button" class="per-leg'+(perState.st===s?' per-leg-on':'')+'" onclick="perFilterState(\''+s+'\')">'+perStates[s]+'</button>';
  });
  return html+'</div>';
}
function perShellSVG(e){
  var shells=perShells(e[0]),size=300,c=size/2,maxR=c-18;
  var step=shells.length>1?maxR/shells.length:maxR;
  var svg='<svg class="per-svg" viewBox="0 0 '+size+' '+size+'" role="img" aria-label="'+perEsc(e[3])+'-এর কক্ষপথ চিত্র">';
  shells.forEach(function(n,i){
    var r=step*(i+0.72);
    svg+='<circle cx="'+c+'" cy="'+c+'" r="'+r.toFixed(1)+'" fill="none" stroke="#8b5cf6" stroke-width="2"/>';
    for(var k=0;k<n;k++){
      var a=(2*Math.PI*k/n)-Math.PI/2+(i%2?0.18:0);
      svg+='<circle cx="'+(c+r*Math.cos(a)).toFixed(1)+'" cy="'+(c+r*Math.sin(a)).toFixed(1)+'" r="4.6" fill="#5b21b6" stroke="#fff" stroke-width="1"/>';
    }
  });
  svg+='<circle cx="'+c+'" cy="'+c+'" r="27" fill="#4c1d95" stroke="#c4b5fd" stroke-width="3"/><text x="'+c+'" y="'+(c+7)+'" text-anchor="middle" fill="#fff" font-size="19" font-weight="700">'+perEsc(e[1])+'</text></svg>';
  return svg;
}
/* ---- 3D-lite atom model on canvas: drag to rotate, pause/play, zoom ---- */
var per3d={rx:-0.45,ry:0.6,zoom:1,playing:true,t:0,raf:0,last:0,drag:null};
function per3dHTML(e){
  var n=perNeutrons(e);
  return '<div class="per-3d-wrap"><canvas id="per-3d" class="per-3d" width="340" height="340" '+
    'role="img" aria-label="'+perEsc(e[3])+'-এর ত্রিমাত্রিক পরমাণু মডেল — টেনে ঘোরানো যায়"></canvas>'+
    '<div class="per-3d-btns">'+
    '<button type="button" class="per-leg" onclick="per3dToggle(this)">'+(per3d.playing?'⏸ বিরতি':'▶ চালু করুন')+'</button>'+
    '<button type="button" class="per-leg" onclick="per3dZoom(1.2)" aria-label="বড় করুন">＋ জুম</button>'+
    '<button type="button" class="per-leg" onclick="per3dZoom(0.83)" aria-label="ছোট করুন">－ জুম</button>'+
    '<button type="button" class="per-leg" onclick="per3dReset()">↺ রিসেট</button></div>'+
    '<p class="per-note">আঙুল/মাউস টেনে ঘোরান। <span class="per-dot" style="background:#ef4444"></span>প্রোটন ('+perBn(e[0])+'টি) '+
    '<span class="per-dot" style="background:#94a3b8"></span>নিউট্রন (আনুমানিক '+perBn(n==null?'?':n)+'টি) '+
    '<span class="per-dot" style="background:#2563eb"></span>ইলেকট্রন ('+perBn(e[0])+'টি)</p></div>';
}
function perSeedRand(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function perRot(p,rx,ry){
  var cy=Math.cos(ry),sy=Math.sin(ry),cx=Math.cos(rx),sx=Math.sin(rx);
  var x=p[0]*cy+p[2]*sy, z=-p[0]*sy+p[2]*cy, y=p[1]*cx-z*sx;
  return [x,y,p[1]*sx+z*cx];
}
function perDraw3D(){
  var cv=document.getElementById('per-3d');if(!cv)return;
  var e=perByZ(perState.sel);if(!e)return;
  var cssW=cv.clientWidth||340, dpr=window.devicePixelRatio||1;
  if(cv.width!==Math.round(cssW*dpr)){cv.width=Math.round(cssW*dpr);cv.height=Math.round(cssW*dpr);}
  var ctx=cv.getContext('2d'),W=cv.width,H=cv.height,cx=W/2,cy=H/2;
  var P=window.canvasTheme?window.canvasTheme():{dark:false};
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle=P.dark?'#171038':'#f8fafc';ctx.fillRect(0,0,W,H);
  var grad=ctx.createRadialGradient(cx,cy,10,cx,cy,W/2);
  if(P.dark){grad.addColorStop(0,'#2b2060');grad.addColorStop(.65,'#1e1748');grad.addColorStop(1,'#171038');}
  else{grad.addColorStop(0,'#ede9fe');grad.addColorStop(.65,'#c7d2fe');grad.addColorStop(1,'#a5b4fc');}
  ctx.fillStyle=grad;ctx.beginPath();ctx.arc(cx,cy,W/2-2,0,7);ctx.fill();
  var shells=perShells(e[0]);
  var maxR=(W/2-16*dpr)*per3d.zoom;
  var radii=shells.map(function(_,i){
    return shells.length===1?maxR*0.82:maxR*(0.36+0.64*(i+1)/shells.length);
  });
  function proj(p){var q=perRot(p,per3d.rx,per3d.ry);return [cx+q[0],cy+q[1],q[2]];}
  /* orbit rings */
  radii.forEach(function(r,i){
    ctx.beginPath();
    for(var s=0;s<=72;s++){
      var a=s/72*2*Math.PI;
      var p=perRot([r*Math.cos(a),r*Math.sin(a),0],0.55+i*0.85,i*1.25);
      var q=proj(p);
      if(s===0)ctx.moveTo(q[0],q[1]);else ctx.lineTo(q[0],q[1]);
    }
    ctx.strokeStyle=P.dark?'rgba(196,181,253,.9)':'rgba(91,33,182,.65)';ctx.lineWidth=2*dpr;ctx.stroke();
  });
  var drawables=[];
  /* nucleus: actual proton/neutron counts as small spheres in a cluster */
  var nCount=perNeutrons(e)||0,total=e[0]+nCount;
  var rng=perSeedRand(e[0]*7919+13);
  var types=[];for(var i=0;i<e[0];i++)types.push(1);for(var j=0;j<nCount;j++)types.push(0);
  for(var k=types.length-1;k>0;k--){var m=Math.floor(rng()*(k+1)),tmp=types[k];types[k]=types[m];types[m]=tmp;}
  var Rn=Math.min(58,22+Math.cbrt(Math.max(total,1))*6.2)*dpr*per3d.zoom;
  var pr=Math.max(4.2*dpr,Rn/Math.max(1.5,Math.cbrt(Math.max(total,1))*0.82));
  types.forEach(function(isP){
    var u=rng()*2-1,th=rng()*2*Math.PI,rr=Rn*Math.cbrt(rng())*0.82;
    var s=Math.sqrt(1-u*u);
    var q=proj([rr*s*Math.cos(th),rr*s*Math.sin(th),rr*u]);
    drawables.push({z:q[2],x:q[0],y:q[1],r:pr,color:isP?'#ef4444':'#94a3b8'});
  });
  /* electrons on tilted shell planes */
  shells.forEach(function(count,i){
    var speed=1.7/Math.pow(i+1,0.65);
    for(var k2=0;k2<count;k2++){
      var a=per3d.t*speed+k2*2*Math.PI/count+i*0.7;
      var p=perRot([radii[i]*Math.cos(a),radii[i]*Math.sin(a),0],0.55+i*0.85,i*1.25);
      var q=proj(p);
      drawables.push({z:q[2],x:q[0],y:q[1],r:5.6*dpr,color:P.dark?'#60a5fa':'#1d4ed8',electron:true});
    }
  });
  drawables.sort(function(a,b){return a.z-b.z;});
  drawables.forEach(function(d){
    ctx.beginPath();ctx.arc(d.x,d.y,d.r,0,7);
    ctx.fillStyle=d.color;ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=1*dpr;ctx.stroke();
    if(d.electron){ctx.beginPath();ctx.arc(d.x,d.y,d.r*1.9,0,7);ctx.fillStyle='rgba(37,99,235,.20)';ctx.fill();ctx.beginPath();ctx.arc(d.x-d.r*0.3,d.y-d.r*0.3,d.r*0.34,0,7);ctx.fillStyle='#dbeafe';ctx.fill();}
  });
}
function perStart3D(){
  var cv=document.getElementById('per-3d');if(!cv)return;
  if(per3d.raf)cancelAnimationFrame(per3d.raf);
  per3d.last=0;
  cv.addEventListener('pointerdown',function(ev){per3d.drag={x:ev.clientX,y:ev.clientY};cv.setPointerCapture(ev.pointerId);});
  cv.addEventListener('pointermove',function(ev){
    if(!per3d.drag)return;
    per3d.ry+=(ev.clientX-per3d.drag.x)*0.012;
    per3d.rx=Math.max(-1.45,Math.min(1.45,per3d.rx+(ev.clientY-per3d.drag.y)*0.012));
    per3d.drag={x:ev.clientX,y:ev.clientY};
    if(!per3d.playing)perDraw3D();
  });
  function endDrag(){per3d.drag=null;}
  cv.addEventListener('pointerup',endDrag);cv.addEventListener('pointercancel',endDrag);
  cv.addEventListener('wheel',function(ev){ev.preventDefault();per3dZoom(ev.deltaY<0?1.1:0.9);},{passive:false});
  function frame(ts){
    if(!document.getElementById('per-3d')){per3d.raf=0;return;}
    var dt=per3d.last?Math.min(0.05,(ts-per3d.last)/1000):0;
    per3d.last=ts;
    if(per3d.playing){per3d.t+=dt;if(!per3d.drag)per3d.ry+=dt*0.22;}
    perDraw3D();
    per3d.raf=requestAnimationFrame(frame);
  }
  per3d.raf=requestAnimationFrame(frame);
}
function perDetailHTML(){
  var e=perByZ(perState.sel);if(!e)return '';
  var fact=perFacts[e[0]];
  var shells=perShells(e[0]);
  var phys=perPhys[e[0]]||['unknown',null,null];
  var neu=perNeutrons(e);
  var groupTxt=e[5]>0?('গ্রুপ '+perBn(e[5])):(e[7]==='lanthanide'?'f-ব্লক (ল্যান্থানাইড সারি)':'f-ব্লক (অ্যাক্টিনাইড সারি)');
  var predicted=e[0]>=104?' <span class="per-note">(ভারী মৌল — ধর্মসমূহ মূলত পূর্বানুমানভিত্তিক)</span>':'';
  var stateTxt=perStates[phys[0]]+(phys[0]==='unknown'?' (কক্ষ তাপমাত্রায়; কঠিন বলে ধারণা করা হয়)':' (কক্ষ তাপমাত্রায়, ~25 °C)');
  function temp(v){return v?perBn(v)+' °C':'নির্ভরযোগ্যভাবে জানা নেই';}
  var prev=e[0]>1?'<button type="button" class="per-leg" onclick="perSelect('+(e[0]-1)+')">← আগের মৌল</button>':'';
  var next=e[0]<118?'<button type="button" class="per-leg" onclick="perSelect('+(e[0]+1)+')">পরের মৌল →</button>':'';
  return '<div class="per-detail"><div class="per-detail-main">'+
    '<h3><span class="per-big" style="background:'+perCats[e[7]].color+'">'+perEsc(e[1])+'</span> '+
    perEsc(e[3])+' <span class="per-en">('+perEsc(e[2])+')</span></h3>'+
    '<table class="per-table">'+
    '<tr><th>পারমাণবিক সংখ্যা (Z)</th><td>'+perBn(e[0])+' ('+e[0]+')</td></tr>'+
    '<tr><th>পারমাণবিক ভর</th><td>'+perEsc(e[4])+' u</td></tr>'+
    '<tr><th>প্রোটন / ইলেকট্রন / নিউট্রন</th><td>'+perBn(e[0])+' / '+perBn(e[0])+' / আনুমানিক '+(neu==null?'?':perBn(neu))+
      ' <span class="per-note">(নিউট্রন সংখ্যা আইসোটোপভেদে বদলায়)</span></td></tr>'+
    '<tr><th>শ্রেণি</th><td>'+perCats[e[7]].bn+predicted+'</td></tr>'+
    '<tr><th>অবস্থান</th><td>'+groupTxt+' · পর্যায় '+perBn(e[6])+' · '+perBlock(e)+'-ব্লক</td></tr>'+
    '<tr><th>ভৌত অবস্থা</th><td>'+stateTxt+'</td></tr>'+
    '<tr><th>গলনাঙ্ক</th><td>'+temp(phys[1])+'</td></tr>'+
    '<tr><th>স্ফুটনাঙ্ক</th><td>'+temp(phys[2])+'</td></tr>'+
    '<tr><th>ইলেকট্রন বিন্যাস</th><td class="per-cfg">'+perSup(perConfig(e[0]))+'</td></tr>'+
    '<tr><th>পূর্ণ ইলেকট্রন বিন্যাস</th><td class="per-cfg">'+perSup(perFullTokens(e[0]).join(' '))+'</td></tr>'+
    '<tr><th>কক্ষ অনুযায়ী ইলেকট্রন</th><td>'+shells.map(perBn).join(', ')+' <span class="per-note">(K, L, M, N…)</span></td></tr>'+
    '<tr><th>সাধারণ জারণ অবস্থা</th><td>'+(fact?perEsc(fact[0]):'নির্ভরযোগ্য তথ্য এখানে দেওয়া নেই')+'</td></tr>'+
    (fact?'<tr><th>জানার মতো তথ্য</th><td>'+perFormula(perEsc(fact[1]))+'</td></tr>':'')+
    '</table>'+
    '<h4>অরবিটাল বাক্স চিত্র</h4>'+perOrbitalHTML(e)+
    '<div class="per-nav">'+prev+next+'</div>'+
    '</div><div class="per-detail-side">'+
    '<h4>ত্রিমাত্রিক পরমাণু মডেল</h4>'+per3dHTML(e)+
    '<h4>দ্বিমাত্রিক কক্ষপথ চিত্র</h4>'+perShellSVG(e)+
    '<p class="per-note">প্রতিটি বিন্দু একটি ইলেকট্রন (মোট '+perBn(e[0])+'টি); কক্ষ অনুযায়ী: '+shells.map(perBn).join(', ')+'</p>'+
    '</div></div>';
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
  var wasSearch=document.activeElement&&document.activeElement.id==='per-search';
  root.innerHTML=
    '<h2>পর্যায় সারণি</h2>'+
    '<p class="per-intro">118টি মৌলের সম্পূর্ণ সারণি। যেকোনো মৌলে চাপ দিলে বিস্তারিত তথ্য, ইলেকট্রন বিন্যাস, অরবিটাল বাক্স চিত্র ও ঘূর্ণনযোগ্য ত্রিমাত্রিক পরমাণু মডেল দেখা যাবে। '+
    'মোবাইলে সারণিটি পাশে টেনে (স্ক্রল করে) দেখুন, অথবা তালিকা ভিউ ব্যবহার করুন।</p>'+
    '<div class="per-tools"><input id="per-search" type="search" placeholder="খুঁজুন: নাম, প্রতীক বা পারমাণবিক সংখ্যা — যেমন Fe, লোহা, 26" value="'+perEsc(perState.q)+'" oninput="perSearch(this.value)">'+
    '<span class="per-count">'+perBn(count)+'টি মৌল দেখাচ্ছে</span></div>'+
    perControlsHTML()+perLegendHTML()+
    (perState.view==='list'?perListHTML():perGridHTML())+
    '<p class="per-note">ল্যান্থানাইড (57–71) ও অ্যাক্টিনাইড (89–103) সারি মূল সারণির নিচে আলাদা করে দেখানো হয়েছে। '+
    'বন্ধনীতে দেওয়া ভর [n] হলো সবচেয়ে স্থিতিশীল পরিচিত আইসোটোপের ভর সংখ্যা।</p>'+
    '<div id="per-detail">'+perDetailHTML()+'</div>';
  perStart3D();
  var inp=document.getElementById('per-search');
  if(inp&&wasSearch){inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);}
}
function perInjectCSS(){
  if(document.getElementById('per-css'))return;
  var st=document.createElement('style');st.id='per-css';
  st.textContent=
  '.per-intro{line-height:1.8}.per-tools{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:12px 0}'+
  '.per-tools input{flex:1;min-width:220px;padding:12px 16px;border:2px solid var(--border);border-radius:999px;font-size:1rem;background:var(--surface-solid);color:var(--text)}'+
  '.per-count{font-weight:700;color:var(--muted)}.per-legend{display:flex;gap:7px;flex-wrap:wrap;margin:10px 0 14px}'+
  '.per-leg{display:inline-flex;align-items:center;gap:6px;background:var(--surface);color:var(--heading);border:2px solid var(--border-soft);border-radius:999px;padding:6px 13px;font-size:.9rem;font-weight:700;cursor:pointer}'+
  '.per-leg-on{border-color:var(--muted);background:var(--chip-bg)}.per-swatch{width:14px;height:14px;border-radius:4px;border:1px solid rgba(0,0,0,.18);display:inline-block}'+
  /* Table fits the container at desktop/tablet widths (18 equal minmax(0,1fr) columns,
     no fixed min-width); only genuinely small screens scroll sideways. */
  '.per-scroll{overflow-x:auto;padding:2px 2px 10px;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:#8b5cf6 #ede9fe;border-radius:12px}'+
  '.per-scroll::-webkit-scrollbar{height:10px}.per-scroll::-webkit-scrollbar-thumb{background:#8b5cf6;border-radius:99px}.per-scroll::-webkit-scrollbar-track{background:var(--chip-bg);border-radius:99px}'+
  '.per-scroll-hint{display:none;text-align:center;font-weight:700;color:var(--muted);background:var(--chip-bg);border:1.5px dashed #8b5cf6;border-radius:999px;padding:5px 12px;margin:0 auto 8px;width:fit-content;font-size:.9rem}'+
  '.per-grid{display:grid;grid-template-columns:repeat(18,minmax(0,1fr));gap:clamp(2px,.35vw,4px);width:100%;box-sizing:border-box}'+
  '.per-head{text-align:center;font-weight:700;color:var(--muted);font-size:clamp(.68rem,1vw,.85rem);padding:2px 0}'+
  '.per-el{position:relative;border:1px solid rgba(76,29,149,.25);border-radius:8px;padding:16px 1px 5px;min-height:64px;color:#1e1b4b;cursor:pointer;font-family:inherit;text-align:center;line-height:1.15;min-width:0;box-sizing:border-box}'+
  '.per-el:hover{outline:2px solid #6d28d9}.per-sel{outline:3px solid #4c1d95;outline-offset:-1px}'+
  '.per-dim{opacity:.14}.per-z{position:absolute;top:2px;left:4px;font-size:clamp(.66rem,.95vw,.8rem);font-weight:800}'+
  '.per-sym{display:block;font-size:clamp(.88rem,1.7vw,1.18rem);font-weight:800}'+
  /* names wrap to a second line instead of truncating with an ellipsis */
  '.per-name{display:block;font-size:clamp(.54rem,.88vw,.7rem);line-height:1.25;overflow-wrap:break-word;hyphens:none}'+
  '.per-mass{display:block;font-size:clamp(.52rem,.8vw,.64rem);color:var(--muted);margin-top:1px}.per-place{cursor:default;display:flex;flex-direction:column;justify-content:center;padding-top:5px}'+
  '.per-empty{min-height:64px}.per-fgap{grid-column:1/-1;height:12px}'+
  '.per-note{color:var(--muted);font-size:.9rem;line-height:1.7}'+
  /* Detail: true side-by-side grid; stacks only when narrow. Nothing is absolutely
     positioned, so the rotate hint can never overlap the property table. */
  '.per-detail{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(300px,.85fr);gap:24px;align-items:start;background:var(--surface);border-radius:20px;padding:22px;margin:16px 0;box-shadow:0 10px 26px rgba(30,27,75,.1);box-sizing:border-box}'+
  '.per-detail-main{min-width:0}.per-detail-side{text-align:center;min-width:0}.per-svg{width:min(320px,100%);height:auto}'+
  '.per-big{display:inline-block;border-radius:12px;padding:6px 14px;border:1px solid rgba(76,29,149,.3)}'+
  '.per-en{color:var(--muted);font-size:1rem}.per-table{border-collapse:collapse;width:100%;line-height:1.7;table-layout:fixed}'+
  '.per-table th,.per-table td{border:1px solid var(--border-soft);padding:8px 10px;text-align:left;vertical-align:top;overflow-wrap:break-word}'+
  '.per-table th{background:var(--chip-bg);width:36%}.per-cfg{font-weight:700;letter-spacing:.02em}'+
  '.per-controls{display:flex;gap:7px;flex-wrap:wrap;align-items:center;margin:6px 0 2px}'+
  '.per-ctl-sep{width:10px}.per-list{display:flex;flex-direction:column;gap:7px;margin:8px 0}'+
  '.per-row{display:flex;gap:12px;flex-wrap:wrap;align-items:center;text-align:left;background:var(--surface);border:2px solid var(--border-soft);border-radius:14px;padding:9px 14px;cursor:pointer;font-family:inherit;color:var(--text);font-size:.95rem}'+
  '.per-row:hover{border-color:var(--muted)}.per-row-sym{font-weight:800;border-radius:9px;padding:7px 10px;min-width:44px;text-align:center;border:1px solid rgba(76,29,149,.25)}'+
  '.per-row-name{flex:1;min-width:150px}.per-row-meta{color:var(--muted);font-size:.88rem}'+
  '.per-detail h4{margin:16px 0 8px;color:var(--heading)}.per-nav{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}'+
  '.per-orb-wrap{display:flex;flex-wrap:wrap;gap:10px 14px;background:var(--surface-soft);border-radius:14px;padding:12px}'+
  '.per-orb{display:inline-flex;flex-direction:column;align-items:center;gap:3px}'+
  '.per-orb-lab{font-weight:700;font-size:.82rem;color:var(--heading)}.per-orb-boxes{display:inline-flex}'+
  '.per-orb-box{width:24px;height:26px;border:1.5px solid #7c3aed;background:var(--surface-solid);display:inline-flex;align-items:center;justify-content:center;font-size:.8rem;color:var(--accent-text);margin-left:-1.5px}'+
  '.per-3d-wrap{text-align:center}.per-3d{width:min(380px,100%);aspect-ratio:1;height:auto;border-radius:50%;touch-action:none;cursor:grab;background:#c7d2fe;display:block;margin:0 auto}'+
  '.per-3d:active{cursor:grabbing}.per-3d-btns{display:flex;gap:7px;flex-wrap:wrap;justify-content:center;margin:10px 0 4px}'+
  '.per-3d-wrap .per-note{max-width:380px;margin:6px auto 0}'+
  '.per-dot{display:inline-block;width:11px;height:11px;border-radius:50%;margin:0 4px 0 8px;vertical-align:-1px}'+
  '@media(max-width:980px){.per-detail{grid-template-columns:minmax(0,1fr)}}'+
  /* Small screens only: keep cells readable and scroll sideways, with a visible
     hint pill + right-edge fade so the affordance is obvious. */
  '@media(max-width:820px){.per-scroll-hint{display:block}'+
  '.per-scroll{box-shadow:inset -28px 0 24px -18px rgba(109,40,217,.55),inset 28px 0 24px -18px rgba(109,40,217,.35)}'+
  '.per-grid{min-width:780px}.per-name{font-size:.66rem}.per-z{font-size:.74rem}.per-sym{font-size:1.05rem}.per-mass{font-size:.6rem}}'+
  '@media(max-width:560px){.per-detail{padding:16px}.per-orb-box{width:21px;height:24px}.per-table th{width:42%}}';
  document.head.appendChild(st);
}
window.perSelect=function(z){perState.sel=z;perRender();
  var d=document.getElementById('per-detail');if(d)d.scrollIntoView({behavior:'smooth',block:'nearest'});};
window.perSearch=function(v){perState.q=v;perRender();};
window.perFilterCat=function(k){perState.cat=(perState.cat===k?'':k);perRender();};
window.perFilterState=function(s){perState.st=(perState.st===s?'':s);perRender();};
window.perSetView=function(v){perState.view=v;perRender();};
window.per3dToggle=function(btn){per3d.playing=!per3d.playing;if(btn)btn.textContent=per3d.playing?'⏸ বিরতি':'▶ চালু করুন';};
window.per3dZoom=function(f){per3d.zoom=Math.max(0.55,Math.min(1.9,per3d.zoom*f));if(!per3d.playing)perDraw3D();};
window.per3dReset=function(){per3d.rx=-0.45;per3d.ry=0.6;per3d.zoom=1;if(!per3d.playing)perDraw3D();};
window.showPeriodic=function(){
  if(typeof setTab==='function')setTab('periodic');
  perInjectCSS();
  app.innerHTML='<div id="per-root"></div>';
  perRender();window.scrollTo(0,0);
};
/* Exposed for verification / reuse. */
window.perElements=perElements;window.perConfig=perConfig;window.perShells=perShells;
window.perPhys=perPhys;window.perFullTokens=perFullTokens;window.perBlock=perBlock;
})();
