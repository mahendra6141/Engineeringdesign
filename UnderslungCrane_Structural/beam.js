
// ==========================================
// BEAM LIBRARY
// IS 808 TABLE 1 - MB / WB SECTIONS
// ==========================================


// 1. BEAM SECTION DATA

window.BEAM_SECTIONS = [
    {"series":"MB","name":"MB 100","weight":8.9,"area":11.4,"depth":100,"width":50,"web":4.7,"flange":7,"r1":9,"r2":4.5,"slope":8,"izz":183,"iyy":12.9,"zzz":36.6},
    {"series":"MB","name":"MB 125","weight":13.3,"area":17,"depth":125,"width":70,"web":5,"flange":8,"r1":9,"r2":4.5,"slope":8,"izz":445,"iyy":38.5,"zzz":71.2},
    {"series":"MB","name":"MB 150","weight":15,"area":19.1,"depth":150,"width":75,"web":5,"flange":8,"r1":9,"r2":4.5,"slope":8,"izz":718,"iyy":46.8,"zzz":95.7},
    {"series":"MB","name":"MB 175","weight":19.6,"area":25,"depth":175,"width":85,"web":5.8,"flange":9,"r1":10,"r2":5,"slope":8,"izz":1260,"iyy":76.7,"zzz":144.0},
    {"series":"MB","name":"MB 200","weight":24.2,"area":30.8,"depth":200,"width":100,"web":5.7,"flange":10,"r1":11,"r2":5.5,"slope":8,"izz":2120,"iyy":137,"zzz":212.0},
    {"series":"MB","name":"MB 225","weight":31.1,"area":39.7,"depth":225,"width":110,"web":6.5,"flange":11.8,"r1":12,"r2":6,"slope":8,"izz":3440,"iyy":218,"zzz":306.0},
    {"series":"MB","name":"MB 250","weight":37.3,"area":47.5,"depth":250,"width":125,"web":6.9,"flange":12.5,"r1":13,"r2":6.5,"slope":8,"izz":5130,"iyy":335,"zzz":410.0},
    {"series":"MB","name":"MB 300","weight":46,"area":58.6,"depth":300,"width":140,"web":7.7,"flange":13.1,"r1":14,"r2":7,"slope":8,"izz":8990,"iyy":486,"zzz":599.0},
    {"series":"MB","name":"MB 350","weight":52.4,"area":66.7,"depth":350,"width":140,"web":8.1,"flange":14.2,"r1":14,"r2":7,"slope":8,"izz":13600,"iyy":538,"zzz":777.0},
    {"series":"MB","name":"MB 400","weight":61.5,"area":78.4,"depth":400,"width":140,"web":8.9,"flange":16,"r1":14,"r2":7,"slope":8,"izz":20500,"iyy":622,"zzz":1020.0},
    {"series":"MB","name":"MB 450","weight":72.4,"area":92.2,"depth":450,"width":150,"web":9.4,"flange":17.4,"r1":15,"r2":7.5,"slope":8,"izz":30400,"iyy":834,"zzz":1350.0},
    {"series":"MB","name":"MB 500","weight":86.9,"area":111,"depth":500,"width":180,"web":10.2,"flange":17.2,"r1":17,"r2":8.5,"slope":8,"izz":45200,"iyy":1370,"zzz":1810.0},
    {"series":"MB","name":"MB 550","weight":104,"area":132,"depth":550,"width":190,"web":11.2,"flange":19.3,"r1":18,"r2":9,"slope":8,"izz":64900,"iyy":1830,"zzz":2360.0},
    {"series":"MB","name":"MB 600","weight":123,"area":156,"depth":600,"width":210,"web":12,"flange":20.3,"r1":20,"r2":10,"slope":8,"izz":91800,"iyy":2650,"zzz":3060.0},
    {"series":"WB","name":"WB 150","weight":17,"area":21.7,"depth":150,"width":100,"web":5.4,"flange":7,"r1":8,"r2":4,"slope":6,"izz":839,"iyy":94.8,"zzz":112.0},
    {"series":"WB","name":"WB 175","weight":22.1,"area":28.1,"depth":175,"width":125,"web":5.8,"flange":7.4,"r1":8,"r2":4,"slope":6,"izz":1510,"iyy":189,"zzz":173.0},
    {"series":"WB","name":"WB 200","weight":28.8,"area":36.7,"depth":200,"width":140,"web":6.1,"flange":9,"r1":9,"r2":4.5,"slope":6,"izz":2620,"iyy":329,"zzz":262.0},
    {"series":"WB","name":"WB 200*","weight":52,"area":66.5,"depth":203,"width":152,"web":8.9,"flange":16.5,"r1":15.5,"r2":7.6,"slope":8,"izz":4790,"iyy":814,"zzz":472.0},
    {"series":"WB","name":"WB 225","weight":33.9,"area":43.2,"depth":225,"width":150,"web":6.4,"flange":9.9,"r1":9,"r2":4.5,"slope":6,"izz":3920,"iyy":449,"zzz":348.0},
    {"series":"WB","name":"WB 250","weight":40.9,"area":52,"depth":250,"width":200,"web":6.7,"flange":9,"r1":10,"r2":5,"slope":6,"izz":5940,"iyy":858,"zzz":475.0},
    {"series":"WB","name":"WB 300","weight":48.1,"area":61.3,"depth":300,"width":200,"web":7.4,"flange":10,"r1":11,"r2":5.5,"slope":6,"izz":9820,"iyy":990,"zzz":655.0},
    {"series":"WB","name":"WB 350","weight":56.9,"area":72.5,"depth":350,"width":200,"web":8,"flange":11.4,"r1":12,"r2":6,"slope":6,"izz":15500,"iyy":1180,"zzz":886.0},
    {"series":"WB","name":"WB 400","weight":66.7,"area":85,"depth":400,"width":200,"web":8.6,"flange":13,"r1":13,"r2":6.5,"slope":6,"izz":23400,"iyy":1390,"zzz":1170.0},
    {"series":"WB","name":"WB 450","weight":79.4,"area":101,"depth":450,"width":200,"web":9.2,"flange":15.4,"r1":15,"r2":7,"slope":6,"izz":35100,"iyy":1710,"zzz":1560.0},
    {"series":"WB","name":"WB 500","weight":95.2,"area":121,"depth":500,"width":250,"web":9.9,"flange":14.7,"r1":15,"r2":7.5,"slope":6,"izz":52300,"iyy":2990,"zzz":2090.0},
    {"series":"WB","name":"WB 550","weight":112,"area":143,"depth":550,"width":250,"web":10.5,"flange":17.6,"r1":16,"r2":8,"slope":6,"izz":74900,"iyy":3740,"zzz":2720.0},
    {"series":"WB","name":"WB 600","weight":134,"area":170,"depth":600,"width":250,"web":11.2,"flange":21.3,"r1":17,"r2":8.5,"slope":6,"izz":106000,"iyy":4700,"zzz":3530.0},
    {"series":"WB","name":"WB 600","weight":145,"area":185,"depth":600,"width":250,"web":11.8,"flange":23.6,"r1":18,"r2":9,"slope":6,"izz":116000,"iyy":5300,"zzz":3870.0},    // NPB - Narrow Parallel Flange Beams
    {"series":"NPB","name":"NPB 100 X 55 X 8.10","weight":8.10,"area":10.3,"depth":100,"width":55,"web":4.1,"flange":5.7,"r1":7,"r2":0,"slope":0,"izz":171,"iyy":15.9,"zzz":34.2},
    {"series":"NPB","name":"NPB 120 X 60 X 10.37","weight":10.37,"area":13.2,"depth":120,"width":64,"web":4.4,"flange":6.3,"r1":7,"r2":0,"slope":0,"izz":317,"iyy":27.6,"zzz":52.9},
    {"series":"NPB","name":"NPB 140 X 70 X 12.89","weight":12.89,"area":16.4,"depth":140,"width":73,"web":4.7,"flange":6.9,"r1":7,"r2":0,"slope":0,"izz":541,"iyy":44.9,"zzz":77.3},
    {"series":"NPB","name":"NPB 160 X 80 X 15.77","weight":15.77,"area":20.0,"depth":160,"width":82,"web":5.0,"flange":7.4,"r1":9,"r2":0,"slope":0,"izz":869,"iyy":68.3,"zzz":108},
    {"series":"NPB","name":"NPB 180 X 90 X 15.37","weight":15.37,"area":19.5,"depth":177,"width":91,"web":4.3,"flange":6.5,"r1":9,"r2":0,"slope":0,"izz":1060,"iyy":81.8,"zzz":120},
    {"series":"NPB","name":"NPB 180 X 90 X 18.80","weight":18.80,"area":23.9,"depth":180,"width":91,"web":5.3,"flange":8.0,"r1":9,"r2":0,"slope":0,"izz":1310,"iyy":100,"zzz":146},
    {"series":"NPB","name":"NPB 180 X 90 X 21.27","weight":21.27,"area":27.0,"depth":182,"width":92,"web":6.0,"flange":9.0,"r1":9,"r2":0,"slope":0,"izz":1500,"iyy":117,"zzz":165},
    {"series":"NPB","name":"NPB 200 X 100 X 18.43","weight":18.43,"area":23.4,"depth":197,"width":100,"web":4.5,"flange":7.0,"r1":12,"r2":0,"slope":0,"izz":1590,"iyy":117,"zzz":161},
    {"series":"NPB","name":"NPB 200 X 100 X 22.36","weight":22.36,"area":28.4,"depth":200,"width":100,"web":5.6,"flange":8.5,"r1":12,"r2":0,"slope":0,"izz":1940,"iyy":142,"zzz":194},
    {"series":"NPB","name":"NPB 200 X 100 X 25.09","weight":25.09,"area":31.9,"depth":202,"width":102,"web":6.2,"flange":9.5,"r1":12,"r2":0,"slope":0,"izz":2210,"iyy":168,"zzz":218},
   // NPB - Continued
    {"series":"NPB","name":"NPB 200 X 130 X 27.37","weight":27.37,"area":34.8,"depth":207,"width":133,"web":5.8,"flange":8.5,"r1":12,"r2":0,"slope":0,"izz":2660,"iyy":334,"zzz":257},
    {"series":"NPB","name":"NPB 200 X 130 X 31.56","weight":31.56,"area":40.1,"depth":210,"width":134,"web":6.4,"flange":10,"r1":12,"r2":0,"slope":0,"izz":3150,"iyy":401,"zzz":300},
    {"series":"NPB","name":"NPB 200 X 150 X 30.46","weight":30.46,"area":38.7,"depth":194,"width":150,"web":6.0,"flange":9.0,"r1":12,"r2":0,"slope":0,"izz":2670,"iyy":507,"zzz":275},
    {"series":"NPB","name":"NPB 200 X 165 X 35.69","weight":35.69,"area":45.4,"depth":201,"width":165,"web":6.2,"flange":10,"r1":12,"r2":0,"slope":0,"izz":3410,"iyy":749,"zzz":339},
    {"series":"NPB","name":"NPB 200 X 165 X 42.48","weight":42.48,"area":54.1,"depth":205,"width":166,"web":7.2,"flange":12,"r1":12,"r2":0,"slope":0,"izz":4160,"iyy":915,"zzz":406},
    {"series":"NPB","name":"NPB 200 X 165 X 48.00","weight":48.00,"area":61.1,"depth":210,"width":166,"web":6.5,"flange":14.5,"r1":12,"r2":0,"slope":0,"izz":5020,"iyy":1100,"zzz":478},
    {"series":"NPB","name":"NPB 220 X 110 X 22.18","weight":22.18,"area":28.2,"depth":217,"width":110,"web":5.0,"flange":7.7,"r1":12,"r2":0,"slope":0,"izz":2310,"iyy":171,"zzz":213},
    {"series":"NPB","name":"NPB 220 X 110 X 26.20","weight":26.20,"area":33.3,"depth":220,"width":110,"web":5.9,"flange":9.2,"r1":12,"r2":0,"slope":0,"izz":2770,"iyy":204,"zzz":251},
    {"series":"NPB","name":"NPB 220 X 110 X 29.35","weight":29.35,"area":37.3,"depth":222,"width":112,"web":6.6,"flange":10.2,"r1":12,"r2":0,"slope":0,"izz":3130,"iyy":239,"zzz":282},
    {"series":"NPB","name":"NPB 240 X 120 X 26.15","weight":26.15,"area":33.3,"depth":237,"width":120,"web":5.2,"flange":8.3,"r1":15,"r2":0,"slope":0,"izz":3290,"iyy":240,"zzz":277},
    {"series":"NPB","name":"NPB 240 X 120 X 30.71","weight":30.71,"area":39.1,"depth":240,"width":120,"web":6.2,"flange":9.8,"r1":15,"r2":0,"slope":0,"izz":3890,"iyy":283,"zzz":324},
    {"series":"NPB","name":"NPB 240 X 120 X 34.32","weight":34.32,"area":43.7,"depth":242,"width":122,"web":7.0,"flange":10.8,"r1":15,"r2":0,"slope":0,"izz":4360,"iyy":328,"zzz":361},
    {"series":"NPB","name":"NPB 250 X 125 X 30.11","weight":30.11,"area":38.3,"depth":250,"width":125,"web":6.0,"flange":9.0,"r1":15,"r2":0,"slope":0,"izz":4130,"iyy":294,"zzz":331},
    {"series":"NPB","name":"NPB 250 X 150 X 34.08","weight":34.08,"area":43.4,"depth":258,"width":146,"web":6.1,"flange":9.2,"r1":15,"r2":0,"slope":0,"izz":5120,"iyy":478,"zzz":396},
    {"series":"NPB","name":"NPB 250 X 150 X 39.78","weight":39.78,"area":50.6,"depth":262,"width":147,"web":6.6,"flange":11.2,"r1":15,"r2":0,"slope":0,"izz":6200,"iyy":594,"zzz":473},
    {"series":"NPB","name":"NPB 250 X 150 X 46.48","weight":46.48,"area":59.2,"depth":266,"width":148,"web":7.6,"flange":13.2,"r1":15,"r2":0,"slope":0,"izz":7380,"iyy":715,"zzz":554},
    {"series":"NPB","name":"NPB 250 X 175 X 43.94","weight":43.94,"area":55.9,"depth":244,"width":175,"web":7.0,"flange":11.0,"r1":15,"r2":0,"slope":0,"izz":6090,"iyy":984,"zzz":499},
    {"series":"NPB","name":"NPB 270 X 135 X 30.73","weight":30.73,"area":39.1,"depth":267,"width":135,"web":5.5,"flange":8.7,"r1":15,"r2":0,"slope":0,"izz":4910,"iyy":357,"zzz":368},
    {"series":"NPB","name":"NPB 270 X 135 X 36.07","weight":36.07,"area":45.9,"depth":270,"width":135,"web":6.6,"flange":10.2,"r1":15,"r2":0,"slope":0,"izz":5780,"iyy":419,"zzz":428},
    {"series":"NPB","name":"NPB 270 X 135 X 42.26","weight":42.26,"area":53.8,"depth":274,"width":136,"web":7.5,"flange":12.2,"r1":15,"r2":0,"slope":0,"izz":6940,"iyy":513,"zzz":507},
    {"series":"NPB","name":"NPB 300 X 150 X 36.53","weight":36.53,"area":46.5,"depth":297,"width":150,"web":6.1,"flange":9.2,"r1":15,"r2":0,"slope":0,"izz":7170,"iyy":518,"zzz":483},
    {"series":"NPB","name":"NPB 300 X 150 X 42.24","weight":42.24,"area":53.8,"depth":300,"width":150,"web":7.1,"flange":10.7,"r1":15,"r2":0,"slope":0,"izz":8350,"iyy":603,"zzz":557},
    {"series":"NPB","name":"NPB 300 X 150 X 49.32","weight":49.32,"area":62.8,"depth":304,"width":152,"web":8.0,"flange":12.7,"r1":15,"r2":0,"slope":0,"izz":9990,"iyy":745,"zzz":657},
    {"series":"NPB","name":"NPB 300 X 165 X 39.88","weight":39.88,"area":50.7,"depth":310,"width":165,"web":5.8,"flange":9.7,"r1":15,"r2":0,"slope":0,"izz":8790,"iyy":727,"zzz":567},
    {"series":"NPB","name":"NPB 300 X 165 X 45.76","weight":45.76,"area":58.2,"depth":313,"width":166,"web":6.6,"flange":11.2,"r1":15,"r2":0,"slope":0,"izz":10200,"iyy":855,"zzz":652},
    {"series":"NPB","name":"NPB 300 X 165 X 53.46","weight":53.46,"area":68.1,"depth":317,"width":167,"web":7.6,"flange":13.2,"r1":15,"r2":0,"slope":0,"izz":12100,"iyy":1020,"zzz":764},
    {"series":"NPB","name":"NPB 300 X 200 X 59.57","weight":59.57,"area":75.8,"depth":303,"width":203,"web":7.5,"flange":13.1,"r1":15,"r2":0,"slope":0,"izz":12800,"iyy":1820,"zzz":848},
    {"series":"NPB","name":"NPB 300 X 200 X 66.75","weight":66.75,"area":85.0,"depth":306,"width":204,"web":8.5,"flange":14.6,"r1":15,"r2":0,"slope":0,"izz":14500,"iyy":2060,"zzz":948},
    {"series":"NPB","name":"NPB 300 X 200 X 75.37","weight":75.37,"area":96.0,"depth":310,"width":205,"web":9.4,"flange":16.6,"r1":15,"r2":0,"slope":0,"izz":16600,"iyy":2380,"zzz":1070},
    {"series":"NPB","name":"NPB 330 X 160 X 42.97","weight":42.97,"area":54.7,"depth":327,"width":160,"web":6.5,"flange":10.0,"r1":18,"r2":0,"slope":0,"izz":10200,"iyy":685,"zzz":625},
    {"series":"NPB","name":"NPB 330 X 160 X 49.15","weight":49.15,"area":62.6,"depth":330,"width":160,"web":7.5,"flange":11.5,"r1":18,"r2":0,"slope":0,"izz":11700,"iyy":788,"zzz":713},
    {"series":"NPB","name":"NPB 330 X 160 X 57.01","weight":57.01,"area":72.6,"depth":334,"width":162,"web":8.5,"flange":13.5,"r1":18,"r2":0,"slope":0,"izz":13900,"iyy":960,"zzz":832},
    {"series":"NPB","name":"NPB 350 X 170 X 50.22","weight":50.22,"area":63.9,"depth":357.6,"width":170,"web":6.6,"flange":11.5,"r1":18,"r2":0,"slope":0,"izz":14500,"iyy":944,"zzz":811},
    {"series":"NPB","name":"NPB 350 X 170 X 57.10","weight":57.10,"area":72.7,"depth":360,"width":170,"web":8.0,"flange":12.7,"r1":18,"r2":0,"slope":0,"izz":16200,"iyy":1040,"zzz":903},
    {"series":"NPB","name":"NPB 350 X 170 X 66.05","weight":66.05,"area":84.1,"depth":364,"width":172,"web":9.2,"flange":14.7,"r1":18,"r2":0,"slope":0,"izz":19000,"iyy":1250,"zzz":1040},
    {"series":"NPB","name":"NPB 350 X 250 X 79.18","weight":79.18,"area":100,"depth":340,"width":250,"web":9.0,"flange":14.0,"r1":18,"r2":0,"slope":0,"izz":21500,"iyy":3650,"zzz":1260},
    {"series":"NPB","name":"NPB 400 X 180 X 57.38","weight":57.38,"area":73.0,"depth":397,"width":180,"web":7.0,"flange":12.0,"r1":21,"r2":0,"slope":0,"izz":20200,"iyy":1170,"zzz":1020},
    {"series":"NPB","name":"NPB 400 X 180 X 66.31","weight":66.31,"area":84.4,"depth":400,"width":180,"web":8.6,"flange":13.5,"r1":21,"r2":0,"slope":0,"izz":23100,"iyy":1310,"zzz":1150},
    {"series":"NPB","name":"NPB 400 X 180 X 75.67","weight":75.67,"area":96.3,"depth":404,"width":182,"web":9.7,"flange":15.5,"r1":21,"r2":0,"slope":0,"izz":26700,"iyy":1560,"zzz":1320},
    {"series":"NPB","name":"NPB 400 X 200 X 67.28","weight":67.28,"area":85.7,"depth":400,"width":200,"web":8.0,"flange":13.0,"r1":21,"r2":0,"slope":0,"izz":24200,"iyy":1730,"zzz":1210},
    {"series":"NPB","name":"NPB 450 X 190 X 67.16","weight":67.16,"area":85.5,"depth":447,"width":190,"web":7.6,"flange":13.1,"r1":21,"r2":0,"slope":0,"izz":29700,"iyy":1500,"zzz":1330},
    {"series":"NPB","name":"NPB 450 X 190 X 77.58","weight":77.58,"area":98.8,"depth":450,"width":190,"web":9.4,"flange":14.6,"r1":21,"r2":0,"slope":0,"izz":33700,"iyy":1670,"zzz":1490},
    {"series":"NPB","name":"NPB 450 X 190 X 92.37","weight":92.37,"area":117,"depth":456,"width":192,"web":11.0,"flange":17.6,"r1":21,"r2":0,"slope":0,"izz":40900,"iyy":2080,"zzz":1790},
    {"series":"NPB","name":"NPB 500 X 200 X 79.36","weight":79.36,"area":101,"depth":497,"width":200,"web":8.4,"flange":14.5,"r1":21,"r2":0,"slope":0,"izz":42900,"iyy":1930,"zzz":1720},
    {"series":"NPB","name":"NPB 500 X 200 X 90.69","weight":90.69,"area":115,"depth":500,"width":200,"web":10.2,"flange":16.0,"r1":21,"r2":0,"slope":0,"izz":48100,"iyy":2140,"zzz":1920},
    {"series":"NPB","name":"NPB 500 X 200 X 107.32","weight":107.32,"area":136,"depth":506,"width":202,"web":12.0,"flange":19.0,"r1":21,"r2":0,"slope":0,"izz":57700,"iyy":2620,"zzz":2280},
    {"series":"NPB","name":"NPB 550 X 210 X 92.08","weight":92.08,"area":117,"depth":547,"width":210,"web":9.0,"flange":15.7,"r1":24,"r2":0,"slope":0,"izz":59900,"iyy":2430,"zzz":2190},
    {"series":"NPB","name":"NPB 550 X 210 X 105.52","weight":105.52,"area":134,"depth":550,"width":210,"web":11.1,"flange":17.2,"r1":24,"r2":0,"slope":0,"izz":67100,"iyy":2660,"zzz":2440},
    {"series":"NPB","name":"NPB 550 X 210 X 122.52","weight":122.52,"area":156,"depth":556,"width":212,"web":12.7,"flange":20.2,"r1":24,"r2":0,"slope":0,"izz":79100,"iyy":3220,"zzz":2840},
    {"series":"NPB","name":"NPB 600 X 220 X 107.57","weight":107.57,"area":137,"depth":597,"width":220,"web":9.8,"flange":17.5,"r1":24,"r2":0,"slope":0,"izz":82900,"iyy":3110,"zzz":2770},
    {"series":"NPB","name":"NPB 600 X 220 X 122.45","weight":122.45,"area":155,"depth":600,"width":220,"web":12.0,"flange":19.0,"r1":24,"r2":0,"slope":0,"izz":92000,"iyy":3380,"zzz":3060},
    {"series":"NPB","name":"NPB 600 X 220 X 154.47","weight":154.47,"area":196,"depth":610,"width":224,"web":15.0,"flange":24.0,"r1":24,"r2":0,"slope":0,"izz":118000,"iyy":4520,"zzz":3870},
    {"series":"NPB","name":"NPB 700 X 250 X 113.46","weight":113.46,"area":144,"depth":694,"width":250,"web":9.0,"flange":16.0,"r1":24,"r2":0,"slope":0,"izz":118000,"iyy":4170,"zzz":3420},
    {"series":"NPB","name":"NPB 700 X 250 X 128.41","weight":128.41,"area":163,"depth":695,"width":250,"web":11.5,"flange":16.5,"r1":24,"r2":0,"slope":0,"izz":128000,"iyy":4310,"zzz":3680},
    {"series":"NPB","name":"NPB 700 X 250 X 143.42","weight":143.42,"area":182,"depth":700,"width":250,"web":12.5,"flange":19.0,"r1":24,"r2":0,"slope":0,"izz":145000,"iyy":4960,"zzz":4160},
    {"series":"NPB","name":"NPB 700 X 250 X 153.87","weight":153.87,"area":196,"depth":704,"width":250,"web":13.0,"flange":21.0,"r1":24,"r2":0,"slope":0,"izz":159000,"iyy":5480,"zzz":4520},
    {"series":"NPB","name":"NPB 700 X 250 X 171.48","weight":171.48,"area":218,"depth":709,"width":250,"web":14.5,"flange":23.5,"r1":24,"r2":0,"slope":0,"izz":178000,"iyy":6140,"zzz":5030},
    {"series":"NPB","name":"NPB 750 X 270 X 145.29","weight":145.29,"area":185,"depth":750,"width":265,"web":13.2,"flange":16.6,"r1":17,"r2":0,"slope":0,"izz":161000,"iyy":5160,"zzz":4310},
    {"series":"NPB","name":"NPB 750 X 270 X 174.54","weight":174.54,"area":222,"depth":760,"width":270,"web":14.4,"flange":21.6,"r1":17,"r2":0,"slope":0,"izz":206000,"iyy":7100,"zzz":5430},
    {"series":"NPB","name":"NPB 750 X 270 X 202.49","weight":202.49,"area":257,"depth":770,"width":270,"web":15.6,"flange":26.6,"r1":17,"r2":0,"slope":0,"izz":249000,"iyy":8750,"zzz":6480}
	
];


// 2. INITIALIZE BEAM LIBRARY

function initializeBeamLibrary() {

    const seriesSelect = document.getElementById("beamSeries");
    const designationSelect = document.getElementById("beamDesignation");

    if (!seriesSelect || !designationSelect) return;

    seriesSelect.addEventListener("change", function() {

        updateBeamDesignations();

    });

    designationSelect.addEventListener("change", function() {

        updateBeamProperties();
		
	

    });

}


// 3. UPDATE DESIGNATION DROPDOWN

function updateBeamDesignations() {

    const series = document.getElementById("beamSeries").value;
    const designationSelect = document.getElementById("beamDesignation");

    designationSelect.innerHTML =
        '<option value="">Select Designation</option>';

    resetBeamProperties();

    const sections = window.BEAM_SECTIONS.filter(function(section) {

        return section.series === series;

    });

    sections.forEach(function(section, index) {

        const option = document.createElement("option");

        option.value = index;

        // Duplicate designations ko weight se identify karenge

        option.textContent =
            section.name + " - " + section.weight + " kg/m";

        designationSelect.appendChild(option);

    });

    designationSelect.disabled = sections.length === 0;

}


// 4. UPDATE BEAM PROPERTIES

function updateBeamProperties() {

    const series = document.getElementById("beamSeries").value;
    const selectedIndex = document.getElementById("beamDesignation").value;

    if (selectedIndex === "") {

        resetBeamProperties();
        return;

    }

    const sections = window.BEAM_SECTIONS.filter(function(section) {

        return section.series === series;

    });

    const beam = sections[Number(selectedIndex)];
	// Make selected beam available globally
window.selectedBeam = beam;

    if (!beam) return;


    // Selected Section Name

    document.getElementById("beamSelectedName").textContent =
        beam.name + " | " + beam.weight + " kg/m";


    // Section Properties

    document.getElementById("beamWeight").textContent = beam.weight;

    document.getElementById("beamArea").textContent = beam.area;

    document.getElementById("beamDepth").textContent = beam.depth;

    document.getElementById("beamWidth").textContent = beam.width;

    document.getElementById("beamWeb").textContent = beam.web;

    document.getElementById("beamFlange").textContent = beam.flange;

    document.getElementById("beamIzz").textContent =
        beam.izz.toLocaleString("en-IN");

    document.getElementById("beamZzz").textContent =
        beam.zzz.toLocaleString("en-IN");


    // Drawing

    drawBeamSection(beam);
	
	document.dispatchEvent(
    new CustomEvent("beamSelectionChanged")
);

}


// 5. RESET PROPERTIES

function resetBeamProperties() {
	
	window.selectedBeam = null;

document.dispatchEvent(
    new CustomEvent("beamSelectionChanged")
);

    const ids = [

        "beamWeight",
        "beamArea",
        "beamDepth",
        "beamWidth",
        "beamWeb",
        "beamFlange",
        "beamIzz",
        "beamZzz"

    ];

    ids.forEach(function(id) {

        const element = document.getElementById(id);

        if (element) element.textContent = "-";

    });

    document.getElementById("beamSelectedName").textContent =
        "No section selected";

    const drawing = document.getElementById("beamDrawing");

    if (drawing) {

        drawing.innerHTML = `
            <text x="200" y="175"
                  text-anchor="middle"
                  fill="currentColor">
                Select a Beam
            </text>
        `;

    }

}


// 6. DRAW BEAM SECTION

function drawBeamSection(b) {
    const svg = document.getElementById("beamDrawing");
    if (svg) Profiles.draw(svg, { type: "beam", points: Profiles.beam(b).map(p => [p[0] + b.width / 2, p[1]]),
        B: b.width, D: b.depth, tw: b.web, tf: b.flange, r1: b.r1, r2: b.r2, slope: b.slope, cx: b.width / 2, cy: b.depth / 2 });
}


// 7. START BEAM LIBRARY

document.addEventListener("DOMContentLoaded", function() {

    initializeBeamLibrary();

});
