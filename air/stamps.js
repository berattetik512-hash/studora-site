// Studora Airlines · ülke damgaları. Çizimler 160 × 100 birimlik alanda.
// Yalnızca görünüm. Uçuş defteri, tarihler ve ödüller flight.js tarafından yönetilir.
(()=>{
'use strict';
const p=d=>'<path fill="currentColor" fill-rule="evenodd" d="'+d+'"/>',
 line=(d,w=2.5,dash='')=>'<path fill="none" stroke="currentColor" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'" ':'')+'d="'+d+'"/>',
 dot=(x,y,r)=>'<circle fill="currentColor" cx="'+x+'" cy="'+y+'" r="'+r+'"/>',
 ring=(x,y,r,w,dash='')=>'<circle fill="none" stroke="currentColor" cx="'+x+'" cy="'+y+'" r="'+r+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>',
 at=(x,y,s,svg)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+svg+'</g>',
 pair=svg=>svg+at(160,0,'-1 1',svg),
 row=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join(''),
 bars=(x,y,n,step,w,h)=>p(row(n,i=>'M'+(x+i*step)+' '+y+'h'+w+'v'+h+'h-'+w+'Z')),
 slots=(x,y,n,step,w,h)=>row(n,i=>'M'+(x+i*step)+' '+y+'v-'+(h-w/2)+'a'+w/2+' '+w/2+' 0 0 1 '+w+' 0V'+y+'Z'),
 birds=(x,y,s=1)=>at(x,y,s,line('M0 3q6-2 10 4 2-6 9-7M21 12q4-2 7 2 1-4 6-5',2.3)),
 water=()=>line('M11 90h32m5 0h49m8 0h43M28 95h38m12 0h10m9 0h34M56 99h46',2),
 trees=(x,y,s=1)=>at(x,y,s,p('M0 0l6-10H2l6-10H5l5-13 6 13h-3l6 10h-4l6 10Zm19 0 5-8h-3l4-7h-2l4-9 5 9h-2l5 7h-3l5 8Z')),
 skyline=(x,y,heights,w=6)=>p(row(heights.length,i=>'M'+(x+i*w)+' '+y+'v-'+heights[i]+'h'+(w+.3)+'V'+y+'Z')),
 base=()=>line('M9 94h142M33 99h94',2.8);
const art={
 FR:()=>pair(p('M78 13H82Q78 48 49 94H29Q68 61 78 13ZM48 75L59 65L63 65L53 77ZM46 93Q59 64 80 64V72Q61 73 51 93Z')+
 line('M67 49Q57 74 42 91M76 22L71 50M66 54l6 3-10 3 5 3-12 4 7 4-14 2 7 4-15 3 6 4-13 2',2)+
 skyline(12,92,[4,8,10,6],4))+
 p('M76 9h8v7h-8zM70 40H90L89 44H71ZM53 63h54l-1 5H54Z')+
 line('M80 1v12M69 52H91M57 60h46M72 45l14 6m-12 0 14-6M73 38l11-9-7-4 5-5M33 94H127',2)+
 birds(27,34,.86)+birds(106,25,.63)+base(),
 JP:()=>dot(108,28,22)+p('M3 79Q38 63 60 30L78 29Q94 54 101 58L101 82L5 83ZM64 34L43 59L59 50L54 61L67 47L69 54L75 45L87 56L83 47L91 52L76 33Z')+
 line('M26 78l20-9m-9 10 22-13M13 47h25m-16-5h22m86-8h16m-14 5h21',2.4)+
 p('M110 85V60h5v25zm24 0V60h5v25zM104 53q21 4 42 0l-2 6h-38z')+
 line('M107 65h35M124 59v6M7 85h145',3)+water(),
 IT:()=>p('M10 41Q28 23 75 18Q102 16 119 24v12h9v8h10v7h12v40H10Z'+
 row(10,i=>{let x=15+i*13,y=42-.16*(i-5)**2,w=i===0||i===9?5:8;return slots(x,y+24,1,0,w,12)+slots(x,91,1,0,w,18)+(i<8?slots(x,48+Math.round(.43*(i-6)**2),1,0,w,11):'')})+
 row(8,i=>'M'+(15+i*13)+' '+(25+Math.round(.4*(i-5)**2))+'h7v5h-7Z'))+
 line('M9 38Q50 10 107 17M7 66Q26 56 42 54M7 74h5M8 55h5M147 56h6M148 70h5',2.4)+
 birds(123,8,.84)+base(),
 TR:()=>p('M57 91V58L51 54V43H109V54L103 58V91ZM62 47v6h4v-6Zm10 0v6h4v-6Zm11 0v6h4v-6Zm11 0v6h4v-6ZM58 59h44v2H58ZM63 63h3v23h-3Z'+slots(73,74,3,9,4,8)+slots(73,87,3,9,4,8)+
 'M52 40Q64 34 80 8Q94 32 108 40ZM70 36l9-19-14 19Z')+
 line('M80 2v11M48 43h64M50 55h60M29 78V62M25 72h8M18 91V79q13-15 25 0v12M7 92h144',3)+
 skyline(106,91,[7,11,5,13,9,4,8],6)+skyline(11,91,[5,4,7,10,7,10,6],6)+
 birds(15,27,.95)+birds(115,48,.85)+line('M31 97h24m5 0h69',2),
 US:()=>p('M44 94l9-18 2-24-8-26 7-3 8 11 4 9 6 2-1-12Q79 26 87 32L86 45l10 6 7 13-4 16-9 4 5 10ZM74 35h11l-3 6h-6ZM75 49l-16 8 1 5zm10 0L59 70v5Zm1 9L60 85l8-4Zm-1 12L69 94h5Zm6-12 15-6 5 14-16 6ZM45 23l-5-8h16l-4 8ZM43 13Q38 8 48 1q-1 6 4 7l-1 5z')+
 line('M79 31V16M73 32l-6-12m2 15-12-8m28 5 6-12m-2 15 12-8m-12 14 14-4M48 23l4 10',3)+
 skyline(9,92,[13,22,14,35,24,8],6)+skyline(105,92,[15,28,20,36,43,35,19,12],5.8)+
 line('M129 52V38M28 59V46',2)+birds(112,12,.95)+base(),
 EG:()=>dot(111,25,17)+p('M6 86L61 12L111 86ZM61 19L14 83H49L64 39L51 81H56L64 59L59 83H67L65 72L71 83H76ZM109 81L90 50L99 38L139 86H115ZM101 46L96 52L106 67ZM6 89Q55 86 119 91Q141 94 156 88Q136 102 67 95L23 93Z')+
 line('M45 46h9M33 65h12M21 77h10m5 0h4M6 41h22M9 36h24',2)+
 at(134,53,1,p('M-1 35Q4 15 0 0Q-8 1-14 11Q-15 0-6-3Q-12-8-19-5Q-12-15-2-7Q-3-14-10-18Q0-18 4-8Q9-16 19-12Q9-11 7-5Q18-8 23 3Q14-2 8 0Q18 4 15 14Q10 4 4 2Q10 21 6 35Z'))+birds(14,26,.7),
 GB:()=>p('M58 92V39H55L59 32V27L66 23L73 4L81 23L88 27V32L92 39H89V92ZM62 42H85V65H62ZM66 25L73 11L71 25ZM60 30H87V33H60Z'+slots(62,91,4,6,3,22))+
 ring(73.5,53.5,10.5,2.4)+line('M73 46v8l6 2M73 1v7M57 66h33M54 40h39',2.5)+
 pair(p('M9 92V73L16 62L23 73H26V65L32 56L38 65V72H41V64L47 51L53 64V92Z'+slots(12,89,7,6,3,12))+
 line('M16 65v-8M32 62V50M47 59V43',2.2))+p('M93 93V71H111V93Z'+slots(96,89,2,6,3,13))+
 birds(105,23)+base(),
 NL:()=>p('M48 91L60 38L75 26L89 38L98 91ZM62 41L57 83H68L70 40ZM72 90V75Q77 69 82 75V90ZM78 55H84V63H78Z')+
 line('M48 62h49M43 56h59M48 56v6m47-6v6M22 77h21m60-9h33m-24 5h37',2.5)+
 at(74,41,1,row(4,i=>'<g transform="rotate('+(35+i*90)+')">'+p('M-2-10V-47H2V-10ZM2-44H12V-16H2ZM4-42V-18H10V-42Z')+line('M0 0V-48M3-36h8m-8 6h8m-8 6h8',2.5)+'</g>')+dot(0,0,5))+
 birds(13,21,.72)+birds(119,41,.76)+line('M7 87h146',2)+water(),
 GR:()=>at(9,9,.89,p('M10 33L80 5L150 33V38H10ZM25 31H135L80 10ZM43 28L80 14L117 28Z')+
 row(8,i=>at(18+16.35*i,45,1,p('M0 0H10L11 39H-1ZM3 4V35H5V4Z')+line('M-1 1H11M-1 39H11',3)))+
 line('M14 41H146M13 87H147M8 92H152M3 97H157',3)+birds(99,21,.5)),
 BR:()=>p('M72 17Q67 5 74 2Q84-2 86 6L84 17L94 20L131 19L143 17L146 21L130 27L124 32L99 37L93 49L98 74L63 75L68 49L61 37L36 32L28 27L14 22L15 18L27 20L64 20ZM79 20L62 26L68 27ZM83 23L94 32L110 28L93 28ZM73 30L74 45L68 67L72 67L78 43ZM89 33L84 51L91 69L89 51ZM45 24L55 30L64 32L59 27Z')+
 p('M5 93Q19 85 31 70Q37 64 42 76L50 84L62 78H99L107 85Q116 84 121 70T134 70L150 94ZM125 72L119 84L126 81L130 68Z')+birds(12,46,.87)+birds(113,45,.72)+line('M28 98H131',2.3),
 AU:()=>p('M12 77Q13 60 2 46Q29 48 52 76ZM18 71Q17 60 12 54Q27 57 35 65Q25 62 18 71ZM28 48Q23 27 13 13Q64 20 83 76H56Q44 55 28 48ZM23 20Q37 37 45 55L53 61L44 42L60 56Q49 33 23 20ZM54 26Q51 13 44 3Q93 11 102 41L92 75H87Q72 39 54 26ZM55 9L64 29L76 42L70 26L89 44Q85 23 55 9Z')+
 p('M80 77Q100 31 147 27Q128 47 125 76ZM95 62Q114 50 123 66Q127 47 136 34Q113 44 95 62ZM117 76Q137 49 159 53Q148 63 147 76Z')+
 line('M6 81H152M15 85H147',3.1)+water()+birds(104,7,.81),
 CA:()=>p('M80 1L90 21L101 14L96 48L109 34L113 41L130 38L125 54L133 58L105 78L108 87L83 82L84 99H76L77 82L52 87L55 78L27 58L35 54L30 38L47 41L51 34L64 48L59 14L70 21ZM79 68L80 28L82 64L113 49L83 69L80 81L77 68L46 49Z')+pair(line('M8 70h17M14 76h19M23 82h18',2.5)),
 DE:()=>p('M8 30H152V37H8ZM17 40H143V50H17Z'+slots(25,48,14,8,5,6)+'M32 28V23H58L64 17H96L102 23H128V28Z')+
 row(6,i=>at(18+i*23,53,1,p('M0 0H10V35H0ZM2 4H4V32H2Z')+line('M-2 0H12M-2 35H12',3)))+
 pair(p('M62 22L56 11L51 12L55 4L61 4L67 14L66 22ZM70 20L67 10L64 10L66 1L71 3L75 14V19Z'))+
 dot(80,6,3.6)+line('M80 7V19M10 92H150M5 97H155',3.3)+birds(112,5,.79),
 AE:()=>p('M57 92V70H62V53H67V38H71V22H76V11H81V31H85V43H90V62H95V77H100V92ZM77 23V85H80V23ZM69 45V85H72V45ZM86 54V85H89V54ZM62 73V85H65V73ZM93 73V85H96V73Z')+
 line('M79 1V20M7 93H153M29 98H131',2.7)+
 p('M19 90Q32 53 31 42Q50 55 50 88H43Q45 64 34 55L28 85H38V90ZM110 89V37H127V89ZM115 84H122V43H115Z')+
 line('M20 68H41M20 75H42M29 52V37',2.1)+skyline(131,90,[19,31,25,9],5)+birds(93,12,.9),
 ES:()=>pair(p('M17 93L24 42Q29 32 34 42L39 89L42 31Q47 17 52 31L56 74L60 18Q64 6 68 18L73 54L80 29V94ZM26 48H30V68H26ZM45 36H49V68H45ZM62 23H66V52H62ZM58 90Q58 74 66 67Q74 74 74 90ZM25 89V77H32V89ZM44 89V76H50V89Z')+
 line('M29 40V31M47 32V19M64 18V8',2.6)+dot(29,30,3)+dot(47,18,3)+dot(64,8,3))+
 line('M80 36V1M75 6H85',3)+base(),
 DK:()=>row(5,i=>{
   const h=[47,68,52,74,57][i];
   return at(8+i*29,84,1,p('M0 0V-'+(h-14)+'L13-'+h+'L26-'+(h-14)+'V0ZM11-'+(h-14)+'h4v6h-4ZM10 0v-11h6V0Z'+row(Math.floor((h-23)/12),j=>slots(4,-14-j*12,3,7,4,7))));
 })+line('M5 86H155M118 19V16M16 39V28',3)+water()+birds(61,6,.75),
 AT:()=>ring(80,44,37,3)+ring(80,44,31,1.7)+dot(80,44,5.2)+
 row(14,i=>{const a=i*Math.PI/7,x=80+39*Math.sin(a),y=44-39*Math.cos(a);return line('M80 44L'+x+' '+y,1.35)+at(x,y,1,p('M-4-3H4V4H-4Z'))})+
 line('M58 92L80 44L102 92M72 95L80 50L88 95',4)+
 pair(skyline(10,91,[10,17,23,14,7,10],7)+line('M23 82L27 60L32 81',3))+base()+birds(115,33,.61),
 KR:()=>pair(p('M4 89V79H17V66H29V60H37V47H47V35H55V30H80V88ZM27 71H32V82H27ZM40 71H47V82H40ZM51 35H56V46H51ZM63 35H68V46H63ZM73 35H78V46H73ZM38 59H80V63H38ZM58 71H62V82H58ZM71 72H77V87H71Z')+
 line('M10 95H80M24 91H80',3))+
 p('M12 18Q55 29 76 10L80 3L84 10Q105 29 148 18Q138 35 80 30Q22 35 12 18ZM3 46Q55 53 80 35Q105 53 157 46Q150 59 128 59H32Q10 59 3 46Z')+
 line('M28 34H132M15 62H145M61 97H99M80 4V14',3)+birds(9,7,.75),
 IS:()=>pair(p('M65 92V37L75 18V11L80 3V92ZM70 46H73V85H70ZM75 25H78V61H75Z')+
 row(8,i=>bars(63-i*6,39+i*6.4,1,0,4.5,53-i*6.4))+
 line('M13 90L66 35',2.4))+
 line('M80 1V12M76 5H84',2.2)+birds(19,32,.8)+birds(106,19,.85)+base(),
 HU:()=>pair(p('M7 79L14 54L21 76H24V61L33 46L42 61V74H46L51 34L56 74H59L61 59H80V93H7Z'+slots(10,90,10,7,3.5,12)+slots(28,72,2,6,4,9)+slots(64,73,3,6,3,10))+
 line('M14 57V45M33 49V37M51 39V23',2.3))+
 p('M57 58Q59 31 74 24V18H86V24Q101 31 103 58ZM65 53Q64 39 76 29Q69 42 70 53ZM79 28V53H82V28Z')+
 line('M80 18V1M76 8H84M6 96H154',2.8)+birds(29,27,.67),
 MY:()=>pair(p('M27 92V71H30V50H33V34H37V25H41V17H45V10H51V17H55V25H59V34H63V50H66V71H69V92Z'+row(12,i=>{const x=i<2?38:i<5?34:31;return 'M'+x+' '+(29+i*5)+'H'+(96-x)+'v2.4H'+x+'Z'}))+
 line('M48 1V14M26 91H71',3))+
 line('M61 56H99M61 61H99M64 77L80 61L96 77',3.4)+skyline(9,92,[10,24,17],5)+skyline(136,92,[8,22,16],5)+base(),
 BG:()=>p('M11 91V77Q11 61 27 59Q31 45 49 46V40H111V46Q132 44 134 59Q149 61 149 77V91Z'+slots(16,90,4,10,5,13)+slots(107,90,4,10,5,13)+slots(38,68,3,7,4,11)+slots(106,68,3,7,4,11)+slots(58,57,6,8,4,14)+'M62 91V76A18 16 0 0 1 98 76V91ZM67 91V76Q80 53 93 76V91ZM73 91V78Q80 66 87 78V91Z')+
 p('M47 38Q48 17 76 12H84Q112 17 113 38ZM58 34Q60 21 77 17Q65 24 65 34ZM78 18V34H82V18Z')+
 line('M80 1V14M75 6H85M27 63V49M133 63V49M46 40H114',2.7)+base(),
 CZ:()=>pair(p('M29 92V39L34 26L37 32L44 8L51 32L54 26L59 39V92Z'+slots(34,59,3,7,4,13)+slots(34,84,3,7,4,14)+'M38 36H50L44 19Z')+
 line('M27 41H61M28 64H60M44 11V16M34 30V20M54 30V20',2.6)+dot(44,10,3))+
 p('M58 91V64L80 35L102 64V91Z'+slots(66,90,3,10,7,18)+'M75 61a5 5 0 1 0 10 0a5 5 0 1 0-10 0Z')+
 line('M80 27V40M75 31H85M24 92H136',2.5)+base(),
 SG:()=>p('M11 28Q45 24 109 23L150 17Q147 32 132 35L34 40Q17 39 11 28ZM23 30H104L37 34Z')+
 row(3,i=>at(27+39*i,40-i*1.5,1,p('M0 48Q8 24 3 0H26Q24 21 31 48ZM6 44L12 13V44ZM17 5L19 42H22L20 5Z')+
 line('M6 12H23M5 25H25M3 37H26',1.7)))+
 line('M5 86H155M47 29V20M59 29V20M68 29V20',2.4)+dot(47,20,4)+dot(59,20,4)+dot(68,20,4)+birds(78,3,.7)+water(),
 EE:()=>p('M9 91V64L28 45H99L119 64V91ZM20 62H111L96 48H31Z'+slots(15,92,8,13,8,15)+slots(18,73,10,10,4,7)+
 'M103 92V39L100 35Q111 32 110 24L113 12L116 24Q115 32 126 35L123 39V92ZM108 44H117V63H108ZM107 91V75Q113 65 119 75V91Z')+
 line('M113 12V20M109 16h15M104 40H124M15 64h102M102 67H125',2.2)+
 p('M114 12l13 4-13 4Z')+birds(49,21,.8)+base(),
 GE:()=>p('M2 77Q20 20 50 28Q80 40 110 28Q140 20 158 77L149 72Q119 55 80 54Q41 55 11 72ZM12 66Q29 29 48 32Q80 45 112 32Q131 29 148 66Q126 51 80 50Q34 51 12 66Z')+
 pair(line('M19 58L32 49L36 56L44 34L57 51L65 38L77 51M27 42L48 54L61 37L70 51M32 63L53 83M32 68L43 83',2.6))+
 line('M9 82H151M5 86H155M78 36V52',3)+birds(49,8,.8)+water(),
 HR:()=>p('M108 92V40L104 36L110 29Q102 19 115 15L121 5L127 15Q140 19 132 29L138 36L134 40V92ZM110 22H132V25H110Z'+slots(113,57,3,6,4,13)+slots(114,86,2,8,5,12))+
 ring(121,65,4,2.3)+line('M121 1V12M108 39H135M26 22V34M19 91H106M15 64H110M16 64L33 29H96L111 64',3.5)+
 row(4,j=>row(8,i=>(i+j)%2?'':p('M'+(34-4*j+i*(7.9+j))+' '+(30+j*8)+'l-4 8h'+(9+j)+'l3-8Z')))+
 p('M19 91V65H106V91Z'+slots(26,85,3,10,5,14)+slots(79,85,2,11,5,14)+slots(58,92,1,0,14,23))+birds(54,8)+base(),
 FI:()=>p('M13 90V57Q24 32 35 57H44V43H59V30H101V43H116V57H125Q136 32 147 57V90H126V66H34V90ZM60 42H100V45H60Z'+slots(63,42,5,7.5,4,10)+slots(17,85,2,8,4,17)+slots(131,85,2,8,4,17))+
 p('M56 29Q57 15 75 10H85Q103 15 104 29ZM66 25Q69 17 77 15L72 25Z')+
 line('M80 2V14M75 6H85M25 40V51M135 40V51M36 62L80 48L124 62H36M30 89H130',3)+
 bars(40,66,6,14.5,7,24)+base(),
 LV:()=>at(80,0,1,star(-16,15,.8)+star(0,8,.8)+star(16,15,.8)+dot(0,26,5.6)+
 p('M-13 54L-6 31L-18 22L-15 19L0 27L15 19L18 22L6 31L13 54ZM-2 35V51H2V35ZM-13 56H13L16 77H26V84H38V92H-38V84H-26V77H-16ZM-9 60H-4V75H-9ZM-2 81H3V90H-2Z'))+
 pair(skyline(14,92,[6,12,22,13,10],5.5)+line('M24 80L28 55L32 80',2.4))+birds(24,36,.7)+base(),
 RO:()=>p('M14 93L32 79V52L29 46L41 22L53 46L50 53V59L58 54V29L69 13L79 30V42L93 35V22L102 3L114 23V57L123 39L137 60V85L151 93ZM36 47H47L41 31ZM62 36H75V39H62ZM95 24H110V27H95ZM99 32H105V43H99ZM37 55H43V66H37ZM119 63H128V73H119ZM54 64H88L91 49Z'+slots(56,81,6,10,5,11)+
 'M41 91L75 84L61 91Z')+birds(10,33,.54)+birds(117,19,.69)+base(),
 SI:()=>p('M3 70L37 26L46 35L61 8L77 37L75 48L65 39L44 55L37 49L18 65ZM38 32L22 53L38 42L45 46ZM61 16L49 37L61 28L71 38ZM101 47L119 24L155 68L123 53L103 62ZM119 31L108 47L119 41L132 47Z')+
 trees(11,83,.72)+trees(122,84,.68)+
 p('M21 86L50 75V65L68 54H81V41L89 17L97 41V76L113 78L136 86ZM56 68H80L68 59ZM86 43H92V53H86Z'+slots(55,77,3,9,4,7))+
 line('M89 13V28M79 41H99',2.6)+water(),
 SK:()=>p('M25 84V38L22 35L34 12L46 35V41L52 33V26L61 7L70 26V33H90V26L99 7L108 26V33L114 41V35L126 12L138 35L135 38V84ZM28 37H42V40H28ZM117 37H132V40H117ZM45 46H115V50H45ZM56 26H66V29H56ZM94 26H104V29H94Z'+
 slots(31,55,1,0,5,10)+slots(123,55,1,0,5,10)+slots(45,63,8,9,5,8)+slots(45,77,3,9,5,8)+slots(93,77,3,9,5,8)+slots(73,85,1,0,14,16))+
 line('M34 7V16M126 7V16M61 3V10M99 3V10M10 89H150M5 94H155M22 98H138',2.6),
 TH:()=>pair(at(38,42,.54,p('M-30 85L-25 63L-17 56L-12 30L0 0L12 30L17 56L25 63L30 85ZM-15 60H15V65H-15ZM-10 41H10V46H-10Z'))+
 line('M38 35V51M15 87V70L21 57L27 70V87',3))+
 p('M48 86L52 76L57 73L59 61L64 56L70 27L80 6L90 27L96 56L101 61L103 73L108 76L112 86ZM62 65H98V69H62ZM66 55H94V59H66ZM71 42H89V45H71ZM74 31H86V34H74ZM75 74H85V87H75Z')+
 line('M80 0V17M55 76H105M8 86H152',2.5)+birds(99,18,.72)+water(),
 ZA:()=>dot(125,27,15)+p('M3 80L25 60L42 29L49 26L96 27L106 37L114 57L122 62L132 49L156 82ZM15 77L38 54L46 32L91 31L72 36L51 37L42 59L46 41L31 68ZM50 44L46 65L57 43ZM61 40L59 56L69 38ZM92 41L105 65L100 46ZM134 55L124 71L133 64Z')+
 line('M7 85H152M6 55L47 25M14 49V55',2.4)+p('M7 56H22V67H7ZM9 58V62H19V58Z')+birds(55,8,.79)+water()
};
// Çerçeve, renk ve açı çizime göre seçilir. ISO sabit, şehir ve kod inişe bağlıdır.
const inks={blue:'#17477e',red:'#ad2935',pine:'#146050',teal:'#0b626c',plum:'#70385c',ochre:'#99502c',purple:'#533a81',navy:'#253e69'};
const catalog={
 FR:['Eyfel Kulesi','round','blue',-8], JP:['Fuji Dağı','cut','red',6],
 IT:['Kolezyum','oval','pine',5], TR:['Galata Kulesi','arch','plum',-5],
 US:['Özgürlük Heykeli','cut','navy',-6,'ABD'], EG:['Gize Piramitleri','round','ochre',8],
 GB:['Big Ben','arch','purple',5], NL:['Yel değirmeni','oval','teal',-7],
 GR:['Partenon','oval','blue',-5], BR:['Kurtarıcı İsa Heykeli','arch','pine',6],
 AU:['Sidney Opera Binası','cut','plum',-5], CA:['Akçaağaç yaprağı','round','red',7],
 DE:['Brandenburg Kapısı','cut','purple',6], AE:['Burç Halife','arch','teal',-6,'BAE'],
 ES:['Sagrada Família','round','ochre',-7], DK:['Nyhavn','oval','blue',4],
 AT:['Prater dönme dolabı','round','red',-6], KR:['Gyeongbokgung Sarayı','cut','navy',5],
 IS:['Hallgrímskirkja','arch','blue',-5], HU:['Macaristan Parlamento Binası','oval','plum',6],
 MY:['Petronas İkiz Kuleleri','arch','purple',7], BG:['Aleksandr Nevski Katedrali','oval','pine',-5],
 CZ:['Týn Kilisesi','round','ochre',7], SG:['Marina Bay Sands','cut','red',-6],
 EE:['Tallinn Belediye Binası','round','blue',-5], GE:['Barış Köprüsü','oval','teal',7],
 HR:['Aziz Mark Kilisesi','cut','red',5], FI:['Helsinki Katedrali','arch','navy',-5],
 LV:['Özgürlük Anıtı','arch','plum',-6], RO:['Bran Kalesi','round','purple',6],
 SI:['Bled Adası','oval','pine',7], SK:['Bratislava Kalesi','cut','blue',-6],
 TH:['Wat Arun','arch','ochre',-5], ZA:['Masa Dağı','oval','teal',6]
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const upper=t=>t.toLocaleUpperCase('tr-TR');
const star=(x,y,s=1)=>at(x,y,s,p('M0-9L2.4-3 9-3 4 1 5.6 8 0 4-5.6 8-4 1-9-3-2.4-3Z'));
const caption=(value,size,gap,y,id,font='')=>'<text '+(id?'':'x="120" y="'+y+'" ')+'font-size="'+size+'" letter-spacing="'+gap+'" '+font+'>'+
 (id?'<textPath href="#'+id+'" startOffset="50%">'+esc(value)+'</textPath>':esc(value))+'</text>';
const arc=(id,d)=>'<path id="'+id+'" fill="none" d="'+d+'"/>';
const twin=svg=>svg+at(240,0,'-1 1',svg);

// A public passport carries a country code only. Keep native spelling and script
// independent of the Turkish uppercase rules used for country and city names.
const entryLabels={
 TR:['tr','GİRİŞ'],GR:['el','ΕΙΣΟΔΟΣ'],BG:['bg','ВЛИЗАНЕ'],RO:['ro','INTRARE'],
 IT:['it','INGRESSO'],AT:['de','EINREISE'],HU:['hu','BELÉPÉS'],FR:['fr','ENTRÉE'],
 GB:['en','ENTRY'],NL:['nl','INREIS'],AE:['ar','دخول'],US:['en','ENTRY'],
 JP:['ja','入国'],EG:['ar','دخول'],ES:['es','ENTRADA'],DK:['da','INDREJSE'],
 CZ:['cs','VSTUP'],DE:['de','EINREISE'],GE:['ka','შემოსვლა'],CA:['en-CA','ENTRY / ENTRÉE'],
 KR:['ko','입국'],LV:['lv','IECEĻOŠANA'],IS:['is','KOMA'],SK:['sk','VSTUP'],
 SI:['sl','VSTOP'],HR:['hr','ULAZAK'],SG:['ms','MASUK'],MY:['ms','MASUK'],
 AU:['en','ENTRY'],BR:['pt','ENTRADA'],ZA:['en','ENTRY'],FI:['fi','MAAHANTULO'],
 EE:['et','SISENEMINE'],TH:['th','ขาเข้า']
};
const fontDate='font-family="Courier New, Liberation Mono, monospace" font-weight="bold"';
function entryLine(iso,day,y){
 if(day)return caption(day,20,.8,y,'',fontDate);
 const [lang,text]=entryLabels[iso]||['tr','GİRİŞ'];
 const connected=lang==='ar'||lang==='th';
 const fit=text.length>=10?' textLength="125" lengthAdjust="spacingAndGlyphs"':'';
 const attrs='lang="'+lang+'" direction="'+(lang==='ar'?'rtl':'ltr')+'" font-family="Arial, system-ui, sans-serif" font-weight="bold"'+fit;
 return caption(text,iso==='CA'?16:lang==='ka'?17:19,connected?0:1,y,'',attrs)
}
function face(kind,id,name,place,day,scene,accent,iso){
 const width=Array.from(place).reduce((a,c)=>a+('İI1 .·'.includes(c) ? .34 : 'WM'.includes(c) ? .94 : .705),0);
 const bottom=Math.min(16.8,133/(width+place.length*.065));
 const top=Math.min(25,221/(.84*name.length));
 const date=y=>'<g fill="'+accent+'">'+entryLine(iso,day,y)+'</g>';
 const header=id+'h',footer=id+'f';
 if(kind==='round'||kind==='oval'){
   const oval=kind==='oval';
   const frame=oval?'<g transform="translate(-13.2 12.1) scale(1.11 .89)">':'<g>';
   return frame+ring(120,110,103,4.5)+ring(120,110,96.7,1.8,oval?'2 4':'')+
    line('M56 86A68 68 0 0 1 184 86M55 141A72 72 0 0 1 47 111M185 141A72 72 0 0 0 193 111',2)+
    arc(header,'M46 110A74 74 0 0 1 194 110')+caption(name,Math.min(23,top),2.6,0,header)+
    arc(footer,'M29 110A91 91 0 0 0 211 110')+caption(place,bottom,1,0,footer)+
    twin(star(34.5,109,.86)+dot(41,78,2.6)+dot(42,143,2.6))+
    at(47.2,47,.91,scene)+line('M56 146h128M70 170h100',2.4)+date(164)+'</g>';
 }
 if(kind==='arch'){
   return line('M18 172V80C18-10 222-10 222 80V172Q222 202 120 211Q18 202 18 172Z',4.5)+
    line('M24 172V80C24 0 216 0 216 80V172Q216 195 120 205Q24 195 24 172Z',1.7)+
    arc(header,'M26 97C26 18 214 18 214 97')+caption(name,Math.min(20,top),2,0,header)+
    line('M34 87C34 27 206 27 206 87',1.8)+
    twin(star(39,105,.86)+line('M38 122v14M36 145v22',2.3))+
    at(46.4,49,.92,scene)+line('M49 147H191M49 172H191',2.6)+date(166)+
    arc(footer,'M27 185Q120 209 213 185')+caption(place,Math.min(16.8,150/(width+place.length*.065)),1,0,footer);
 }
 return line('M30 15H210L229 34V184L210 203H30L11 184V34Z',4.8)+
  line('M33 21H207L222 37V181L207 197H33L18 181V37Z',1.6)+
  caption(name,Math.min(top,161/(name.length*.86)),2.3,48)+
  twin(star(36,40,.76)+line('M30 70V138',3,'3 5')+line('M28 152h21m-21 6h16m-16 6h11',2.6))+
  line('M24 56h192M56 145H184M24 173H216',2.6)+
  at(52,58,.84,scene)+date(164)+caption(place,Math.min(17,188/(width+place.length*.1)),1.5,191);
}
// İnce kâğıt lifleri ve mürekkep boşlukları. Aynı damga her açılışta aynı görünür.
function impression(id,seed){
 return '<filter id="'+id+'" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">'+
  '<feTurbulence type="fractalNoise" baseFrequency=".43" numOctaves="3" seed="'+seed+'" result="fibres"/>'+
  '<feDisplacementMap in="SourceGraphic" in2="fibres" scale="1.75" xChannelSelector="R" yChannelSelector="B" result="ink"/>'+
  '<feColorMatrix in="fibres" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 4.2 0 0 0 -.87"/>'+
  '<feComposite in="ink" operator="in"/></filter>';
}
let serial=0;
function render({iso,code,city,country,at:time}){
 const [label,kind,color,angle,shortName]=catalog[iso]||['Studora Airlines','cut','blue',-3];
 const id='sd-imprint-'+(++serial),seed=iso.charCodeAt(0)*13+iso.charCodeAt(1);
 const known=Boolean(city&&code),date=new Date(time);
 const day=known&&time&&Number.isFinite(date.getTime())?date.toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
 const name=upper(shortName||country),place=known?upper(city)+' · '+code:'•  '+iso+'  •';
 const scene=art[iso]?.()||at(40,12,.8,line('M0 80L50 0H75L25 80ZM42 80L90 5H112L64 80Z',6));
 const title=country+' · '+label+(known?' · '+city+' ('+code+')':'')+' · '+(day||entryLabels[iso]?.[1]||'GİRİŞ');
 const accent=['red','plum','ochre'].includes(color)?'currentColor':'#a33434';
 return '<svg class="sa-imprint" viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(title)+'" style="--tilt:'+angle+'deg;color:'+inks[color]+'">'+
  '<title>'+esc(title)+'</title><defs>'+impression(id,seed)+'</defs>'+
  '<g fill="currentColor" text-anchor="middle" font-family="AirSans, Instrument Sans Variable, Arial, sans-serif" font-weight="800" stroke-linejoin="round" stroke-linecap="round" filter="url(#'+id+')">'+
  face(kind,id,name,place,day,scene,accent,iso)+'</g></svg>';
}
// Sayfalar aynı cilt çizgisinde buluşur. Gerçek düğümleri taşıyarak SVG kimliklerini tekil tut.
const StudoraPages=(()=>{
  const pending=new WeakMap();
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish=host=>pending.get(host)?.();
  const clamp=t=>Math.max(0,Math.min(1,t));
  function replace(host,pages,direction=0){
    finish(host);
    const old=Array.from(host.children);
    const spread=pages.length===2,forward=direction>0;
    const flip=direction&&old.length===pages.length&&host.isConnected&&host.clientWidth>0&&host.animate&&!reduce();
    pages.forEach((p,i)=>{p.style.gridArea='1 / '+(i+1)});
    if(!flip){host.replaceChildren(...pages);return}
    // Öne giderken eski sağ yüz kalkar, yeni sol yüz açılır. Geri giderken sıralama tersine döner.
    const right=spread?1:0;
    const front=forward?old[right]:old[0],back=forward?pages[0]:pages[right];
    const laid=forward?pages[right]:old[right],under=forward?old[0]:pages[0];
    const duration=spread?790:610;
    const width=front.offsetWidth,depth=Math.max(800,Math.round(width*7.2));
    const animations=[],veils=[];
    let done=false;
    const clean=()=>{
      if(done)return;
      done=true;
      pending.delete(host);
      animations.forEach(a=>a.cancel());
      veils.forEach(v=>v.remove());
      old.forEach(p=>p.remove());
      for(const p of [...old,...pages]){
        p.inert=false;
        for(const key of ['transformOrigin','zIndex','willChange'])p.style[key]='';
      }
      host.classList.remove('sd-turning');
    };
    pending.set(host,clean);
    const play=(node,frames)=>animations.push(node.animate(frames,{duration,fill:'both',easing:'linear'}));
    function shade(node,left,surface){
      const v=document.createElement('span');
      v.className='sd-page-light';
      v.setAttribute('aria-hidden','true');
      const dir=left?'to left':'to right';
      v.style.background=surface?
        'linear-gradient('+dir+',#412f2160,#3e2e2224 22%,#fff9 57%,#fffc 65%,#7e68471c 79%,#38211168)':
        'linear-gradient('+dir+',#21180fd1,#36291785 29%,#4d38281f 93%,transparent)';
      v.style.transformOrigin=left?'100% 50%':'0% 50%';
      node.append(v);veils.push(v);return v
    }
    // Yüzeydeki ışık ve alttaki kâğıda düşen gölge birbirinden bağımsız hareket eder.
    function surface(node,left,rising){
      node.style.zIndex='4';
      node.style.willChange='transform';
      node.style.transformOrigin=left?'100% 50%':'0% 50%';
      const light=shade(node,left,true),frames=[],lights=[];
      for(let i=0;i<=32;i++){
        const t=i/32;
        const travel=t*t*(3-2*t);
        const open=spread?clamp(rising?2*travel:2-2*travel):rising?travel:1-travel;
        const angle=open*89.97,sign=left?1:-1;
        const curl=Math.sin(open*Math.PI);
        frames.push({
          transform:'perspective('+depth+'px) rotateY('+(sign*angle)+'deg) skewY('+(sign*curl*1.65)+'deg)',
          opacity:open>=1?0:1
        });
        lights.push({opacity:Math.sin(open*Math.PI*.73)*.73,transform:'translateX('+(sign*(open-.48)*32)+'%) scaleX(1.5)'});
      }
      play(node,frames);play(light,lights)
    }
    function shadow(node,left,reveal){
      node.style.zIndex='1';
      const v=shade(node,left,false);
      const frames=[{opacity:0,transform:'scaleX(1)'},{opacity:.62,transform:'scaleX(.9)',offset:.28},
        {opacity:.4,transform:'scaleX(.36)',offset:.52},{opacity:0,transform:'scaleX(.06)'}];
      if(!reveal){frames.reverse();for(const k of frames)if(k.offset!=null)k.offset=1-k.offset}
      play(v,frames)
    }
    try{
      host.classList.add('sd-turning');
      old.forEach(p=>p.inert=true);
      host.append(...pages);
      if(spread){
        shadow(laid,false,forward);shadow(under,true,!forward);
        surface(front,!forward,true);surface(back,forward,false)
      }else{
        shadow(laid,false,forward);
        surface(forward?front:back,false,forward)
      }
      Promise.all(animations.map(a=>a.finished)).then(clean,clean)
    }catch{clean()}
  }
  function swipe(node,change){
    let start=null,block=false;
    node.classList.add('sd-swipe');
    node.addEventListener('pointerdown',e=>{
      block=false;
      start=node.classList.contains('sd-swipe')&&e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
    });
    node.addEventListener('pointermove',e=>{
      if(!start||start.id!==e.pointerId)return;
      const dx=Math.abs(start.x-e.clientX),dy=Math.abs(start.y-e.clientY);
      if(dy>12&&dy>dx){start=null;return}
      if(dx>14&&dx>dy*1.4&&!block){
        block=true;
        try{node.setPointerCapture(e.pointerId)}catch{}
      }
    });
    node.addEventListener('pointercancel',()=>{start=null;block=false});
    node.addEventListener('pointerup',e=>{
      if(!start||e.pointerId!==start.id)return;
      const dx=start.x-e.clientX,dy=start.y-e.clientY;
      start=null;
      if(Math.abs(dx)>=Math.min(58,node.clientWidth*.15)&&Math.abs(dx)>Math.abs(dy)*1.45){
        block=true;change(dx>0?1:-1)
      }
    });
    node.addEventListener('click',e=>{
      if(block&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
      block=false
    },true);
    node.addEventListener('dragstart',e=>e.preventDefault())
  }
  // Profilde ilk sol yüz özet kartıdır. Dar alanda kart kitabın üzerinde kalır.
  function volume(box,{summary=null,length,render,fit=()=>{},compactAt=450}){
    function make(tag,cls,text){
      const node=document.createElement(tag);
      node.className=cls;
      if(text)node.textContent=text;
      return node
    }
    const root=make('div','pp-volume'),host=make('div','pp-fold'),nav=make('div','pp-pages');
    const prev=make('button','pp-prev','Önceki'),next=make('button','pp-next','Sonraki');
    for(const b of [prev,next]){
      b.type='button';b.setAttribute('aria-label',b.textContent+' sayfa')
    }
    const count=make('span','pp-count');
    count.setAttribute('aria-live','polite');count.setAttribute('aria-atomic','true');
    nav.append(prev,count,next);root.append(host,nav);
    // Profilde iki yaprak için en az 304'er px ayır. Dar yaprakta iki sütun kullan.
    const spread=()=>Boolean(summary)&&box.clientWidth>=608;
    const capacity=()=>{
      const threshold=spread()?2*380:compactAt;
      return box.clientWidth<threshold?4:6
    };
    let wide=spread(),per=capacity(),page=0;
    const leaves=()=>Math.max(1,Math.ceil(length/per));
    const max=()=>wide?Math.ceil((leaves()+1)/2):leaves();
    const paper=(i,left=false)=>render(i,left,per,max()>1,i>=leaves());
    function show(n,dir=0){
      const faces=wide?[n?paper(n*2-1,true):summary,paper(n*2)]:[paper(n)];
      page=n;
      replace(host,faces,dir);
      nav.hidden=max()<=1;
      root.classList.toggle('pp-paged',!nav.hidden);
      host.classList.toggle('sd-swipe',!nav.hidden);
      const focus=nav.contains(document.activeElement);
      prev.disabled=!n;next.disabled=n===max()-1;
      const range=wide&&n>0?(2*n+(2*n<leaves()?'–'+(2*n+1):'')):String(n+1);
      count.textContent=range+' / '+leaves();
      if(focus&&(prev.disabled||next.disabled)&&!nav.hidden)(prev.disabled?next:prev).focus({preventScroll:true});
      fit()
    }
    function move(n){
      if(n>=0&&n<max()&&n!==page)show(n,Math.sign(n-page))
    }
    function align(){
      const first=(wide?Math.max(0,page*2-1):page)*per;
      finish(host);
      per=capacity();wide=spread();
      root.classList.toggle('pp-wide',wide);
      if(!wide&&summary){summary.style.gridArea='';root.prepend(summary)}
      const leaf=Math.floor(first/per);
      show(Math.min(max()-1,wide?Math.ceil(leaf/2):leaf))
    }
    root.addEventListener('keydown',e=>{
      if(max()===1||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      const keep=host.contains(document.activeElement);
      move(page+(e.key==='ArrowLeft'?-1:1));
      if(keep)(next.disabled?prev:next).focus({preventScroll:true})
    });
    prev.onclick=()=>move(page-1);
    next.onclick=()=>move(page+1);
    swipe(host,d=>move(page+d));
    box.replaceChildren(root);align();
    if(window.ResizeObserver){
      const observer=new ResizeObserver(()=>{
        if(!root.isConnected){observer.disconnect();return}
        if(box.clientWidth&&(per!==capacity()||wide!==spread()))align()
      });
      observer.observe(root)
    }
  }
  return {replace,swipe,finish,volume}
})();

window.StudoraAirStamps=Object.freeze({pages:StudoraPages,silhouette:iso=>art[iso]?.()||"",render,landmark:iso=>catalog[iso]?.[0]||'Studora Airlines'});
})();
