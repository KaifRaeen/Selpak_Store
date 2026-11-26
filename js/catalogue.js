const pngImages = new Set([7, 14, 37, 46, 48, 50]);
const imagePath = (number) => `assets/catalogue/img-${String(number).padStart(3, "0")}.${pngImages.has(number) ? "png" : "jpg"}`;

// Source of truth: the supplied Selpak Product Catalogue 2026 PDF.
// Null MRP values mean the catalogue did not list a consumer price.
const rows = [
  ["toilet-plain-4", "Selpak Toilet Roll 4 Rolls/Pack", "Toilet paper", 360, 12, "8690530204492", [], 1, 6],
  ["toilet-plain-8", "Selpak Toilet Roll 8 Rolls/Pack", "Toilet paper", 710, 6, "8690530204515", [], 1, 7],
  ["toilet-plain-12", "Selpak Toilet Roll 12 Rolls/Pack", "Toilet paper", 1040, 4, "8690530204508", [], 1, 9],
  ["toilet-plain-16", "Selpak Toilet Roll 16 Rolls/Pack", "Toilet paper", 1370, 3, "8690530134546", [], 1, 10],
  ["toilet-plain-24", "Selpak Toilet Roll 24 Rolls/Pack", "Toilet paper", 2000, 3, "8690530204478", [], 1, 11],
  ["toilet-plain-7plus2", "Selpak Toilet Roll 7+2 Rolls/Pack", "Toilet paper", 625, 8, "8690530015920", [], 1, 12],
  ["toilet-plain-14plus4", "Selpak Toilet Roll 14+4 Rolls/Pack", "Toilet paper", 1250, 4, "8690530184466", [], 1, 13],
  ["toilet-plain-32plus8", "Selpak Toilet Roll 32+8 Rolls/Pack", "Toilet paper", 2650, 3, "8690530059474", [], 1, 14],

  ["toilet-powder-4", "Selpak Toilet Roll 4 Rolls/Pack Powder Scented", "Toilet paper", 380, 12, "8690530065482", [], 2, 21],
  ["toilet-powder-8", "Selpak Toilet Roll 8 Rolls/Pack Powder Scented", "Toilet paper", 740, 6, "8690530044517", [], 2, 22],
  ["toilet-extra-perfumed-4", "Selpak Extra Perfumed Toilet Roll 4 Rolls/Pack", "Toilet paper", 380, 12, "8690530046573", [], 2, 23],
  ["toilet-deluxe-4", "Selpak Toilet Roll 4 Rolls/Pack Deluxe", "Toilet paper", 360, 12, "8690530028975", [], 2, 24],
  ["toilet-comfort-4", "Selpak Comfort Toilet Roll 4 Rolls/Pack", "Toilet paper", 300, 12, "8690530802117", [], 2, 25],
  ["toilet-comfort-12", "Selpak Comfort Toilet Roll 12 Rolls/Pack", "Toilet paper", 850, 4, "8690530999053", [], 2, 26],
  ["toilet-4ply-16", "Selpak Toilet Roll 4Ply 16 Rolls/Pack", "Toilet paper", 1635, 3, "8690530073210", [], 2, 27],

  ["kitchen-2", "Selpak KT 2 Rolls/Pack", "Kitchen roll", 285, 12, "8690530015029", [], 3, 33],
  ["kitchen-4", "Selpak KT 4 Rolls/Pack", "Kitchen roll", 560, 6, "8690530015012", [], 3, 34],
  ["kitchen-6", "Selpak KT 6 Rolls/Pack", "Kitchen roll", 810, 4, "8690530015043", [], 3, 35],
  ["kitchen-3-promo", "Selpak KT 3 Rolls/Pack - Promo", "Kitchen roll", 345, 8, "8690530018242", [], 3, 36],
  ["kitchen-3plus1-promo", "Selpak KT 3+1 Rolls/Pack - Promo", "Kitchen roll", 435, 6, "8690530012356", [], 3, 37],
  ["kitchen-8-deluxe", "Selpak KT 8 Rolls/Pack - Deluxe", "Kitchen roll", 1100, 3, "8690530044807", [], 3, 39],
  ["kitchen-3-calorie-absorb", "Selpak KT 3 Rolls/Pack Calorie Absorb", "Kitchen roll", 450, 12, "8690530274297", [], 3, 40],

  ["facial-maxi-100", "Selpak FT Maxi 100 Sheets/Box", "Facial tissue", 250, 15, "8690530036727", [], 4, 52],
  ["facial-boutique-48", "Selpak FT Boutique 48 Sheets/Box", "Facial tissue", 145, 20, "8690530212220", [], 4, 48],
  ["facial-standard-50", "Selpak FT Standard 50 Sheets/Box", "Facial tissue", 140, 24, "8690530036697", [], 4, 46],
  ["facial-mini-70", "Selpak FT Mini 70 Sheets/Box", "Facial tissue", 175, 24, "8690530454781", [], 4, 50],
  ["facial-soft-pack-200", "Selpak FT Soft Pack 200 Pulls", "Facial tissue", 230, 20, "8690530035751", [], 4, 64],

  ["hanky-classic", "Selpak Hanky Classic", "Hanky", 280, 30, "8690530151338", [], 5, 70],
  ["hanky-flower", "Selpak Hanky Flower Scented", "Hanky", 280, 30, "8690530151352", [], 5, 72],
  ["hanky-lotion", "Selpak Hanky Lotion Scented", "Hanky", 280, 30, "8690530161320", [], 5, 74],
  ["hanky-menthol", "Selpak Hanky Menthol Scented", "Hanky", 280, 30, "8690530151345", [], 5, 76],

  ["wipes-organic-cotton-100", "Selpak Organic Cotton Extract Wet Wipes 100's", "Wet wipes", 320, 12, "8690530063914", [], 6, 83],
  ["wipes-antibacterial-15x3", "Selpak Anti-Bacterial Wet Wipes 15's x 3", "Wet wipes", 315, 24, "8690530068254", [], 6, 84],
  ["wipes-classic-15x3", "Selpak Classic Wet Wipes 15's x 3", "Wet wipes", 315, 24, "8690530068193", [], 6, 85],
  ["wipes-wet-toilet", "Selpak Wet Toilet Wipes", "Wet wipes", 315, 24, "8690530012233", [], 6, 86],

  ["napkin-deluxe-printed-20", "Selpak Deluxe Printed Napkin 20 Sheets/Pack", "Napkins", 110, 20, "8690530029330", [], 7, 92],
  ["napkin-luncheon-75", "Selpak Luncheon Napkin 75 Sheets/Pack", "Napkins", 225, 24, "8690530016514", [], 7, 93],
  ["napkin-cocktail-50", "Selpak Cocktail Napkin 50 Sheets/Pack", "Napkins", 100, 24, "8690530118263", [], 7, 94],
  ["napkin-luncheon-100", "Selpak Luncheon Napkin 100 Sheets/Pack", "Napkins", 320, 24, "8690530118232", [], 7, 95],
  ["napkin-dinner-50", "Selpak Dinner Napkin 50 Sheets/Pack", "Napkins", 250, 20, "8690530118256", [], 7, 96],

  ["pro-towel-hrt-70m-6", "Selpak Pro Dispenser Towel HRT 70M Pack of 6", "Professional paper towels", null, null, null, [["Roll length", "70 m"], ["Ply", "2"], ["Sheet width", "21 cm"]], 8, 102],
  ["pro-towel-hrt-135m-6", "Selpak Pro Dispenser Towel HRT 135 M Pack of 6", "Professional paper towels", null, null, null, [["Roll length", "135 m"], ["Ply", "2"], ["Sheet width", "21 cm"]], 8, 105],
  ["pro-towel-centre-feed-dispenser", "Selpak Pro Centre Feed HRT Towel Dispenser", "Professional paper towels", null, null, null, [["Width", "19 cm"], ["Height", "30 cm"], ["Depth", "17 cm"]], 8, 103],
  ["pro-towel-140m-9", "Selpak Pro Centre Feed HRT Towel 140M Pack of 9", "Professional paper towels", null, null, null, [["Roll length", "140 m"], ["Ply", "1"], ["Sheet width", "21 cm"]], 8, 106],
  ["pro-towel-handy-dispenser", "Selpak Pro Centre Feed HRT Towel Handy Dispenser", "Professional paper towels", null, null, null, [["Diameter", "18 cm"], ["Length", "23.5 cm"], ["Weight", "760 gms"]], 8, 107],
  ["pro-v-fold-towel", "Selpak Professional V Fold Towel", "Professional paper towels", null, 15, "8690530066021", [["Size", "21 × 21.5 cm"]], 8, 110],
  ["pro-z-fold-dispenser", "Selpak Pro Z Fold Towel Dispenser", "Professional paper towels", null, null, null, [["Width", "32 cm"], ["Height", "35 cm"], ["Depth", "13 cm"]], 8, 108],
  ["pro-z-fold-towel", "Selpak Professional Z Fold Towel", "Professional paper towels", null, 12, "8690530279858", [["Size", "21.5 × 24 cm"]], 8, 111],

  ["pro-centre-feed-toilet-dispenser", "Selpak Pro Centre Feed Toilet Paper Dispenser", "Professional toilet paper", null, null, null, [["Width", "21.5 cm"], ["Height", "22 cm"], ["Depth", "15.8 cm"]], 9, 115],
  ["pro-centre-feed-toilet-70m-12", "Selpak Pro Centre Feed Toilet Paper 70M 12 Rolls", "Professional toilet paper", null, null, null, [["Roll length", "70 m"], ["Ply", "2"], ["Sheet size", "11.8 × 22 cm"]], 9, 114],
  ["pro-jrt-toilet-dispenser", "Selpak Pro JRT Toilet Paper Dispenser", "Professional toilet paper", null, null, null, [["Width", "25.5 cm"], ["Height", "23.7 cm"], ["Depth", "13.2 cm"]], 9, 117],
  ["pro-jrt-toilet-85m-12", "Selpak Pro JRT Toilet Paper 85M 12 Rolls per Pack", "Professional toilet paper", null, null, null, [["Roll length", "85 m"], ["Ply", "2"], ["Sheet size", "9.7 × 17 cm"]], 9, 119],

  ["pro-domi-napkin-dispenser", "Selpak Pro Domi Napkin Dispenser", "Professional napkins", null, null, null, [["Width", "12.5 cm"], ["Height", "16.5 cm"], ["Depth", "12.5 cm"]], 10, 122],
  ["pro-domi-napkin-250", "Selpak Pro Domi Napkin Dispenser Napkin 1 Ply 250's", "Professional napkins", null, null, null, [["Sheet length", "24 cm"], ["Sheet width", "26.5 cm"], ["Ply", "1"]], 10, 127],
  ["pro-v-fold-napkin-dispenser", "Selpak Pro V Fold Napkin Dispenser", "Professional napkins", null, null, null, [["Width", "11 cm"], ["Height", "12 cm"], ["Depth", "11 cm"]], 10, 124],
  ["pro-v-fold-napkin-250", "Selpak Pro V Fold Napkin 1 Ply 250's Pack", "Professional napkins", null, null, null, [["Sheet length", "21 cm"], ["Sheet width", "21 cm"], ["Ply", "1"]], 10, 128],
];

window.SELPAK_PRODUCTS = rows.map(([id, name, category, mrp, caseQuantity, barcode, specifications, cataloguePage, imageNumber]) => ({
  id,
  name,
  category,
  mrp,
  caseQuantity,
  barcode,
  specifications,
  cataloguePage,
  image: imagePath(imageNumber),
}));

window.SELPAK_CATEGORIES = [
  "Toilet paper",
  "Kitchen roll",
  "Facial tissue",
  "Hanky",
  "Wet wipes",
  "Napkins",
  "Professional paper towels",
  "Professional toilet paper",
  "Professional napkins",
];
