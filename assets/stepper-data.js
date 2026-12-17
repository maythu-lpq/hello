/**
 * stepper-data.js — scenes for the Reaction Stepper (pages/stepper.html).
 * R(chapter, id, name, reagents, tags, examTip, ...steps); F(title, text, atoms, bonds, arrows, caption, surface)
 *   atoms : "id x y label flags" joined by ";"  label "." = bare carbon, "<HO" = last element sits on the point
 *           flags: + - charge, : lone pair, * radical
 *   bonds : a-b single, a=b double, a#b triple, a^b wedge, a_b dash, a~b partial
 *   arrows: from>to/bend (">" two electrons, ")" one electron); "a.b" = middle of that bond; bend<0 curves the other way
 * Every reaction cites its wiki note in SRC. Own drawings and wording only (no textbook text).
 */
(function () {
// F(title, text, atoms, bonds, arrows, notes, surface)
const F=(t,d,a,b,w="",n="",s=0)=>({t,d,a,b,w,n,s}),RX=[];
const R=(ch,id,name,rgt,tags,tip,...steps)=>RX.push({ch,id,name,rgt,tags,tip,steps});
const ring=(n,cx,cy,r)=>Array.from({length:n},(_,i)=>{const a=(-90-180/n+360/n*i)*Math.PI/180;return `c${i} ${(cx+r*Math.cos(a)).toFixed(0)} ${(cy+r*Math.sin(a)).toFixed(0)}`}).join(";");
const rb=n=>Array.from({length:n-1},(_,i)=>`c${i+1}-c${(i+2)%n}`).join(";");
const r6=ring(6,150,160,50),b6=rb(6),r5=ring(5,150,160,44),b5=rb(5); // r6 c0 125,117 c1 175,117; r5 c0 124,124 c1 176,124
const iso="p 85 87;r 85 173;b 160 130",ib="a-p;a-r";

/* ---------------- Chapter 8 ---------------- */
R(8,"hx","HX addition","HCl, HBr or HI",["Markovnikov","Carbocation"],"H goes to the carbon that already has more H. X goes to the more substituted carbon, because the more stable carbocation forms there.",
F("The π bond grabs H⁺","Slow step. The C=C electrons attack H, and the H–Br electrons move onto Br. H adds to the CH₂ end.",`a 110 130;${iso};H 235 70 H;X 305 70 Br`,`${ib};a=b;H-X`,"a.b>H/-40;H.X>X/-30"),
F("Br⁻ attacks the carbocation","The positive charge sits on the 3° carbon, the most stable place. Br⁻ gives it a lone pair. This step is fast.",`a 110 130 . +;${iso};H 190 178 H;X 190 48 Br -:`,`${ib};a-b;b-H`,"X>a/25"),
F("Product: 2-bromo-2-methylpropane","Br is on the more substituted carbon: the Markovnikov product.",`a 110 130;${iso};H 190 178 H;X 135 72 Br`,`${ib};a-b;b-H;a-X`,"","330 125 2-bromo-2-methylpropane"));

const sh="c1 80 105;c2 130 135;c4 230 135;m 205 65";
R(8,"shift","Carbocation rearrangement","HBr + 3-methyl-1-butene",["Carbocation","Rearranges"],"Every time you draw a carbocation, look at the carbon next door. If an H or CH₃ can move and turn 2° into 3°, it will.",
F("Protonation","H⁺ adds to the end carbon, so the charge forms on C2.",`${sh};c3 180 105;Hs 155 60 H;H 60 45 H;X 125 30 Br`,"c1=c2;c2-c3;c3-c4;c3-m;c3-Hs;H-X","c1.c2>H/45;H.X>X/-28"),
F("The hydride shifts","C2 is only a 2° carbocation. The H on C3 moves over and takes both bonding electrons with it.",`c1 80 105;c2 130 135 . +;c4 230 135;m 205 65;c3 180 105;Hs 155 60 H;H 50 75 H;X 330 60 Br -`,"c1-c2;c2-c3;c3-c4;c3-m;c3-Hs;c1-H","c3.Hs>c2/30","340 135 2° carbocation"),
F("Br⁻ attacks the 3° carbocation","The charge is now on C3, which holds three carbons. This is more stable, so the shift goes forward.",`c1 80 105;c2 130 135;c4 230 135;m 205 65;c3 180 105 . +;Hs 130 180 H;H 50 75 H;X 280 45 Br -:`,"c1-c2;c2-c3;c3-c4;c3-m;c2-Hs;c1-H","X>c3/-35","345 135 3° carbocation"),
F("Major product: 2-bromo-2-methylbutane","Br is on a carbon you did not expect. That is the sign of a rearrangement. The minor product is 2-bromo-3-methylbutane.",`c1 80 105;c2 130 135;c4 230 135;m 205 65;c3 180 105;X 155 55 Br`,"c1-c2;c2-c3;c3-c4;c3-m;c3-X","","330 170 2-bromo-2-methylbutane"));

R(8,"radical","HBr with peroxides","HBr, ROOR, heat or light",["Anti-Markovnikov","Radical"],"Only HBr does this, not HCl or HI. Br adds first, to the CH₂ end, because that leaves the more stable radical.",
F("Initiation: make Br•","Heat splits ROOR into two RO•. Each RO• takes H from HBr. The half-headed arrows move one electron each.","O 90 120 <RO *;H 190 120 H;X 260 120 Br","H-X","O)O.H/-35;H.X)O.H/35;H.X)X/-30","300 185 gives ROH + Br•"),
F("Propagation 1: Br• adds","Br• bonds to the CH₂ end. One π electron makes the C–Br bond and the other stays on the 3° carbon.",`a 110 130;${iso};X 260 80 Br *`,`${ib};a=b`,"X)b.X/30;a.b)b.X/-25;a.b)a/35"),
F("Propagation 2: take H from HBr","The carbon radical pulls H off a new HBr. Br• comes out again and repeats the cycle.",`a 110 130 . *;${iso};X 190 178 Br;H 185 55 H;Y 255 55 Br`,`${ib};a-b;b-X;H-Y`,"a)a.H/-25;H.Y)a.H/-25;H.Y)Y/-28"),
F("Product: 1-bromo-2-methylpropane","Br is on the less substituted carbon: anti-Markovnikov. No carbocation forms, so nothing rearranges.",`a 110 130;${iso};X 190 178 Br;H 135 85 H`,`${ib};a-b;b-X;a-H`,"","330 125 1-bromo-2-methylpropane"));

R(8,"hydration","Acid-catalysed hydration","H₂O, dilute H₂SO₄",["Markovnikov","Carbocation","Rearranges"],"Same start as HX, then water is the nucleophile. Dilute acid makes the alcohol. Hot concentrated acid goes back to the alkene.",
F("Protonation","The π bond takes H⁺ from H₃O⁺.",`a 110 130;${iso};H 235 70 H;W 300 70 OH2 +`,`${ib};a=b;H-W`,"a.b>H/-40;H.W>W/-30"),
F("Water attacks C⁺","The lone pair on water makes the new C–O bond.",`a 110 130 . +;${iso};H 190 178 H;W 190 48 OH2 :`,`${ib};a-b;b-H`,"W>a/25"),
F("Lose H⁺","A second water removes the extra H. H₃O⁺ comes back, so the acid is a catalyst.",`a 110 130;${iso};H 190 178 H;W 140 75 OH +;Hw 130 30 H;V 235 30 OH2 :`,`${ib};a-b;b-H;a-W;W-Hw`,"V>Hw/30;Hw.W>W/28"),
F("Product: 2-methyl-2-propanol","OH is on the more substituted carbon.",`a 110 130;${iso};H 190 178 H;W 140 75 OH`,`${ib};a-b;b-H;a-W`,"","320 125 2-methyl-2-propanol"));

const tb="q 110 110;t1 110 60;t2 62 90;t3 70 145;c1 155 140";
const tbb="q-t1;q-t2;q-t3;q-c1";
R(8,"oxymerc","Oxymercuration–demercuration","1) Hg(OAc)₂, H₂O  2) NaBH₄",["Markovnikov","No rearrangement"],"A Markovnikov alcohol with no rearrangement. Use ROH in place of water and you get an ether.",
F("Alkene attacks Hg","⁺HgOAc is the electrophile. The example is 3,3-dimethyl-1-butene, which would rearrange in acid.",`${tb};c2 205 110;M 270 55 HgOAc +`,`${tbb};c1=c2`,"c1.c2>M/-35"),
F("Water opens the mercurinium ion","Hg bridges both carbons, so there is no free carbocation and no methyl shift. Water attacks the more substituted carbon from the side opposite Hg.",`${tb};c2 205 110;M 200 55 HgOAc +;W 175 200 OH2 :`,`${tbb};c1-c2;c1-M;c2-M`,"W>c1/25;c1.M>M/-25"),
F("Lose H⁺, then NaBH₄","Water loses H⁺ to give OH. Then NaBH₄ replaces the Hg group with H.",`${tb};c2 205 110;M 250 140 HgOAc;W 155 190 OH`,`${tbb};c1-c2;c2-M;c1-W`,"","330 185 NaBH₄: C–Hg → C–H"),
F("Product: 3,3-dimethyl-2-butanol","The carbon skeleton has not changed. With H₃O⁺ you would get 2,3-dimethyl-2-butanol.",`${tb};c2 205 110;H 250 140 H;W 155 190 OH`,`${tbb};c1-c2;c2-H;c1-W`,"","325 75 3,3-dimethyl-2-butanol"));

R(8,"hydroboration","Hydroboration–oxidation","1) BH₃·THF  2) H₂O₂, NaOH",["Anti-Markovnikov","Syn","No rearrangement"],"OH goes to the less substituted carbon, on the same face as the new H. OH sits exactly where B was.",
F("B and H add together","One step. The π bond attacks B at the less crowded carbon while H moves to the other carbon, on the same face.",`${r5};m 88 100;H 130 55 H;B 195 55 BH2`,`${b5};c0=c1;c0-m;H-B`,"c0.c1>B/30;H.B>c0/35"),
F("Syn product","H and B are both on wedges: the same face. CH₃ is pushed to the other face.",`${r5};m 82 108;H 112 76 H;B 206 80 BH2`,`${b5};c0-c1;c0_m;c0^H;c1^B`,"","330 130 repeats to give R₃B"),
F("HOO⁻ attacks boron","Boron has an empty orbital, so it accepts the lone pair. (BR₂ stands for B with its other two groups.)",`${r5};m 82 108;H 112 76 H;B 206 95 BR2;O 285 40 OOH -:l`,`${b5};c0-c1;c0_m;c0^H;c1^B`,"O>B/25"),
F("Carbon migrates from B to O","The C–B bond moves to the next O, and OH⁻ leaves. The carbon keeps its stereochemistry.",`${r5};m 82 108;H 112 76 H;B 206 95 BR2 -;O 220 40 O;P 285 40 OH`,`${b5};c0-c1;c0_m;c0^H;c1^B;B-O;O-P`,"c1.B>O/-30;O.P>P/-28"),
F("Product: trans-2-methylcyclopentanol","NaOH and water cut the O–B bond. CH₃ and OH are trans because H and OH are syn. The product is racemic.",`${r5};m 82 108;H 112 76 H;O 206 80 OH`,`${b5};c0-c1;c0_m;c0^H;c1^O`,"","325 170 trans-2-methylcyclopentanol"));

R(8,"halogenation","Halogen addition","Br₂ or Cl₂ in CH₂Cl₂",["Anti","No rearrangement"],"The bridge blocks one face, so the second halogen must come from the other face. Rings always give trans.",
F("The π bond attacks Br₂","One Br is picked up and the other leaves as Br⁻.",`${r6};X 150 50 Br;Y 220 50 Br`,`${b6};c0=c1;X-Y`,"c0.c1>X/25;X.Y>Y/-30"),
F("Br⁻ opens the bromonium ion","Br bridges both carbons and covers the top face. Br⁻ attacks one carbon from the back.",`${r6};X 150 70 Br +;Y 265 120 Br -:`,`${b6};c0-c1;c0-X;c1-X`,"Y>c1/30;c1.X>X/28"),
F("Product: trans-1,2-dibromocyclohexane","One Br is on a wedge and one on a dash: anti addition. You get a racemic mixture.",`${r6};X 95 80 Br;Y 205 80 Br`,`${b6};c0-c1;c0^X;c1_Y`,"","325 170 trans, racemic"));

R(8,"halohydrin","Halohydrin formation","Br₂ or Cl₂ in H₂O",["Markovnikov","Anti","No rearrangement"],"Water is the solvent, so it beats Br⁻ to the bromonium ion. OH goes to the more substituted carbon, anti to Br.",
F("Water opens the bromonium ion","The bromonium ion forms as with Br₂ alone. Water attacks the more substituted carbon because it carries more positive charge.",`${r5};m 80 140;X 150 75 Br +;W 70 70 <H2O :`,`${b5};c0-c1;c0-m;c0-X;c1-X`,"W>c0/25;c0.X>X/-28"),
F("Lose H⁺","Another water takes the extra H.",`${r5};m 80 140;X 206 85 Br;W 100 80 <HO +;Hw 135 45 H;V 225 35 OH2 :`,`${b5};c0-c1;c0_m;c0^W;c1_X;W-Hw`,"V>Hw/25;Hw.W>W/-25"),
F("Product: trans-2-bromo-1-methylcyclopentanol","OH and Br are on opposite faces. Racemic.",`${r5};m 80 140;X 206 85 Br;W 100 80 <HO`,`${b5};c0-c1;c0_m;c0^W;c1_X`,"","330 150 OH and Br: anti"));

const su="a 150 120;b 210 120;r1 115 85 <H3C;r2 245 85 CH3";
R(8,"hydrogenation","Catalytic hydrogenation","H₂ with Pt, Pd or Ni",["Syn","No rearrangement"],"Both H atoms come from the metal surface, so they add to the same face.",
F("Both reagents sit on the metal","H₂ splits into H atoms on the surface. The alkene lies down on the same surface.",`${su};H 150 172 H;G 210 172 H`,"a=b;a-r1;b-r2","","340 60 other groups not shown",1),
F("First H transfers","One C–H bond forms. This step can go backwards.",`${su};H 150 160 H;G 230 172 H`,"a-b;a-r1;b-r2;a-H","","",1),
F("Second H transfers","The second H joins from the same side, and the alkane leaves the metal. A 1,2-dimethylcycloalkene gives the cis product.","a 150 105;b 210 105;r1 115 70 <H3C;r2 245 70 CH3;H 150 145 H;G 210 145 H","a-b;a-r1;b-r2;a-H;b-G","","340 150 both H on one face",1));

R(8,"simmons","Simmons–Smith reaction","CH₂I₂, Zn(Cu)",["Syn","Stereospecific"],"It adds CH₂ in one step. A cis alkene gives a cis cyclopropane and a trans alkene gives a trans one.",
F("The carbenoid meets the alkene","Zn inserts into a C–I bond to make ICH₂ZnI. Its carbon behaves like a carbene.","a 120 170;b 190 170;p 92 200;r 218 200;C 155 90 CH2;I 100 60 I;Z 215 60 ZnI","a=b;a-p;b-r;C-I;C-Z","a.b>C/-25;C.Z>b/-35;C.I>I/25"),
F("Both C–C bonds form at once","There is no intermediate, so the groups cannot rotate.","a 120 170;b 190 170;p 92 200;r 218 200;C 155 105 CH2;I 85 55 I;Z 235 55 ZnI","a=b;a-p;b-r;a~C;b~C;C~I;C~Z","","340 120 transition state"),
F("Product: cis-1,2-dimethylcyclopropane","Both CH₃ groups stay on the same side. ZnI₂ is the by-product.","a 120 160;b 190 160;p 88 190 <H3C;r 222 190 CH3;C 155 102","a-b;a^p;b^r;a-C;b-C","","340 110 cis → cis"));

R(8,"carbene","Dihalocarbene addition","CHBr₃ or CHCl₃, KOH",["Syn","Stereospecific"],"Alpha elimination: H and Br leave the same carbon. The carbene :CBr₂ then adds to the alkene in one step.",
F("Base removes H","Three Br atoms make this H acidic.","O 70 110 <HO -:;H 145 110 H;C 205 110 C;x 205 55 Br;y 260 110 Br;z 205 165 Br","H-C;C-x;C-y;C-z","O>H/-35;H.C>C/35"),
F("Br⁻ leaves","The carbanion pushes out Br⁻ and becomes dibromocarbene.","C 205 110 C -:;x 205 55 Br;y 265 110 Br;z 205 165 Br","C-x;C-y;C-z","C.y>y/-30"),
F(":CBr₂ adds to the alkene","The carbene has only six electrons. It takes the π pair and gives its own lone pair back to the other carbon.","a 120 175;b 180 175;p 92 205;r 208 205;C 150 85 C :;x 110 50 Br;z 190 50 Br","a=b;a-p;b-r;C-x;C-z","a.b>C/45;C>a/45"),
F("Product: a 1,1-dibromocyclopropane","cis and trans relationships are kept.","a 120 165;b 180 165;p 92 195;r 208 195;C 150 112;x 120 72 Br;z 180 72 Br","a-b;a-p;b-r;a-C;b-C;C-x;C-z","","325 120 both Br on one carbon"));

R(8,"epoxidation","Epoxidation","mCPBA or RCO₃H",["Syn","Stereospecific"],"One step delivers O. cis alkene gives cis epoxide. Add H₃O⁺ afterwards to get a trans (anti) diol.",
F("One concerted step","The π bond attacks the end O of the peroxyacid. The O–O bond breaks and H moves to the C=O oxygen, all together.","a 100 175;b 165 175;p 72 205;r 193 205;O 132 110 O;P 200 125 O;C 250 85 C;Q 205 40 O;H 145 60 H;Z 305 85 R","a=b;a-p;b-r;O-P;P-C;C=Q;O-H;C-Z;H~Q","a.b>O/25;O.P>P.C/45;C.Q>H/-25;H.O>a/35"),
F("Products: epoxide + carboxylic acid","The two CH₃ groups are still cis.","a 100 170;b 165 170;p 68 200 <H3C;r 197 200 CH3;O 132 118 O;P 275 140 O;C 290 85 C;Q 250 45 O;H 215 70 H;Z 345 85 R","a-b;a^p;b^r;a-O;b-O;P=C;C-Q;Q-H;C-Z",""));

R(8,"opening","Epoxide opening in acid","H₃O⁺",["Anti","Diol"],"Epoxidation, then acid, gives anti (trans) diols. OsO₄ gives syn (cis) diols.",
F("Protonate the oxygen","This makes O a good leaving group.",`${r6};O 150 72 O :;H 235 45 H;W 300 45 OH2 +`,`${b6};c0-c1;c0-O;c1-O;H-W`,"O>H/-30;H.W>W/-28"),
F("Water attacks from the back","Water comes from the side opposite O and the C–O bond breaks.",`${r6};O 150 72 O +;H 175 35 H;W 265 125 OH2 :`,`${b6};c0-c1;c0-O;c1-O;O-H`,"W>c1/30;c1.O>O/28"),
F("Lose H⁺","Water removes the last extra H.",`${r6};O 95 82 <HO;W 205 82 OH +;Hw 205 35 H;V 300 40 OH2 :`,`${b6};c0-c1;c0^O;c1_W;W-Hw`,"V>Hw/25;Hw.W>W/-28"),
F("Product: trans-1,2-cyclohexanediol","One wedge and one dash. Racemic.",`${r6};O 95 82 <HO;W 205 82 OH`,`${b6};c0-c1;c0^O;c1_W`,"","325 165 trans diol"));

R(8,"syndiol","Syn dihydroxylation","OsO₄, H₂O₂; or cold dilute KMnO₄, OH⁻",["Syn","Diol"],"Cold KMnO₄ stops at the cis diol. Hot KMnO₄ cuts the molecule in two.",
F("Two O atoms add together","Both oxygens of OsO₄ reach the same face at the same time.",`${r6};o1 125 78 O;o2 175 78 O;M 150 42 Os;o3 108 18 O;o4 192 18 O`,`${b6};c0=c1;o1=M;o2=M;M=o3;M=o4`,"c0.c1>o1/-22;o1.M>M/-22;o2.M>c1/-45"),
F("Cyclic osmate ester","The ring locks both oxygens on one face.",`${r6};o1 125 78 O;o2 175 78 O;M 150 42 Os;o3 108 18 O;o4 192 18 O`,`${b6};c0-c1;o1-M;o2-M;M=o3;M=o4;c0-o1;c1-o2`,"","330 110 cyclic osmate ester"),
F("Product: cis-1,2-cyclohexanediol","H₂O₂ cuts the Os–O bonds. Both OH groups are on wedges.",`${r6};o1 95 82 <HO;o2 205 82 OH`,`${b6};c0-c1;c0^o1;c1^o2`,"","325 165 cis diol"));

R(8,"ozonolysis","Ozonolysis","1) O₃, −78 °C  2) (CH₃)₂S",["Cleavage"],"Cut the C=C and put =O on each side. (CH₃)₂S keeps aldehydes as aldehydes.",
F("Ozone adds across C=C","Three pairs of electrons move in a ring. The example is 2-methyl-2-butene.","a 110 170;b 175 170;p 70 180;p2 90 208;r 205 200;O1 105 105 O -:;O2 142 72 O +;O3 182 105 O","a=b;a-p;a-p2;b-r;O1-O2;O2=O3","O1>a/25;a.b>O3/25;O2.O3>O2/-28"),
F("The molozonide falls apart","It has weak O–O bonds. The C–C bond and one O–O bond break.","a 110 160;b 175 160;p 70 170;p2 90 200;r 205 190;O1 100 105 O;O2 142 75 O;O3 185 105 O :","a-b;a-p;a-p2;b-r;O1-O2;O2-O3;a-O1;b-O3","a.b>a.O1/25;O1.O2>O2/-25;O3>b.O3/-25"),
F("The pieces rejoin","A ketone and a carbonyl oxide turn around and combine again.","a 100 115;b 215 115;p 62 95;p2 70 150;r 255 95;O1 140 75 O;O2 135 175 O -:;O3 190 165 O +","a-p;a-p2;b-r;a=O1;b=O3;O3-O2","O2>a/20;a.O1>b/30;b.O3>O3/-28"),
F("Ozonide","(CH₃)₂S now takes one oxygen away and becomes DMSO.","a 115 115;b 195 115;p 75 95;p2 85 145;r 235 95;O1 155 75 O;O2 130 170 O;O3 180 170 O","a-p;a-p2;b-r;a-O1;b-O1;a-O2;O2-O3;b-O3","","335 130 ozonide"),
F("Products: acetone + acetaldehyde","With H₂O₂ instead of (CH₃)₂S, the aldehyde becomes a carboxylic acid.","a 100 125;p 72 170;p2 72 80;O1 155 125 O;b 280 125;r 252 170;Hb 252 82 H;O2 335 125 O","a-p;a-p2;b-r;a=O1;b=O2;b-Hb","","115 210 acetone|295 210 acetaldehyde"));

R(8,"cleavage","Cleavage with hot KMnO₄","KMnO₄, heat; then H₃O⁺",["Cleavage"],"=CR₂ gives a ketone, =CHR gives RCOOH, and =CH₂ gives CO₂. No aldehyde survives.",
F("First, a diol forms","The reaction starts like cold KMnO₄.","a 130 130;b 190 130;p 102 90;p2 102 170;r 218 170;Hb 218 90 H","a=b;a-p;a-p2;b-r;b-Hb","","335 130 start: the alkene"),
F("Heat breaks the C–C bond","The diol is oxidised further.","a 130 130;b 190 130;p 92 115;p2 102 170;r 228 145;Hb 218 180 H;O1 130 75 OH;O2 190 75 OH","a-b;a-p;a-p2;b-r;b-Hb;a-O1;b-O2","","335 130 diol"),
F("Products: ketone + carboxylic acid","The aldehyde forms first, but hot KMnO₄ oxidises it to the acid.","a 100 125;p 72 170;p2 72 80;O1 155 125 O;b 280 125;r 252 170;O3 252 78 <HO;O2 335 125 O","a-p;a-p2;b-r;a=O1;b=O2;b-O3","","115 210 ketone|295 210 carboxylic acid"));

R(8,"cationic","Cationic polymerisation","BF₃, trace H₂O",["Polymer","Carbocation"],"Works for monomers that make stable cations, such as isobutylene.",
F("Initiation","H⁺ adds to the monomer, just like the first step of HX addition.",`a 110 130;${iso};H 250 75 H +`,`${ib};a=b`,"a.b>H/-35"),
F("Propagation","The next monomer attacks the cation. A new C–C bond and a new 3° cation form. This repeats many times.","a 120 130 . +;p 95 87;r 95 173;b 65 130 <H3C;a2 300 130;p3 325 87;r3 325 173;b2 245 130","a-p;a-r;a-b;a2-p3;a2-r3;a2=b2","a2.b2>a/40"),
F("The chain grows","The charge is always at the end. The chain stops when the end loses H⁺ and forms a C=C.","a 150 130;p 135 80;r 135 180;b 85 130 <H3C;a2 255 130 . +;p3 280 87;r3 280 173;b2 205 130","a-p;a-r;a-b;a-b2;b2-a2;a2-p3;a2-r3","","375 130 next monomer"));

R(8,"radpoly","Radical polymerisation","ROOR, heat",["Polymer","Radical"],"Makes polystyrene, PVC and polyethylene. The radical stays next to the group Z.",
F("Initiation","RO• adds to the CH₂ end of the monomer. Z is H, Cl or phenyl.","O 80 100 <RO *;b 170 140;a 220 110;Z 270 140 Z","a=b;a-Z","O)b.O/-25;a.b)b.O/30;a.b)a/-30"),
F("Propagation","The carbon radical adds to the next monomer in the same way.","O 70 110 <RO;b 110 135;a 155 110 . *;Z 155 60 Z;b2 240 135;a2 290 110;Z2 290 60 Z","O-b;b-a;a-Z;a2=b2;a2-Z2","a)a.b2/35;a2.b2)a.b2/-30;a2.b2)a2/35"),
F("Termination","Two growing radicals meet and bond. They are rare, so chains get long first.","q 70 130 <~H2C;a 120 130 . *;Z 120 80 Z;a2 250 130 . *;Z2 250 80 Z;q2 300 130 CH2~","q-a;a-Z;a2-Z2;a2-q2","a)a.a2/35;a2)a.a2/-35"));

R(8,"anionic","Anionic polymerisation","BuLi",["Polymer"],"The monomer needs an electron-withdrawing group, such as CN, to hold the negative charge.",
F("Initiation","Bu⁻ attacks the CH₂ end. The charge moves next to CN.","B 70 100 Bu -:;b 165 140;a 215 110;Z 265 140 CN","a=b;a-Z","B>b/-30;a.b>a/-32"),
F("Propagation","The carbanion attacks the next monomer.","B 60 110 Bu;b 110 135;a 155 110 . -:;Z 155 60 CN;b2 240 135;a2 290 110;Z2 290 60 CN","B-b;b-a;a-Z;a2=b2;a2-Z2","a>b2/35;a2.b2>a2/35"),
F("A living chain","Nothing stops the chain until you add water or acid.","B 50 110 Bu;b 95 135;a 140 110;Z 140 60 CN;b2 185 135;a2 230 110 . -:;Z2 230 60 CN","B-b;b-a;a-Z;a-b2;b2-a2;a2-Z2","","330 160 + more monomer"));

R(8,"metathesis","Olefin metathesis","Grubbs (Ru) or Schrock (Mo)",["Cleavage"],"Two alkenes swap partners. Ethylene gas escapes, which pulls the reaction forward.",
F("Metal carbene meets alkene","M=C and C=C line up side by side.","M 130 70 M;c 130 160 <RHC;a 220 70 CHR';b 220 160 CH2","M=c;a=b","a.b>a.M/-30;M.c>c.b/-30"),
F("Four-membered ring","The [2+2] addition gives a metallacyclobutane. It can open the other way.","M 130 70 M;a 220 70 CHR';c 130 160 <RHC;b 220 160 CH2","M-c;a-b;M-a;c-b","M.c>c.b/-20;a.b>M.a/-20"),
F("New alkene + new carbene","The new metal carbene goes on to the next alkene. The metal is a catalyst.","M 130 70 M;a 220 70 CHR';c 130 160 <RHC;b 220 160 CH2","M=a;c=b","","340 70 back to the cycle|340 160 new alkene"));

/* ---------------- Chapter 9 ---------------- */
const yn="R 60 130 R;a 115 130;b 180 130",yb="R-a;a#b";
R(9,"acetylide","Making an acetylide ion","NaNH₂",["C–C bond"],"Terminal alkyne pKa is about 25. NH₃ is about 36, so NaNH₂ works. NaOH does not, because water is 15.7.",
F("NH₂⁻ takes the end H","Only a terminal alkyne has this acidic H. The electrons stay in an sp orbital, close to the nucleus.",`${yn};H 230 130 H;N 305 80 NH2 -:`,`${yb};b-H`,"N>H/30;H.b>b/30"),
F("Product: acetylide ion","It is a strong base and a strong nucleophile. Use it to build C–C bonds.",`${yn} . -:;H 290 130 H;N 330 130 NH2`,`${yb};H-N`,"","310 185 pKa: 25 vs 36"));

R(9,"alkylation","Alkylation of acetylides","R–C≡C⁻ + primary R′–X",["C–C bond"],"SN2, so use only methyl or 1° halides. With 2° or 3° halides you get E2 instead.",
F("SN2 attack","The carbon lone pair attacks from the back as Br⁻ leaves.","R 40 130 R;a 85 130;b 145 130 . -:;c 250 130 CH2;m 250 180 CH3;X 320 130 Br","R-a;a#b;c-X;c-m","b>c/-35;c.X>X/-32"),
F("Product: an internal alkyne","The carbon chain is longer.","R 40 130 R;a 85 130;b 145 130;c 200 130 CH2;m 200 180 CH3;X 330 80 Br -","R-a;a#b;b-c;c-m",""));

R(9,"acetcarbonyl","Acetylide + carbonyl","1) R–C≡C⁻  2) H₃O⁺",["C–C bond","Alcohol"],"HCHO gives a 1° alcohol, an aldehyde gives 2°, and a ketone gives 3°. Acid goes in as a separate second step.",
F("Attack on C=O","The acetylide attacks the carbonyl carbon. The π electrons go up to O.","R 40 130 R;a 85 130;b 145 130 . -:;c 250 130;O 250 72 O;p 290 155;r 225 175","R-a;a#b;c=O;c-p;c-r","b>c/-30;c.O>O/30"),
F("Protonate the alkoxide","Now add H₃O⁺.","R 40 130 R;a 85 130;b 145 130;c 200 130;O 200 75 O -:;p 235 165;r 180 178;H 270 45 H;W 330 45 OH2 +","R-a;a#b;b-c;c-O;c-p;c-r;H-W","O>H/-28;H.W>W/-28"),
F("Product: a propargylic alcohol","Acetone gave a 3° alcohol.","R 40 130 R;a 85 130;b 145 130;c 200 130;O 200 75 OH;p 235 165;r 180 178","R-a;a#b;b-c;c-O;c-p;c-r","","330 130 3° alcohol"));

R(9,"dehydrohalogenation","Double dehydrohalogenation","NaNH₂ (excess), then H₂O",["Elimination"],"A dihalide loses HX twice. A terminal alkyne needs 3 equivalents of NaNH₂, because the third one removes the end H.",
F("First E2","The base takes H, C=C forms and Br⁻ leaves, all in one step.","R 70 130 R;a 125 130;b 190 130;Q 245 130 R';H 125 80 H;X 190 185 Br;Y 125 185 Br;N 60 45 <H2N -:","R-a;a-b;b-Q;a-H;b-X;a-Y","N>H/-22;a.H>a.b/-22;b.X>X/-28","350 60 other H not shown"),
F("Second E2","The vinyl bromide is harder to eliminate, so the base must be very strong.","R 85 90 R;a 125 130;b 190 130;Q 235 165 R';G 225 75 H;Y 85 180 Br;N 310 55 NH2 -:","R-a;a=b;b-Q;b-G;a-Y","N>G/25;b.G>a.b/22;a.Y>Y/25"),
F("Product: an alkyne","For a terminal alkyne, finish with water to put the H back.","R 70 130 R;a 125 130;b 190 130;Q 245 130 R'","R-a;a#b;b-Q","","335 180 2 HBr lost"));

const ys="a 150 120;b 210 120";
R(9,"lindlar","Hydrogenation and Lindlar","H₂ + Pt; or H₂ + Lindlar catalyst",["Syn","Reduction"],"Lindlar gives the cis alkene. Na/NH₃ gives trans. Plain Pt goes all the way to the alkane.",
F("The alkyne sits on the metal","Lindlar's catalyst is Pd that has been partly poisoned, so it reacts with alkynes only.",`${ys};R 95 120 R;Q 265 120 R';H 150 172 H;G 210 172 H`,"R-a;a#b;b-Q","","",1),
F("Two H add from one side","H and H join on the same face, which pushes both R groups to the other side.","a 150 110;b 210 110;R 115 75 <R;Q 245 75 R';H 125 150 H;G 235 150 H","R-a;a=b;b-Q;a-H;b-G","","345 120 cis alkene",1));

R(9,"dissolving","Sodium in liquid ammonia","Na, NH₃(l)",["Anti","Reduction"],"Electron, proton, electron, proton. The vinyl anion prefers trans, so you get the trans alkene.",
F("Na gives one electron","The alkyne becomes a radical anion.","N 60 60 Na *;R 80 130 R;a 135 130;b 200 130;Q 255 130 R'","R-a;a#b;b-Q","N)a/-25"),
F("Take H⁺ from NH₃","The carbanion end is a strong base.","a 130 125 . *;b 195 125 . -:;R 98 165 R;Q 230 85 R';H 290 165 H;N 350 165 NH2","R-a;a=b;b-Q;H-N","b>H/35;H.N>N/-30"),
F("Na gives a second electron","The vinyl radical becomes a vinyl anion. The R groups are far apart: trans.","M 60 60 Na *;a 130 125 . *;b 195 125;R 98 165 R;Q 230 85 R';H 230 165 H","R-a;a=b;b-Q;b-H","M)a/-25"),
F("Take H⁺ again","A second NH₃ gives the last H.","a 130 125 . -:;b 195 125;R 98 165 R;Q 230 85 R';H 230 165 H;G 100 60 H;N 160 40 NH2","R-a;a=b;b-Q;b-H;G-N","a>G/-25;G.N>N/-25"),
F("Product: a trans alkene","The two new H atoms are on opposite sides.","a 130 125;b 195 125;R 98 165 R;Q 230 85 R';H 230 165 H;G 98 85 H","R-a;a=b;b-Q;b-H;a-G","","335 125 trans alkene"));

R(9,"alkynex2","Halogen addition to alkynes","Br₂ or Cl₂ (1 or 2 equiv)",["Anti"],"One equivalent gives mostly the trans dihaloalkene. Two equivalents give a tetrahalide.",
F("The π bond attacks Br₂","Same idea as with alkenes.","R 70 150 R;a 125 150;b 190 150;Q 245 150 R';X 157 75 Br;Y 225 75 Br","R-a;a#b;b-Q;X-Y","a.b>X/25;X.Y>Y/-30"),
F("Br⁻ attacks from the back","The bridged ion blocks one side.","R 80 160 R;a 125 135;b 190 135;Q 235 160 R';X 157 85 Br +;Y 190 205 Br -:","R-a;a=b;b-Q;a-X;b-X","Y>b/-22;b.X>X/28"),
F("Product: trans dibromoalkene","A second Br₂ would add to the remaining C=C.","R 90 165 R;a 125 130;b 190 130;Q 225 95 R';X 92 92 Br;Y 225 168 Br","R-a;a=b;b-Q;a-X;b-Y","","335 130 trans"));

R(9,"alkynehx","HX addition to alkynes","HBr or HCl (1 or 2 equiv)",["Markovnikov","Carbocation"],"Two equivalents put both halogens on the same carbon (geminal). With peroxides, HBr adds anti-Markovnikov.",
F("Protonation","H adds to the end carbon.","R 60 130 R;a 115 130;b 180 130;h 225 130 H;H 220 65 H;X 285 65 Br","R-a;a#b;b-h;H-X","a.b>H/-30;H.X>X/-28"),
F("Br⁻ attacks the vinyl cation","The charge is on the more substituted carbon.","R 60 130 R;a 115 130 . +;b 180 130;h 212 165 H;H 212 95 H;X 150 50 Br -:","R-a;a=b;b-h;b-H","X>a/20"),
F("Second HBr: protonation","H again goes to the CH₂ end. A lone pair on Br helps to hold the positive charge on its carbon.","R 80 165 R;a 115 130;b 180 130;h 212 165 H;H 212 95 H;X 95 80 Br;G 270 55 H;Y 335 55 Br","R-a;a=b;b-h;b-H;a-X;G-Y","a.b>G/-65;G.Y>Y/-28"),
F("Product: a geminal dibromide","Both Br atoms are on the same carbon.","R 65 130 R;a 125 130;b 190 130 CH3;X 125 75 Br;Y 125 185 Br","R-a;a-b;a-X;a-Y","","330 130 geminal dibromide"));

R(9,"mercuric","Hydration with Hg²⁺","HgSO₄, H₂SO₄, H₂O",["Markovnikov","Carbonyl"],"A terminal alkyne gives a methyl ketone. The enol forms first, then turns into the ketone.",
F("Alkyne attacks Hg²⁺","Hg²⁺ is the electrophile.","R 60 140 R;a 115 140;b 180 140;h 225 140 H;M 225 65 Hg ++","R-a;a#b;b-h","a.b>M/-30"),
F("Water attacks","Water adds to the more substituted carbon.","R 60 130 R;a 115 130 . +;b 180 130;h 212 165 H;M 215 90 Hg +;W 100 50 OH2 :","R-a;a=b;b-h;b-M","W>a/20"),
F("Enol","Water loses H⁺, and then H⁺ replaces Hg.","R 80 165 R;a 115 130;b 180 130;h 212 165 H;H 212 95 H;W 95 80 <HO","R-a;a=b;b-h;b-H;a-W","","335 130 enol, not stable"),
F("Product: methyl ketone","The enol changes to the more stable keto form.","R 80 165 R;a 115 130;b 180 130 CH3;W 95 80 O","R-a;a-b;a=W","","320 130 methyl ketone"));

R(9,"alkynebh","Hydroboration of alkynes","1) Sia₂BH  2) H₂O₂, NaOH",["Anti-Markovnikov","Syn","Carbonyl"],"A terminal alkyne gives an aldehyde. The bulky borane adds only once.",
F("B adds to the end carbon","B and H add together on the same side.","R 60 150 R;a 115 150;b 180 150;h 225 150 H;H 115 80 H;B 185 80 BSia2","R-a;a#b;b-h;H-B","a.b>B/25;H.B>a/30"),
F("Vinylborane","H₂O₂ and NaOH replace B with OH, as with alkenes.","R 85 165 R;a 120 130;b 185 130;h 218 165 H;H 88 95 H;B 218 92 BSia2","R-a;a=b;b-h;a-H;b-B",""),
F("Enol","OH is now on the end carbon.","R 85 165 R;a 120 130;b 185 130;h 218 165 H;H 88 95 H;B 218 92 OH","R-a;a=b;b-h;a-H;b-B","","335 130 enol, not stable"),
F("Product: aldehyde","The enol changes to R–CH₂–CHO.","R 60 130 R;a 120 130 CH2;b 185 130;h 218 165 H;B 218 92 O","R-a;a-b;b-h;b=B","","335 130 aldehyde"));

R(9,"tautomer","Keto–enol tautomerism","H⁺ or OH⁻",["Carbonyl"],"In acid, protonate carbon first and then lose H from O. In base, lose H from O first and then protonate carbon.",
F("Acid: protonate the carbon","The lone pair on O helps push the C=C electrons out to H⁺.","r 90 165;a 130 135;b 190 135;O 130 78 O :;h 100 48 H;H 250 85 H;W 315 85 OH2 +","r-a;a=b;a-O;O-h;H-W","O>O.a/25;a.b>H/-40;H.W>W/-28"),
F("Acid: lose H from O","Water takes the H from oxygen.","r 90 165;a 130 135;b 190 135 CH3;O 130 78 O +;h 165 45 H;W 255 40 OH2 :","r-a;a-b;a=O;O-h","W>h/28;h.O>O/28"),
F("Base: remove H from O","OH⁻ takes the H. The charge is shared between O and C.","r 90 165;a 130 135;b 190 135;O 130 78 O;h 165 45 H;W 255 40 OH -:","r-a;a=b;a-O;O-h","W>h/28;h.O>O/28","",2),
F("Base: protonate the carbon","The C=O forms again and the C=C electrons take H from water.","r 90 165;a 130 135;b 190 135;O 130 78 O -:;H 250 85 H;W 315 85 OH","r-a;a=b;a-O;H-W","O>O.a/25;a.b>H/-40;H.W>W/-28"),
F("The ketone wins","C=O is a strong bond, so nearly all of the mixture is ketone.","r 90 165;a 130 135;b 190 135 CH3;O 130 78 O","r-a;a-b;a=O","","320 130 keto form"));

R(9,"alkyneox","Oxidation of alkynes","KMnO₄ or O₃",["Cleavage"],"Cold neutral KMnO₄ gives a 1,2-diketone. Hot basic KMnO₄ or ozone cuts the triple bond into two acids.",
F("Start: an internal alkyne","There are two π bonds to oxidise.","R 70 130 R;a 125 130;b 190 130;Q 245 130 R'","R-a;a#b;b-Q",""),
F("Mild: 1,2-diketone","Each alkyne carbon becomes C=O.","R 95 165 R;a 130 130;b 190 130;Q 225 165 R';O 130 75 O;P 190 75 O","R-a;a-b;b-Q;a=O;b=P","","335 130 cold, neutral KMnO₄"),
F("Strong: two carboxylic acids","The C≡C breaks. A terminal ≡C–H end becomes CO₂.","R 60 165 R;a 95 130;O 95 75 O;o 140 155 OH;b 270 130;Q 235 165 <R';P 270 75 O;q 315 155 OH","R-a;a=O;a-o;b-Q;b=P;b-q","","200 210 hot KMnO₄ or O₃, H₂O"));

/* ---------------- Chapter 10 ---------------- */
R(10,"grignard","Grignard + aldehyde or ketone","1) RMgX, ether  2) H₃O⁺",["C–C bond","Alcohol"],"HCHO gives 1°, an aldehyde gives 2°, a ketone gives 3°. Any O–H or N–H in the flask destroys the Grignard.",
F("R attacks C=O","The C–Mg bond is polar, so R acts like a carbanion.","R 120 130 R;M 62 130 <BrMg;c 200 130;O 200 70 O;p 240 155;r 180 178","R-M;c=O;c-p;c-r","R.M>c/-40;c.O>O/30"),
F("Protonate the alkoxide","Add H₃O⁺ as a second step, after all the Grignard has reacted.","R 145 130 R;c 200 130;O 200 75 O -:;p 240 155;r 180 178;H 270 40 H;W 330 40 OH2 +;M 90 60 MgBr +","R-c;c-O;c-p;c-r;H-W","O>H/-28;H.W>W/-28"),
F("Product: 3° alcohol","Two groups come from the ketone and one comes from the Grignard.","R 145 130 R;c 200 130;O 200 75 OH;p 240 155;r 180 178","R-c;c-O;c-p;c-r","","330 130 3° alcohol"));

R(10,"gester","Grignard + ester","1) 2 RMgX  2) H₃O⁺",["C–C bond","Alcohol"],"Esters and acid chlorides react twice. You get a 3° alcohol with two identical R groups.",
F("First attack","R⁻ stands for the Grignard reagent.","R 90 80 R -:;c 190 130;O 190 72 O;L 250 155 OCH3;r 150 170 <R'","c=O;c-L;c-r","R>c/30;c.O>O/30"),
F("Methoxide leaves","The alkoxide falls back down and pushes out CH₃O⁻.","R 125 115 R;c 190 130;O 190 72 O -:;L 250 155 OCH3;r 160 180 <R'","R-c;c-O;c-L;c-r","O>O.c/-25;c.L>L/-28"),
F("Second attack","The ketone is more reactive than the ester, so it reacts at once.","G 290 80 R -:;R 130 155 R;c 190 130;O 190 72 O;r 225 175 R'","R-c;c=O;c-r","G>c/-20;c.O>O/-30"),
F("Product after H₃O⁺","A 3° alcohol with two R groups from the Grignard.","G 245 115 R;R 130 155 R;c 190 130;O 190 75 OH;r 215 180 R'","R-c;c-O;c-r;c-G","","335 160 3° alcohol, two R"));

R(10,"gepoxide","Grignard + ethylene oxide","1) Ethylene oxide  2) H₃O⁺",["C–C bond","Alcohol"],"Makes a 1° alcohol and adds exactly two carbons.",
F("SN2 opening","R attacks one carbon, and ring strain helps the C–O bond to break.","R 70 120 R -:;a 170 160;b 240 160;O 205 105 O","a-b;a-O;b-O","R>a/30;a.O>O/-25"),
F("Protonate the alkoxide","H₃O⁺ is added in the second step.","R 110 130 R;a 160 160;b 215 130;O 270 160 O -:;H 320 95 H;W 375 95 OH2 +","R-a;a-b;b-O;H-W","O>H/-25;H.W>W/-25"),
F("Product: R–CH₂CH₂–OH","The chain is two carbons longer.","R 110 130 R;a 160 160;b 215 130;O 270 160 OH","R-a;a-b;b-O","","200 60 1° alcohol, +2 carbons"));

R(10,"hydride","Hydride reduction","NaBH₄; or 1) LiAlH₄  2) H₃O⁺",["Reduction","Alcohol"],"NaBH₄ reduces aldehydes and ketones only. LiAlH₄ also reduces esters and acids, to 1° alcohols.",
F("Hydride attacks C=O","The B–H bond electrons carry H to the carbonyl carbon.","B 70 90 <H3B -;H 125 90 H;c 210 130;O 210 72 O;r 170 165 R;Q 250 165 R'","B-H;c=O;c-r;c-Q","B.H>c/35;c.O>O/30"),
F("Protonate the alkoxide","The H comes from the alcohol solvent (NaBH₄) or from the acid step (LiAlH₄).","H 155 110 H;c 210 130;O 210 75 O -:;r 185 180 R;Q 255 155 R';G 280 42 H;W 340 42 OR","H-c;c-O;c-r;c-Q;G-W","O>G/-25;G.W>W/-28"),
F("Product: 2° alcohol","An aldehyde would give a 1° alcohol.","H 155 110 H;c 210 130;O 210 75 OH;r 185 180 R;Q 255 155 R'","H-c;c-O;c-r;c-Q","","345 130 2° alcohol"));

const CMP=[["Alkenes (Chapter 8)",["Reagent","You get","Where it adds","Faces","Rearranges?"],[
["HX","Alkyl halide","Markovnikov","Mixed","Yes"],["HBr, ROOR","Alkyl bromide","Anti-Markovnikov","Mixed","No"],["H₂O, H₂SO₄","Alcohol","Markovnikov","Mixed","Yes"],["Hg(OAc)₂, H₂O; NaBH₄","Alcohol","Markovnikov","Not controlled after NaBH₄","No"],["BH₃; H₂O₂, NaOH","Alcohol","Anti-Markovnikov","Syn","No"],["Br₂ or Cl₂","1,2-dihalide","Both carbons","Anti","No"],["Br₂, H₂O","Halohydrin","OH on more substituted C","Anti","No"],["H₂, Pt","Alkane","Both carbons","Syn","No"],["CH₂I₂, Zn(Cu)","Cyclopropane","Both carbons","Syn","No"],["mCPBA","Epoxide","Both carbons","Syn","No"],["mCPBA; H₃O⁺","Diol","Both carbons","Anti","No"],["OsO₄ or cold KMnO₄","Diol","Both carbons","Syn","No"],["O₃; (CH₃)₂S","Ketones, aldehydes","Cuts C=C","None","No"],["Hot KMnO₄","Ketones, acids, CO₂","Cuts C=C","None","No"]]],
["Alkynes (Chapter 9)",["Reagent","You get","Key point"],[
["NaNH₂","Acetylide ion","Terminal alkynes only"],["Acetylide + 1° RX","Longer alkyne","SN2, methyl or 1° only"],["H₂, Lindlar","cis alkene","Syn"],["Na, NH₃","trans alkene","Anti"],["H₂, Pt","Alkane","Does not stop"],["HX (2 equiv)","Geminal dihalide","Markovnikov twice"],["HgSO₄, H₂SO₄, H₂O","Methyl ketone","Markovnikov, through an enol"],["Sia₂BH; H₂O₂, NaOH","Aldehyde","Anti-Markovnikov, through an enol"],["Hot KMnO₄ or O₃","Two acids","≡C–H end gives CO₂"]]],
["Making alcohols (Chapter 10)",["Start","RMgX, then H₃O⁺","NaBH₄","LiAlH₄, then H₃O⁺"],[
["Formaldehyde","1° alcohol","Methanol","Methanol"],["Aldehyde","2° alcohol","1° alcohol","1° alcohol"],["Ketone","3° alcohol","2° alcohol","2° alcohol"],["Ester","3° alcohol (2 RMgX)","No useful reaction","1° alcohol"],["Carboxylic acid","Grignard destroyed","No reaction","1° alcohol"],["Ethylene oxide","1° alcohol, +2 C","No useful reaction","Ethanol"]]]];

const SRC={"hx": ["electrophilic-addition", "8-3A"], "shift": ["electrophilic-addition", "8-3A"], "radical": ["electrophilic-addition", "8-3B"], "hydration": ["electrophilic-addition", "8-4"], "oxymerc": ["electrophilic-addition", "8-5"], "hydroboration": ["syn-addition", "8-7"], "halogenation": ["anti-addition", "8-8"], "halohydrin": ["anti-addition", "8-9"], "hydrogenation": ["syn-addition", "8-10"], "simmons": ["syn-addition", "8-11"], "carbene": ["syn-addition", "8-11"], "epoxidation": ["anti-addition", "8-12"], "opening": ["anti-addition", "8-13"], "syndiol": ["syn-addition", "8-14"], "ozonolysis": ["oxidative-cleavage", "8-15B"], "cleavage": ["oxidative-cleavage", "8-15A"], "cationic": ["polymerization-metathesis", "8-16A"], "radpoly": ["polymerization-metathesis", "8-16B"], "anionic": ["polymerization-metathesis", "8-16C"], "metathesis": ["polymerization-metathesis", "8-17"], "acetylide": ["alkynes", "9-6"], "alkylation": ["alkynes", "9-7A"], "acetcarbonyl": ["alkynes", "9-7B"], "dehydrohalogenation": ["alkynes", "9-8"], "lindlar": ["alkynes", "9-9A/B"], "dissolving": ["alkynes", "9-9C"], "alkynex2": ["alkynes", "9-9D"], "alkynehx": ["alkynes", "9-9E"], "mercuric": ["alkynes", "9-9F"], "alkynebh": ["alkynes", "9-9F"], "tautomer": ["alkynes", "9-9F"], "alkyneox": ["alkynes", "9-10"], "grignard": ["alcohols", "10-9A to 10-9C"], "gester": ["alcohols", "10-9D"], "gepoxide": ["alcohols", "10-9E"], "hydride": ["alcohols", "10-11"]};
window.STEPPER = { RX, CMP, SRC };
})();
