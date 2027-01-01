
// ==========================================
// CHANNEL LIBRARY
// IS 808 TABLE 6 - MC SECTIONS
// Sloping Flange Channels
// ==========================================


// 1. CHANNEL SECTION DATA

window.CHANNEL_SECTIONS = [
    {"name":"MC 75","weight":7.14,"area":9.1,"depth":75,"width":40,"web":4.8,"flange":7.5,"r1":8.5,"r2":2.4,"slope":6,"cy":1.32,"izz":78.5,"iyy":12.9,"zzz":20.9},
    {"name":"MC 100","weight":9.56,"area":12.2,"depth":100,"width":50,"web":5,"flange":7.7,"r1":9,"r2":2.4,"slope":6,"cy":1.54,"izz":192,"iyy":26.7,"zzz":38.4},
    {"name":"MC 125","weight":13.1,"area":16.7,"depth":125,"width":65,"web":5.3,"flange":8.2,"r1":9.5,"r2":2.4,"slope":6,"cy":1.95,"izz":425,"iyy":61.1,"zzz":68.0},
    {"name":"MC 125*","weight":13.7,"area":17.5,"depth":125,"width":66,"web":6,"flange":8.1,"r1":9.5,"r2":2.4,"slope":6,"cy":1.92,"izz":435,"iyy":64.4,"zzz":69.6},
    {"name":"MC 150","weight":16.8,"area":21.3,"depth":150,"width":75,"web":5.7,"flange":9,"r1":10,"r2":2.4,"slope":6,"cy":2.2,"izz":788,"iyy":103,"zzz":105.0},
    {"name":"MC 150*","weight":17.7,"area":22.6,"depth":150,"width":76,"web":6.5,"flange":9,"r1":10,"r2":2.4,"slope":6,"cy":2.17,"izz":813,"iyy":110,"zzz":108.0},
    {"name":"MC 175","weight":19.6,"area":24.9,"depth":175,"width":75,"web":6,"flange":10.2,"r1":10.5,"r2":3.2,"slope":6,"cy":2.19,"izz":1240,"iyy":122,"zzz":142.0},
    {"name":"MC 175*","weight":22.7,"area":27.6,"depth":175,"width":76,"web":7.5,"flange":10.2,"r1":10.5,"r2":3.2,"slope":6,"cy":2.14,"izz":1310,"iyy":136,"zzz":150.0},
    {"name":"MC 200","weight":22.3,"area":28.5,"depth":200,"width":75,"web":6.2,"flange":11.4,"r1":11,"r2":3.2,"slope":6,"cy":2.2,"izz":1830,"iyy":141,"zzz":183.0},
    {"name":"MC 200*","weight":24.3,"area":31,"depth":200,"width":76,"web":7.5,"flange":11.4,"r1":11,"r2":3.2,"slope":6,"cy":2.12,"izz":1910,"iyy":151,"zzz":191.0},
    {"name":"MC 225","weight":26.1,"area":33.3,"depth":225,"width":80,"web":6.5,"flange":12.4,"r1":12,"r2":3.2,"slope":6,"cy":2.31,"izz":2710,"iyy":188,"zzz":241.0},
    {"name":"MC 225*","weight":30.7,"area":39,"depth":225,"width":82,"web":9,"flange":12.4,"r1":12,"r2":3.2,"slope":6,"cy":2.22,"izz":2960,"iyy":219,"zzz":263.0},
    {"name":"MC 250","weight":30.6,"area":39,"depth":250,"width":80,"web":7.2,"flange":14.1,"r1":12,"r2":3.2,"slope":6,"cy":2.3,"izz":3880,"iyy":211,"zzz":310.0},
    {"name":"MC 250*","weight":34.2,"area":43.5,"depth":250,"width":82,"web":9,"flange":14.1,"r1":12,"r2":3.2,"slope":6,"cy":2.23,"izz":4080,"iyy":244,"zzz":326.0},
    {"name":"MC 250*","weight":38.1,"area":48.5,"depth":250,"width":83,"web":11,"flange":14.1,"r1":12,"r2":3.2,"slope":6,"cy":2.19,"izz":4340,"iyy":268,"zzz":347.0},
    {"name":"MC 300","weight":36.3,"area":46.3,"depth":300,"width":90,"web":7.8,"flange":13.6,"r1":13,"r2":3.2,"slope":6,"cy":2.35,"izz":6420,"iyy":313,"zzz":428.0},
    {"name":"MC 300*","weight":41.5,"area":52.8,"depth":300,"width":92,"web":10,"flange":13.6,"r1":13,"r2":3.2,"slope":6,"cy":2.26,"izz":6900,"iyy":345,"zzz":460.0},
    {"name":"MC 300*","weight":46.2,"area":58.8,"depth":300,"width":93,"web":12,"flange":13.6,"r1":13,"r2":3.2,"slope":6,"cy":2.22,"izz":7350,"iyy":375,"zzz":490.0},
    {"name":"MC 350","weight":42.7,"area":54.4,"depth":350,"width":100,"web":8.3,"flange":13.5,"r1":14,"r2":4.8,"slope":6,"cy":2.44,"izz":10000,"iyy":434,"zzz":571.0},
    {"name":"MC 400","weight":50.1,"area":63.8,"depth":400,"width":100,"web":8.8,"flange":15.3,"r1":15,"r2":4.8,"slope":6,"cy":2.42,"izz":15200,"iyy":508,"zzz":760.0}
];


// 2. INITIALIZE CHANNEL LIBRARY

function initializeChannelLibrary() {

    const designationSelect =
        document.getElementById("channelDesignation");

    if (!designationSelect) return;

    updateChannelDesignations();

    designationSelect.addEventListener("change", function() {

        updateChannelProperties();

    });

}


// 3. UPDATE DESIGNATION DROPDOWN

function updateChannelDesignations() {

    const designationSelect =
        document.getElementById("channelDesignation");

    if (!designationSelect) return;

    designationSelect.innerHTML =
        '<option value="">Select Designation</option>';

    CHANNEL_SECTIONS.forEach(function(channel, index) {

        const option = document.createElement("option");

        option.value = index;

        option.textContent =
            channel.name + " - " +
            channel.weight + " kg/m";

        designationSelect.appendChild(option);

    });

    designationSelect.value = "";

    designationSelect.disabled = false;

    resetChannelProperties();

}


// 4. UPDATE CHANNEL PROPERTIES

function updateChannelProperties() {

    const selectedIndex =
        document.getElementById("channelDesignation").value;

    if (selectedIndex === "") {

        resetChannelProperties();
        return;

    }

    const channel =
        CHANNEL_SECTIONS[Number(selectedIndex)];

    if (!channel) return;


    // Selected Channel Name

    document.getElementById("channelSelectedName").textContent =
        channel.name + " | " + channel.weight + " kg/m";


    // Section Properties

    document.getElementById("channelWeight").textContent =
        channel.weight;

    document.getElementById("channelArea").textContent =
        channel.area;

    document.getElementById("channelDepth").textContent =
        channel.depth;

    document.getElementById("channelWidth").textContent =
        channel.width;

    document.getElementById("channelWeb").textContent =
        channel.web;

    document.getElementById("channelFlange").textContent =
        channel.flange;

    document.getElementById("channelIzz").textContent =
        channel.izz.toLocaleString("en-IN");

    document.getElementById("channelZzz").textContent =
        channel.zzz.toLocaleString("en-IN");


    // Draw Channel

    drawChannelSection(channel);

}


// 5. RESET CHANNEL PROPERTIES

function resetChannelProperties() {

    const ids = [

        "channelWeight",
        "channelArea",
        "channelDepth",
        "channelWidth",
        "channelWeb",
        "channelFlange",
        "channelIzz",
        "channelZzz"

    ];

    ids.forEach(function(id) {

        const element = document.getElementById(id);

        if (element) element.textContent = "-";

    });


    const selectedName =
        document.getElementById("channelSelectedName");

    if (selectedName) {

        selectedName.textContent = "No section selected";

    }


    const drawing =
        document.getElementById("channelDrawing");

    if (drawing) {

        drawing.innerHTML = `
            <text x="200" y="175"
                  text-anchor="middle"
                  fill="currentColor">
                Select a Channel
            </text>
        `;

    }

}


// 6. DRAW CHANNEL SECTION
// Basic schematic drawing - refinement later

function drawChannelSection(c) {
    const svg = document.getElementById("channelDrawing");
    if (svg) Profiles.draw(svg, { type: "channel", points: Profiles.channel(c), B: c.width, D: c.depth,
        tw: c.web, tf: c.flange, r1: c.r1, r2: c.r2, slope: c.slope, cx: c.cy * 10, cy: c.depth / 2 });
}


// 7. START CHANNEL LIBRARY

document.addEventListener("DOMContentLoaded", function() {

    initializeChannelLibrary();

});
