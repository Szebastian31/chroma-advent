/* Chroma Advent downloads · the only file you edit.
   Each door opens at 10:30 Gliwice time (CET) on its day: 4:30 in New York, 18:30 in Kyoto.
   Upload a door with: bash door.sh NN. A button stays greyed out
   ("Uploading soon") until that file has been uploaded, so a missing file never breaks. */

const SITE = {
  opensAt: "10:30",            // Gliwice time (CET)
  buycoffee: "https://buycoffee.to/szebastian",   // leave empty to hide the coffee buttons
  threads: "",                 // e.g. "https://www.threads.com/@yourname" · used on the vote doors
  poll: "",                   // the vote counter URL from Google Apps Script · empty = vote on Threads instead
  hueTest: "https://szebastian31.github.io/hue-test/",
  covers: "1798109590"                  // covers.sh updates this by itself
};

// [button, slot file, description]
const WP  = ["Wallpapers", "wallpapers.zip", "Aurora, Fluted Glass and Frost · phone, tablet and desktop"];
const PAL = ["Palette files", "palette.zip", "Procreate .swatches + Adobe .ase + HEX list"];   // made by the page, no upload
const VIL = [["Line art to colour in", "village-lineart.pdf", "A4 · print at 105%"]];
const PW  = [WP, PAL];

const DOORS = [
 {d:1,  kind:"Calendar", title:"December Calendar", sub:"Four styles: Ukiyo-e, Bauhaus, Cute and Illustrated · Lilac Dawn palette", pal:["#F6F1F0","#E3D3DA","#B3A6C4","#6E6A8E","#2E3048"],
  files:[["December 2026 calendar","calendar.zip","Lock-screen calendar in 4 styles"],WP,PAL]},
 {d:2,  kind:"Painted Words", title:"Deck the Halls", sub:"Bruegel, Hunters in the Snow, 1565", pal:["#E3D9BF","#A39979","#5E6B52","#7B480F","#161715"], files:PW},
 {d:3,  kind:"Paper Village", title:"Gingerbread Cottage", sub:"House 1 of 8", pal:["#FAF1E4","#EBCB9F","#C98A4B","#8A5129","#4A2E1C"], files:[...VIL,...PW]},
 {d:4,  kind:"Font Pairings", title:"Font pairings I", sub:"Champagne Toast · Christmas Market · Velvet Ribbon", pal:["#F6F3EC","#E2D6BE","#C7B07A","#8C8C8F","#2F3036"], files:PW,
  links:[["Birds of Paradise","https://www.dafont.com/birds-of-paradise.font","★ personal use free"],["Brice Bold Condensed","https://www.behance.net/gallery/91092987/Brice-Font-Family","★ personal use free"],
         ["Abril Fatface","https://fonts.google.com/specimen/Abril+Fatface","Free"],["Work Sans","https://fonts.google.com/specimen/Work+Sans","Free"],
         ["Kage","https://www.dafont.com/kage.font","★ personal use free"],["Nickainley","https://www.fontsquirrel.com/fonts/nickainley","Free"]]},
 {d:5,  kind:"Painted Words", title:"Jingle Bells", sub:"Wierusz-Kowalski, Kulig", pal:["#AEADA1","#989FA6","#78613F","#432C1B","#241F19"], files:PW},
 {d:6,  kind:"Paper Village", title:"Santa's Workshop", sub:"Building 2 of 8 · Happy Mikołajki", pal:["#B0262E","#F3E9DA","#1F4A3B","#D4A84F","#3B2A24"], files:[...VIL,...PW]},
 {d:7,  kind:"Texture Pack", title:"Winter Woods", sub:"Birch Bark · Pine Branches · Frost · Snowflakes", pal:["#F6F7F4","#EEEAE1","#D3E1E9","#A9C2D2","#A9B39A","#6F8FA5","#3B7155","#1C3A2C","#1B2940","#262423"],
  files:[["Texture pack","textures.zip","Seamless PNGs at 4000 + 2000 px · Procreate grains"],...PW]},
 {d:8,  kind:"Paper Village", title:"The Sugarplum Bakery", sub:"Building 3 of 8", pal:["#F7EAF1","#E3BCD3","#B47CA6","#6A3E66","#F3DDB3"], files:[...VIL,...PW]},
 {d:9,  kind:"Painted Words", title:"In the Bleak Midwinter", sub:"Monet, The Magpie, 1868–1869", pal:["#CFD3CE","#A9B1B4","#93A0B3","#646863","#393A3C"], files:PW},
 {d:10, kind:"Paper Village", title:"Snowy Log Cabin", sub:"Building 4 of 8", pal:["#F3F1EC","#CBB89D","#6F8F7E","#7D5C42","#3F2E24"], files:[...VIL,...PW]},
 {d:11, kind:"Font Pairings", title:"Font pairings II", sub:"Gilded Ornament · Vintage Postcard · Midnight Mass", pal:["#FAF8F4","#E6E9EE","#B7C2CF","#41536A","#1B2433"], files:PW,
  links:[["Mick Caster","https://befonts.com/mick-caster-serif-font.html","★ personal use free"],["Railey","https://www.dafont.com/railey.font","★ personal use free"],
         ["Carlsons Slab","https://befonts.com/carlsons-font.html","★ personal use free"],["Minna Drop","https://fontesk.com/minna-drop-font/","Free"],
         ["Cinzel Decorative","https://fonts.google.com/specimen/Cinzel+Decorative","Free"],["Fraunces","https://fonts.google.com/specimen/Fraunces","Free"]]},
 {d:12, kind:"Paper Village", title:"The Reindeer Stable", sub:"Building 5 of 8", pal:["#F1E8D5","#D9BE85","#8DA399","#A27A50","#5C4331"], files:[...VIL,...PW]},
 {d:13, kind:"Texture Pack", title:"Fireside Luxe", sub:"Chunky Knit · Wool Tartan · Faux Fur · Tinsel", pal:["#F2E8D9","#E3C98F","#B8BEC6","#C99A3E","#7D6A57","#A3333A","#1F4436","#6E1E25","#1C2740","#1A0E0C"],
  files:[["Texture pack","textures.zip","Seamless PNGs at 4000 + 2000 px · Procreate grains"],...PW]},
 {d:14, kind:"Paper Village", title:"The Sleepy Reindeer Inn", sub:"Building 6 of 8", pal:["#F4E3C1","#E7B565","#6B7F5E","#3D4F66","#1E2A3A"], files:[...VIL,...PW]},
 {d:15, kind:"Colour of 2027", title:"Home Alone", sub:"Vote 1 · twelve colours", poll:"r1", vote:"Comment the numbers of your two favourites under today's Threads post.", pal:["#E5E1DA","#BCA68D","#69595D","#922D2D","#28473D","#572A26"], files:PW},
 {d:16, kind:"Painted Words", title:"Good King Wenceslas", sub:"Avercamp, Winter Landscape with Ice Skaters, c. 1608", pal:["#DBD6BB","#836E48","#515D4B","#434030","#25221A"], files:PW},
 {d:17, kind:"Paper Village", title:"The Midnight Clock Tower", sub:"Building 7 of 8", pal:["#F1E9DA","#C9A04E","#7D6A94","#3E2B4F","#1C1426"], files:[...VIL,...PW]},
 {d:18, kind:"Colour of 2027", title:"Toffee & Tweed", sub:"Vote 2 · seven left", poll:"r2", vote:"Comment the number of your one favourite under today's Threads post.", pal:["#B69F8F","#AE8279","#4D636C","#5B4228","#772416","#2B2B1E"], files:PW},
 {d:19, kind:"Painted Words", title:"Silent Night", sub:"Friedrich, Winter Landscape with Church, 1811", pal:["#E1E0D2","#B29A76","#647273","#304242","#1E1F11"], files:PW},
 {d:20, kind:"Paper Village", title:"Village Friends", sub:"Part 8 of 8 · the friends who live in the village", pal:["#F7F4EE","#E3B04B","#6E8FAF","#2E5E4E","#C9302C"], files:[...VIL,...PW]},
 {d:21, kind:"Colour of 2027", title:"Longest Night", sub:"The final vote · three finalists", poll:"r3", vote:"Vote in the poll in the first reply to today's Threads post. It's open for 24 hours.", pal:["#F2E6B8","#C9D3E8","#3B4F7A","#1C2B4A","#0B1426"], files:PW},
 {d:22, kind:"Printables", title:"Noël Atelier", sub:"Six wrapping papers, one family", pal:["#F3EAD7","#E6B3A6","#D9BE86","#8FA897","#9C2F38","#1E4436","#1F2840"],
  files:[["Wrapping papers","wrapping-paper.zip","6 papers · A4 + A3 vector PDF · SVG + PNG tiles"],...PW]},
 {d:23, kind:"Printables", title:"Gift Tags", sub:"Kraft & Ribbon · eight tags to match the wrapping paper", pal:["#F4EBDD","#C9A77C","#B8893A","#7D8F69","#9C2F38","#6B4F36","#1E4436","#2B2A33"], files:[["Gift tags","gift-tags.pdf","One A4 sheet · 8 tags · 300 dpi"],...PW]},
 {d:24, kind:"Painted Words", title:"O Holy Night", sub:"Correggio, Holy Night, c. 1528–1530", pal:["#DBB161","#B57533","#68592F","#853514","#643614"], files:PW},
 {d:25, kind:"Hue Test", title:"Hue Test", sub:"Merry Christmas · three colour games, a sketchbook and the Sugared Rose palette", play:true, pal:["#D89C8C","#DC8282","#B28F87","#5B7884","#705250","#4F4859"], files:PW},
 {d:26, kind:"Colour of 2027", title:"Lavender Oil", sub:"Your Colour of 2027 · five wallpapers for every screen and the 7-colour palette", pal:["#2A2233","#5B4C72","#B3A5C4","#DDD4E8","#F4EFE7","#8C9880","#B8995F"],
  files:[["iPhone 18 Pro","wp26-iphone18pro.zip","5 wallpapers · 1206 × 2622",1],["iPhone 18 Pro Max","wp26-iphone18promax.zip","5 wallpapers · 1320 × 2868",1],
         ["iPhone Duo · open","wp26-duo-inner.zip","5 wallpapers · 2670 × 1878",1],["iPhone Duo · closed","wp26-duo-outer.zip","5 wallpapers · 1398 × 2034",1],
         ["OPPO Find X10 Pro Max","wp26-oppo.zip","5 wallpapers · 1272 × 2772",1],["Other Android phones","wp26-android.zip","5 wallpapers · 1080 × 2400",1],
         ["Desktop · 4K","wp26-desktop.zip","5 wallpapers · 3840 × 2160",1],PAL]}
];
