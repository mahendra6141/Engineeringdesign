
// =================================
// SIDEBAR TAB NAVIGATION
// =================================

function showTab(tabName, clickedButton) {

    // Hide all calculation tabs
    let allTabs = document.querySelectorAll(".tab-page");

    allTabs.forEach(function(tab) {
        tab.classList.remove("active");
    });

    // Remove active status from all sidebar buttons
    let allButtons = document.querySelectorAll(".nav-btn");

    allButtons.forEach(function(button) {
        button.classList.remove("active");
    });

    // Show selected calculation tab
    let selectedTab = document.getElementById("tab-" + tabName);

    if (selectedTab) {
        selectedTab.classList.add("active");
    }

    // Highlight selected sidebar button
    if (clickedButton) {
        clickedButton.classList.add("active");
    }
}

//===============================================
//          ELECTRIC HOIST DESIGN
//===============================================


const HOIST = {

    MH: {},

    CT: {},

    HOIST_POWER: {
        MH: {}
    },

    CT_POWER: {
        CT: {}
    }

};

//===============================================
//          MASTER SERVICE CLASSIFICATION
//===============================================

const SERVICE_CLASS = {

    1: {
        roman: "I",
        K: 1.00
    },

    2: {
        roman: "II",
        K: 1.00
    },

    3: {
        roman: "III",
        K: 1.10
    },

    4: {
        roman: "IV",
        K: 1.20
    }

};

//===============================================
//          GLOBAL MOTOR RATINGS
//===============================================

const MOTOR_RATINGS = [
    0.18, 0.25, 0.37, 0.55, 0.75,
    1.10, 1.50, 2.20, 3.70, 5.50,
    7.50, 9.30, 11, 15, 18.5, 22,
    30, 37, 45, 55, 75, 90, 110,
    132, 150, 160, 180, 200, 225,
    250, 275, 315
];


//===============================================
//          MOTOR RATING SELECTION
//===============================================

function getRecommendedMotorRating(power){

    if(!Number.isFinite(power) || power <= 0){
        return null;
    }

    return MOTOR_RATINGS.find(
        rating => rating >= power
    ) ?? null;

}


//===============================================
//          MOTOR SELECTION DISPLAY
//===============================================

function getMotorSelectionHTML(type, calculatedPower){

    let recommended = getRecommendedMotorRating(calculatedPower);

    let motorData = type === "HT"
        ? HOIST.MH
        : HOIST.CT;


    // Save Latest Recommended Rating

    motorData.RecommendedMotorKW = recommended;


    let recommendedText = recommended !== null
        ? recommended.toFixed(2)
        : "Not Available";


    // Preserve Manufacturer Selected Rating

    let selectedText =
        motorData.SelectedMotorKW != null &&
        Number.isFinite(motorData.SelectedMotorKW) &&
        motorData.SelectedMotorKW > 0
        ? motorData.SelectedMotorKW
        : "";


    return `

        <div class="motor-selection-card">

            <div class="motor-selection-heading">
                Motor Rating Selection
            </div>

            <div class="motor-selection-grid">

                <div class="motor-rating-item">

                    <label>Recommended Motor Rating</label>

                    <div class="input-unit">
                        <input
                            type="text"
                            value="${recommendedText}"
                            readonly
                        >
                        <span>kW</span>
                    </div>

                </div>


                <div class="motor-rating-item">

                    <label>Manufacturer Selected Motor Rating</label>

                    <div class="input-unit">
                        <input
                            type="number"
                            id="${type}_SelectedMotorKW"
                            value="${selectedText}"
                            min="0"
                            step="any"
                            placeholder="Optional"
                            oninput="saveSelectedMotorRating('${type}')"
                        >
                        <span>kW</span>
                    </div>

                </div>

            </div>

         

        </div>

    `;
}




//===============================================
//          SAVE SELECTED MOTOR RATING
//===============================================


function saveSelectedMotorRating(type) {

    const input = document.getElementById(
        `${type}_SelectedMotorKW`
    );

    if (!input) return;

    const value = input.value.trim();

    const selectedKW = value === ""
        ? null
        : Number(value);

    if (
        selectedKW !== null &&
        (!Number.isFinite(selectedKW) || selectedKW <= 0)
    ) {
        return;
    }

    if (type === "HT") {

        HOIST.MH.SelectedMotorKW = selectedKW;

    } else if (type === "CT") {

        HOIST.CT.SelectedMotorKW = selectedKW;

    } else {

        return;
    }

    // Update dependent modules
    if (typeof updateBrakeDesignPower === "function") {
        updateBrakeDesignPower(type);
    }

    if (typeof updateGearboxMotorRatings === "function") {
        updateGearboxMotorRatings();
    }

}



//===============================================
//       GET EFFECTIVE MOTOR RATING
//===============================================

function getEffectiveMotorRating(type){

    let motorData = type === "HT"
        ? HOIST.MH
        : HOIST.CT;

    let manufacturerKW = motorData.SelectedMotorKW;
    let recommendedKW = motorData.RecommendedMotorKW;


    // Priority 1: Manufacturer Selected Rating

    if(
        manufacturerKW !== null &&
        manufacturerKW !== undefined &&
        manufacturerKW !== "" &&
        Number.isFinite(Number(manufacturerKW)) &&
        Number(manufacturerKW) > 0
    ){

        return Number(manufacturerKW);

    }


    // Priority 2: Recommended Motor Rating

    if(
        recommendedKW !== null &&
        recommendedKW !== undefined &&
        Number.isFinite(Number(recommendedKW)) &&
        Number(recommendedKW) > 0
    ){

        return Number(recommendedKW);

    }


    return null;

}


//===============================================
//          APPLY SERVICE CLASS
//===============================================

function applyServiceClass(){

    let MH = HOIST.MH;

    let selectedClass =
        +document.getElementById("serviceClass").value;

    let classData = SERVICE_CLASS[selectedClass];

    if(!classData) return;

    // Store Service Classification

    MH.serviceClass = selectedClass;

    MH.serviceClassRoman = classData.roman;

    // Automatically assign Service Factor

    MH.K = classData.K;

    // Update Readonly Input

    document.getElementById("K").value =
        MH.K.toFixed(2);

}


//===============================================
//          GET COMMON INPUT DATA
//===============================================

function getHoistCommonInputs(){

let MH = HOIST.MH;

MH.C     = +document.getElementById("C").value;
MH.W1    = +document.getElementById("W1").value;
MH.V     = +document.getElementById("V").value;
MH.n     = +document.getElementById("n").value;
MH.m     = +document.getElementById("m").value;
MH.Camb  = +document.getElementById("Camb").value;
MH.Fd    = +document.getElementById("Fd").value;

applyServiceClass();
}


//===============================================
//          CALCULATE HOISTING POWER
//===============================================

function calcHoistPower(){

getHoistCommonInputs();

let MH = HOIST.MH;
let HP = HOIST.HOIST_POWER.MH;


//===============================================
//          INPUT VALIDATION
//===============================================

if(
    MH.C <= 0 ||
    MH.W1 < 0 ||
    MH.V <= 0 ||
    MH.n < 0 ||
    MH.m < 0 ||
    MH.K <= 0 ||
    MH.Camb <= 0 ||
    MH.Fd <= 0 ||
    !Number.isInteger(MH.n) ||
    !Number.isInteger(MH.m) ||
    !Number.isFinite(MH.C + MH.W1 + MH.V + MH.n +
                     MH.m + MH.K + MH.Camb + MH.Fd)
){

document.getElementById("resultContent").innerHTML = `
    <div class="error-message">
        Please enter valid input values.
        Check Capacity, Speed, Efficiency factors and other parameters.
    </div>
`;

return;

}


//===============================================
//          MASS OF LOAD
//===============================================

MH.M = MH.C + MH.W1;


//===============================================
//          COMBINED EFFICIENCY
//===============================================

// Gearbox Efficiency
HP.Egb = Math.pow(0.96, MH.n);

// Sheave Efficiency
HP.Es = Math.pow(0.99, MH.m);

// Combined Efficiency
HP.E = HP.Egb * HP.Es;


//===============================================
//          MECHANICAL HOISTING POWER
//===============================================

// Pmech = (K x M x V) / (6.120 x E)

HP.Pmech =
(MH.K * MH.M * MH.V) / (6.120 * HP.E);


//===============================================
//          ELECTRICAL HOISTING POWER
//===============================================

// Pelec = (Pmech x Fd) / Camb

HP.Pelec =
(HP.Pmech * MH.Fd) / MH.Camb;

//===============================================
//       RECOMMENDED HT MOTOR RATING
//===============================================

MH.RecommendedMotorKW =
getRecommendedMotorRating(HP.Pelec);

// Update HT Brake Design Power
updateBrakeDesignPower("HT");
// Update Gearbox Motor Rating

updateGearboxMotorRatings();
//===============================================
//          DISPLAY CALCULATIONS
//===============================================

document.getElementById("resultContent").innerHTML = `

<!-- MASS OF LOAD -->

<div class="calc-block">

    <div class="calc-title">
        1. Mass of Load to be Lifted
    </div>

    <div class="calc-body">

        <div class="formula-box">
            M = C + W1
        </div>

        <div class="calc-row">
            <div class="calc-symbol">M</div>
            <div class="calc-equals">=</div>
            <div class="calc-expression">
                ${MH.C} + ${MH.W1}
            </div>
            <div class="calc-value">
                ${MH.M.toFixed(3)} Tons
            </div>
        </div>

    </div>

</div>


<!-- EFFICIENCY -->

<div class="calc-block">

    <div class="calc-title">
        2. Combined Efficiency of Gearbox and Sheaves
    </div>

    <div class="calc-body">

        <div class="formula-box">
            E = (0.96)<sup>n</sup> × (0.99)<sup>m</sup>
        </div>

        <div class="calc-row">
            <div class="calc-symbol">Egb</div>
            <div class="calc-equals">=</div>
            <div class="calc-expression">
                (0.96)<sup>${MH.n}</sup>
            </div>
            <div class="calc-value">
                ${HP.Egb.toFixed(4)}
            </div>
        </div>

        <div class="calc-row">
            <div class="calc-symbol">Es</div>
            <div class="calc-equals">=</div>
            <div class="calc-expression">
                (0.99)<sup>${MH.m}</sup>
            </div>
            <div class="calc-value">
                ${HP.Es.toFixed(4)}
            </div>
        </div>

        <div class="calc-row">
            <div class="calc-symbol">E</div>
            <div class="calc-equals">=</div>
            <div class="calc-expression">
                ${HP.Egb.toFixed(4)} × ${HP.Es.toFixed(4)}
            </div>
            <div class="calc-value">
                ${HP.E.toFixed(4)}
            </div>
        </div>

    </div>

</div>


<!-- MECHANICAL POWER -->

<div class="calc-block">

    <div class="calc-title">
        3. Mechanical Hoisting Power Required
    </div>

    <div class="calc-body">

        <div class="formula-box">
            Pmech = (K × M × V) / (6.120 × E)
        </div>

        <div class="calc-row">
            <div class="calc-symbol">Pmech</div>
            <div class="calc-equals">=</div>
            <div class="calc-expression">
                (${MH.K} × ${MH.M.toFixed(3)} × ${MH.V})
                / (6.120 × ${HP.E.toFixed(4)})
            </div>
            <div class="calc-value">
                ${HP.Pmech.toFixed(3)} kW
            </div>
        </div>

        <div class="final-result">

            <h3>Mechanical Hoisting Power (Pmech)</h3>

            <strong>${HP.Pmech.toFixed(3)}</strong>
            <span>kW</span>

        </div>

    </div>

</div>


<!-- ELECTRICAL POWER -->

<div class="calc-block">

    <div class="calc-title">
        4. Electrical Hoisting Power Required
    </div>

    <div class="calc-body">

        <div class="formula-box">
            Pelec = (Pmech × Fd) / Camb
        </div>

        <div class="calc-row">
            <div class="calc-symbol">Pelec</div>
            <div class="calc-equals">=</div>
            <div class="calc-expression">
                (${HP.Pmech.toFixed(3)} × ${MH.Fd})
                / ${MH.Camb}
            </div>
            <div class="calc-value">
                ${HP.Pelec.toFixed(3)} kW
            </div>
        </div>

        <div class="final-result">

            <h3>Electrical Hoisting Power (Pelec)</h3>

            <strong>${HP.Pelec.toFixed(2)}</strong>
            <span>kW</span>

        </div>
		
		<div class="final-result">

            <h3>Recomended Hoisting Motor Power Rating</h3>

            <strong>${getMotorSelectionHTML("HT", HP.Pelec)}</strong>
            

        </div>
		
		
		

    </div>

</div>



`;


}


//===============================================
//          UPDATE CT CAPACITY
//===============================================

function updateCTCapacity(){

let C = +document.getElementById("C").value || 0;

document.getElementById("CT_C").value = C;

}

//===============================================
//          CALCULATE CROSS TRAVEL POWER
//===============================================

function calcCTPower(){

let CT = HOIST.CT;
let MH = HOIST.MH;
let CP = HOIST.CT_POWER.CT;


//===============================================
//          COMMON CAPACITY
//===============================================

MH.C = +document.getElementById("C").value;

updateCTCapacity();

CT.C = MH.C;


//===============================================
//          GET CT INPUT DATA
//===============================================

CT.W2    = +document.getElementById("W2").value;
CT.V     = +document.getElementById("CT_V").value;
CT.S     = +document.getElementById("CT_S").value;

CT.n     = +document.getElementById("CT_n").value;


CT.Tq    = +document.getElementById("CT_Tq").value;

CT.f     = +document.getElementById("CT_f").value;
CT.a     = +document.getElementById("CT_a").value;

CT.MF    = +document.getElementById("CT_MF").value;



CT.Fd    = +document.getElementById("CT_Fd").value;

CT.Famb  = +document.getElementById("CT_Famb").value;


//===============================================
//          INPUT VALIDATION
//===============================================

if(
    !Number.isFinite(CT.C) ||
    CT.C <= 0 ||
    !Number.isFinite(CT.W2) ||
    CT.W2 < 0 ||
    !Number.isFinite(CT.V) ||
    CT.V <= 0 ||
    !Number.isFinite(CT.S) ||
    CT.S <= 0 ||
    !Number.isInteger(CT.n) ||
    CT.n < 0 ||
    !Number.isFinite(CT.Tq) ||
    CT.Tq <= 0 ||
    !Number.isFinite(CT.f) ||
    CT.f < 0 ||
    !Number.isFinite(CT.a) ||
    CT.a < 0 ||
    !Number.isFinite(CT.MF) ||
    CT.MF <= 0 ||
    !Number.isFinite(CT.Fd) ||
    CT.Fd <= 0 ||
    !Number.isFinite(CT.Famb) ||
    CT.Famb <= 0
){

document.getElementById("ctResultContent").innerHTML = `
    <div class="error-message">
        Please enter valid CT input values.
        Check all parameters and efficiency factors.
    </div>
`;

return;

}


//===============================================
//          MASS OF MOVED LOAD
//===============================================

CT.M = CT.C + CT.W2;


//===============================================
//          COMBINED EFFICIENCY
//===============================================
CP.Egb = Math.pow(0.96, CT.n);

// Combined Efficiency
CP.E = CP.Egb;


//===============================================
//          ACCELERATION FACTOR
//===============================================

// Acceleration Component
CP.Af = (1100 * CT.a) / (981 * CP.E);


//===============================================
//          TOTAL RESISTANCE FACTOR
//===============================================

CP.Rf = CT.f + CP.Af;


//===============================================
//          MECHANICAL CT POWER
//===============================================

// Pmech = (M x V x S)/(6117 x Tq)
//         x [f + (1100 x a)/(981 x E)] x MF

CP.Pmech =
(CT.M * CT.V * CT.S) /
(6117 * CT.Tq) *
CP.Rf *
CT.MF;


//===============================================
//          ELECTRICAL CT POWER
//===============================================

// Pelec = (Pmech x Fd) / Famb

CP.Pelec =
(CP.Pmech * CT.Fd) / CT.Famb;


//===============================================
//       RECOMMENDED CT MOTOR RATING
//===============================================

CT.RecommendedMotorKW =
getRecommendedMotorRating(CP.Pelec);

// Update CT Brake Design Power
updateBrakeDesignPower("CT");


// Update Gearbox Motor Rating

updateGearboxMotorRatings();
//===============================================
//          DISPLAY CALCULATIONS
//===============================================

document.getElementById("ctResultContent").innerHTML = `


<!-- MASS OF MOVED LOAD -->

<div class="calc-block">

    <div class="calc-title">
        1. Mass of Moved Load on Trolley
    </div>

    <div class="calc-body">

        <div class="formula-box">
            M = C + W2
        </div>

        <div class="calc-row">

            <div class="calc-symbol">M</div>
            <div class="calc-equals">=</div>

            <div class="calc-expression">
                ${CT.C} + ${CT.W2}
            </div>

            <div class="calc-value">
                ${CT.M.toFixed(3)} Tons
            </div>

        </div>

    </div>

</div>


<!-- GEARBOX EFFICIENCY -->

<div class="calc-block">

    <div class="calc-title">
        2. Gearbox Efficiency
    </div>

    <div class="calc-body">

        <div class="formula-box">
            E = (0.96)<sup>n</sup>
        </div>

        <div class="calc-row">

            <div class="calc-symbol">E</div>
            <div class="calc-equals">=</div>

            <div class="calc-expression">
                (0.96)<sup>${CT.n}</sup>
            </div>

            <div class="calc-value">
                ${CP.E.toFixed(4)}
            </div>

        </div>

    </div>

</div>


<!-- ACCELERATION FACTOR -->

<div class="calc-block">

    <div class="calc-title">
        3. Acceleration Factor
    </div>

    <div class="calc-body">

        <div class="formula-box">
            Acceleration Factor = (1100 × a) / (981 × E)
        </div>

        <div class="calc-row">

            <div class="calc-symbol">Af</div>
            <div class="calc-equals">=</div>

            <div class="calc-expression">
                (1100 × ${CT.a}) / (981 × ${CP.E.toFixed(4)})
            </div>

            <div class="calc-value">
                ${CP.Af.toFixed(3)}
            </div>

        </div>

    </div>

</div>


<!-- TOTAL RESISTANCE FACTOR -->

<div class="calc-block">

    <div class="calc-title">
        4. Total Resistance Factor
    </div>

    <div class="calc-body">

        <div class="formula-box">
            Rf = f + Af
        </div>

        <div class="calc-row">

            <div class="calc-symbol">Rf</div>
            <div class="calc-equals">=</div>

            <div class="calc-expression">
                ${CT.f} + ${CP.Af.toFixed(3)}
            </div>

            <div class="calc-value">
                ${CP.Rf.toFixed(3)}
            </div>

        </div>

    </div>

</div>


<!-- MECHANICAL POWER -->

<div class="calc-block">

    <div class="calc-title">
        5. Mechanical Cross Travel Power Required
    </div>

    <div class="calc-body">

        <div class="formula-box">
            Pmech = (M × V × S) / (6117 × Tq)
            × [f + (1100 × a) / (981 × E)] × MF
        </div>

        <div class="calc-row">

            <div class="calc-symbol">Pmech</div>
            <div class="calc-equals">=</div>

            <div class="calc-expression">
                (${CT.M.toFixed(3)} × ${CT.V} × ${CT.S})
                / (6117 × ${CT.Tq})
                × ${CP.Rf.toFixed(3)}
                × ${CT.MF}
            </div>

            <div class="calc-value">
                ${CP.Pmech.toFixed(4)} kW
            </div>

        </div>

        <div class="final-result">

            <h3>Mechanical CT Power (Pmech)</h3>

            <strong>${CP.Pmech.toFixed(3)}</strong>
            <span>kW</span>

        </div>

    </div>

</div>


<!-- ELECTRICAL POWER -->

<div class="calc-block">

    <div class="calc-title">
        6. Electrical Cross Travel Power Required
    </div>

    <div class="calc-body">

        <div class="formula-box">
            Pelec = (Pmech × Fd) / Famb
        </div>

        <div class="calc-row">

            <div class="calc-symbol">Pelec</div>
            <div class="calc-equals">=</div>

            <div class="calc-expression">
                (${CP.Pmech.toFixed(4)} × ${CT.Fd})
                / ${CT.Famb}
            </div>

            <div class="calc-value">
                ${CP.Pelec.toFixed(4)} kW
            </div>

        </div>

        <div class="final-result">

            <h3>Electrical CT Power (Pelec)</h3>

            <strong>${CP.Pelec.toFixed(3)}</strong>
            <span>kW</span>

        </div>
		
		 <div class="final-result">

            <h3>Recomended CT Motor Power Rating</h3>

            <strong>${getMotorSelectionHTML("CT", CP.Pelec)}</strong>
            

        </div>

    </div>

</div>






`;

}


// ==============================================
//       COMMON BRAKE TORQUE CALCULATION
// ==============================================


// ==============================================
//       BRAKE DESIGN POWER SYNCHRONIZATION
// ==============================================

function updateBrakeDesignPower(type) {

    // Get Effective Motor Rating
    // Priority 1: Manufacturer Selected Motor Rating
    // Priority 2: Recommended Motor Rating

    let designPower = getEffectiveMotorRating(type);


    // Determine Brake Input ID

    let inputID = type === "HT"
        ? "HT_Brake_Pelec"
        : "CT_Brake_Pelec";


    // Get Brake Input Element

    let brakeInput = document.getElementById(inputID);

    if (!brakeInput) return;


    // Update Brake Design Power

    brakeInput.value =
        Number.isFinite(designPower) && designPower > 0
        ? designPower.toFixed(2)
        : "";

}


function calcBrakeTorque() {

    // ==========================================
    //          GET MECHANICAL POWER
    // ==========================================

    let HTPower = HOIST.HOIST_POWER.MH.Pmech;
    let CTPower = HOIST.CT_POWER.CT.Pmech;


    // ==========================================
    //          VALIDATE MECHANICAL POWER
    // ==========================================

    if (
        !Number.isFinite(HTPower) || HTPower <= 0 ||
        !Number.isFinite(CTPower) || CTPower <= 0
    ) {

        alert(
            "Please calculate both Hoisting Power and Cross Travel Power first."
        );

        return;
    }


    // ==========================================
    //       GET EFFECTIVE MOTOR RATINGS
    // ==========================================

    // Priority 1: Manufacturer Selected Motor Rating
    // Priority 2: Recommended Motor Rating

    let HTDesignPower = getEffectiveMotorRating("HT");

    let CTDesignPower = getEffectiveMotorRating("CT");


    // ==========================================
    //          VALIDATE DESIGN POWER
    // ==========================================

    if (
        !Number.isFinite(HTDesignPower) || HTDesignPower <= 0 ||
        !Number.isFinite(CTDesignPower) || CTDesignPower <= 0
    ) {

        alert(
            "Please calculate Hoisting and Cross Travel Power first to obtain Recommended Motor Ratings."
        );

        return;
    }


    // ==========================================
    //          GET MOTOR RATINGS
    // ==========================================

    let HTSelectedKW = HOIST.MH.SelectedMotorKW;
    let CTSelectedKW = HOIST.CT.SelectedMotorKW;

    let HTRecommendedKW = HOIST.MH.RecommendedMotorKW;
    let CTRecommendedKW = HOIST.CT.RecommendedMotorKW;


    // ==========================================
    //          GET BRAKE INPUT PARAMETERS
    // ==========================================

    let HT_S = Number(
        document.getElementById("HT_Brake_S").value
    );

    let HT_RPM = Number(
        document.getElementById("HT_Brake_RPM").value
    );

    let CT_S = Number(
        document.getElementById("CT_Brake_S").value
    );

    let CT_RPM = Number(
        document.getElementById("CT_Brake_RPM").value
    );


    // ==========================================
    //          VALIDATE INPUTS
    // ==========================================

    if (
        !Number.isFinite(HT_S) || HT_S <= 0 ||
        !Number.isFinite(HT_RPM) || HT_RPM <= 0 ||
        !Number.isFinite(CT_S) || CT_S <= 0 ||
        !Number.isFinite(CT_RPM) || CT_RPM <= 0
    ) {

        alert(
            "Please enter valid Safety Factors and Motor RPM values for both brakes."
        );

        return;
    }


    // ==========================================
    //          POWER SOURCE DESCRIPTION
    // ==========================================

    let HTPowerSource =
        Number.isFinite(Number(HTSelectedKW)) &&
        HTSelectedKW !== null &&
        HTSelectedKW !== undefined &&
        HTSelectedKW !== "" &&
        Number(HTSelectedKW) > 0

        ? "Manufacturer Selected Motor Rating"

        : "Recommended Motor Rating";


    let CTPowerSource =
        Number.isFinite(Number(CTSelectedKW)) &&
        CTSelectedKW !== null &&
        CTSelectedKW !== undefined &&
        CTSelectedKW !== "" &&
        Number(CTSelectedKW) > 0

        ? "Manufacturer Selected Motor Rating"

        : "Recommended Motor Rating";


    // ==========================================
    //       UPDATE BRAKE POWER INPUTS
    // ==========================================

    // Mechanical Power

    document.getElementById("HT_Brake_Pmech").value =
        HTPower.toFixed(3);

    document.getElementById("CT_Brake_Pmech").value =
        CTPower.toFixed(3);


    // Effective Motor Rating

    document.getElementById("HT_Brake_Pelec").value =
        HTDesignPower.toFixed(2);

    document.getElementById("CT_Brake_Pelec").value =
        CTDesignPower.toFixed(2);


    // ==========================================
    //     MECHANICAL POWER BRAKE TORQUE
    // ==========================================

    let HT_Tb_Mech =
        (HTPower * 974 * HT_S) / HT_RPM;

    let CT_Tb_Mech =
        (CTPower * 974 * CT_S) / CT_RPM;


    // ==========================================
    //       DESIGN POWER BRAKE TORQUE
    // ==========================================

    let HT_Tb_Design =
        (HTDesignPower * 974 * HT_S) / HT_RPM;

    let CT_Tb_Design =
        (CTDesignPower * 974 * CT_S) / CT_RPM;


    // ==========================================
    //          HOISTING BRAKE RESULT
    // ==========================================

    document.getElementById("HT_Brake_Result").innerHTML = `

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>H.T. Mechanical Power (Pmech)</span>
                <strong>${HTPower.toFixed(3)} kW</strong>
            </div>

            <div class="calc-table-row">
                <span>Recommended Motor Rating</span>
                <strong>
                    ${
                        Number(HTRecommendedKW) > 0
                        ? Number(HTRecommendedKW).toFixed(2) + " kW"
                        : "Not Available"
                    }
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Manufacturer Selected Motor Rating</span>
                <strong>
                    ${
                        Number(HTSelectedKW) > 0
                        ? Number(HTSelectedKW).toFixed(2) + " kW"
                        : "Not Provided"
                    }
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Selected Design Power</span>
                <strong>${HTDesignPower.toFixed(2)} kW</strong>
            </div>

            <div class="calc-table-row">
                <span>Design Power Source</span>
                <strong>${HTPowerSource}</strong>
            </div>

            <div class="calc-table-row">
                <span>Safety Factor (S)</span>
                <strong>${HT_S}</strong>
            </div>

            <div class="calc-table-row">
                <span>Motor RPM</span>
                <strong>${HT_RPM} RPM</strong>
            </div>

            <div class="calc-table-row">
                <span>Mechanical Power Based Brake Torque</span>
                <strong>${HT_Tb_Mech.toFixed(2)} kg-m</strong>
            </div>

            <div class="calc-table-row">
                <span>Design Brake Torque = (P × 974 × S) / RPM</span>
                <strong>${HT_Tb_Design.toFixed(2)} kg-m</strong>
            </div>

        </div>

        <div class="final-result">

            <h3>Required Hoisting Brake Torque</h3>

            <h2>${HT_Tb_Design.toFixed(2)} kg-m</h2>

            <span>Based on ${HTPowerSource}</span>

        </div>

    `;


    // ==========================================
    //          CROSS TRAVEL BRAKE RESULT
    // ==========================================

    document.getElementById("CT_Brake_Result").innerHTML = `

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>C.T. Mechanical Power (Pmech)</span>
                <strong>${CTPower.toFixed(3)} kW</strong>
            </div>

            <div class="calc-table-row">
                <span>Recommended Motor Rating</span>
                <strong>
                    ${
                        Number(CTRecommendedKW) > 0
                        ? Number(CTRecommendedKW).toFixed(2) + " kW"
                        : "Not Available"
                    }
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Manufacturer Selected Motor Rating</span>
                <strong>
                    ${
                        Number(CTSelectedKW) > 0
                        ? Number(CTSelectedKW).toFixed(2) + " kW"
                        : "Not Provided"
                    }
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Selected Design Power</span>
                <strong>${CTDesignPower.toFixed(2)} kW</strong>
            </div>

            <div class="calc-table-row">
                <span>Design Power Source</span>
                <strong>${CTPowerSource}</strong>
            </div>

            <div class="calc-table-row">
                <span>Safety Factor (S)</span>
                <strong>${CT_S}</strong>
            </div>

            <div class="calc-table-row">
                <span>Motor RPM</span>
                <strong>${CT_RPM} RPM</strong>
            </div>

            <div class="calc-table-row">
                <span>Mechanical Power Based Brake Torque</span>
                <strong>${CT_Tb_Mech.toFixed(2)} kg-m</strong>
            </div>

            <div class="calc-table-row">
                <span>Design Brake Torque = (P × 974 × S) / RPM</span>
                <strong>${CT_Tb_Design.toFixed(2)} kg-m</strong>
            </div>

        </div>

        <div class="final-result">

            <h3>Required Cross Travel Brake Torque</h3>

            <h2>${CT_Tb_Design.toFixed(2)} kg-m</h2>

            <span>Based on ${CTPowerSource}</span>

        </div>

    `;

}





// ==============================================
//          WIRE ROPE CALCULATION
// ==============================================


// ==============================================
//       WIRE ROPE - FOS AUTO SELECTION
// ==============================================

function updateWireRopeFOS() {

    const classSelect = document.getElementById("Rope_Class");
    const fosInput = document.getElementById("Rope_S");
    const modeBadge = document.getElementById("Rope_FOS_Mode");

    // Get minimum FOS as per selected hoist class
    const selectedFOS = Number(classSelect.value);

    // Automatically update FOS
    fosInput.value = selectedFOS;

    // Show AUTO status
    modeBadge.textContent = "AUTO SELECTED";
    modeBadge.classList.remove("manual");
}


// ==============================================
//       WIRE ROPE - MANUAL FOS INDICATION
// ==============================================

function setWireRopeFOSMode() {

    const modeBadge = document.getElementById("Rope_FOS_Mode");

    modeBadge.textContent = "MANUAL OVERRIDE";
    modeBadge.classList.add("manual");
}

// ==============================================
//          WIRE ROPE CALCULATION
// ==============================================


const RopeTable = {
    "FC": {   // Fiber Core
        "1570": {
            8:33, 9:42, 10:52, 11:63, 12:75, 13:88, 14:102,
            16:133,18:168,20:207,22:251,24:298,26:350,28:406,
            32:530,36:671,38:748,40:829,44:1003,48:1193,52:1401,
            56:1624,60:1865,64:2121,68:2395,70:2538,72:2688,
            76:2982,80:3115,82:3655,86:3831,88:4011,92:4384
        },
        "1770": {
            8:37, 9:47, 10:58, 11:71, 12:84, 13:99, 14:114,
            16:149,18:189,20:234,22:283,24:336,26:395,28:458,
            32:593,36:757,38:843,40:934,44:1130,48:1345,52:1579,
            56:1831,60:2102,64:2392,68:2700,70:2861,72:3027,
            76:3373,80:3737,82:4120,86:4319,88:4522,92:4942
        },
        "1960": {
            8:41, 9:52, 10:65, 11:78, 12:93, 13:109, 14:127,
            16:166,18:209,20:259,22:313,24:372,26:437,28:507,
            32:662,36:838,38:934,40:1035,44:1252,48:1490,52:1748,
            56:2028,60:2328,64:2648,68:2990,70:3168,72:3352,
            76:3735,80:4138,82:4562,86:4782,88:5007,92:5473
        }
    },

    "SC": {   // Steel Core
        "1570": {
            8:36, 9:45, 10:56, 11:68, 12:81, 13:95, 14:110,
            16:143,18:181,20:224,22:274,24:322,26:377,28:439,
            32:575,36:705,38:808,40:895,44:1083,48:1289,52:1513,
            56:1754,60:2014,64:2291,68:2587,70:2741,72:2900,
            76:3231,80:3580,82:3947,86:4137,88:4332,92:4735
        },
        "1770": {
            8:40, 9:51, 10:63, 11:76, 12:91, 13:107, 14:124,
            16:161,18:204,20:252,22:308,24:363,26:426,28:494,
            32:646,36:817,38:911,40:1009,44:1221,48:1453,52:1705,
            56:1978,60:2270,64:2583,68:2916,70:3093,72:3269,
            76:3633,80:4036,82:4450,86:4664,88:4884,92:5338
        },
        "1960": {
            8:45, 9:57, 10:70, 11:85, 12:101, 13:118, 14:137,
            16:179,18:226,20:279,22:338,24:402,26:472,28:548,
            32:715,36:905,38:1008,40:1117,44:1352,48:1612,52:1888,
            56:2190,60:2514,64:2860,68:3229,70:3422,72:3620,
            76:4034,80:4469,82:4928,86:5165,88:5408,92:5911
        }
    }
};

// ==============================================
//       WIRE ROPE DIAMETER SELECTION
// ==============================================

// Standard rope diameters available in RopeTable
const RopeDiameters = Object.keys(RopeTable.SC["1770"])
    .map(Number)
    .sort((a, b) => a - b);


// Get recommended rope diameter
function getRecommendedRopeDia(requiredMBL, core, grade) {

    const gradeTable = RopeTable[core]?.[grade];

    if (!gradeTable) return null;

    // Find smallest diameter having sufficient breaking load
    for (const dia of RopeDiameters) {

        const strength = gradeTable[dia];

        if (strength !== undefined && strength >= requiredMBL) {

            return {
                dia: dia,
                strength: strength
            };
        }
    }

    return null;
}


// Get manufacturer selected rope strength
function getManufacturerRopeStrength(dia, core, grade) {

    const gradeTable = RopeTable[core]?.[grade];

    if (!gradeTable || !gradeTable[dia]) {
        return null;
    }

    return gradeTable[dia];
}

// ==============================================
//   SYNC ROPE DIA → DRUM & SHEAVE
// ==============================================


function syncRopeDiameter() {

    const recommendedDia = Number(
        window.Rope_Recommended_Dia
    );

    const manufacturerInput = document.getElementById(
        "Rope_Manufacturer_Dia"
    );

    let selectedDia = recommendedDia;

    // Manufacturer selection always gets priority
    if (
        manufacturerInput &&
        manufacturerInput.value.trim() !== ""
    ) {

        const manufacturerDia = Number(
            manufacturerInput.value
        );

        if (
            Number.isFinite(manufacturerDia) &&
            manufacturerDia > 0
        ) {
            selectedDia = manufacturerDia;
        }
    }

    // Synchronize Drum Diameter only
    const drumInput = document.getElementById("Dr");

    if (
        drumInput &&
        Number.isFinite(selectedDia) &&
        selectedDia > 0
    ) {
        drumInput.value = selectedDia;
    }

}

// ==============================================
//   MANUFACTURER ROPE DIA - LIVE MBL UPDATE
// ==============================================


function updateManufacturerRope() {

    const diaInput = document.getElementById(
        "Rope_Manufacturer_Dia"
    );

    const mblOutput = document.getElementById(
        "Manufacturer_Rope_MBL"
    );

    const statusOutput = document.getElementById(
        "Manufacturer_Rope_Status"
    );

    if (!diaInput || !mblOutput || !statusOutput) return;

    const diaValue = diaInput.value.trim();
	window.HP_ManufacturerRopeDia = diaValue;

    // No manufacturer diameter entered
    if (diaValue === "") {

        syncRopeDiameter();

        mblOutput.textContent = "MBL: -- kN";

        statusOutput.textContent =
            "RECOMMENDED DIA. SELECTED";

        statusOutput.style.background = "";
        statusOutput.style.color = "";

        return;
    }

    const dia = Number(diaValue);

    // Invalid diameter
    if (!Number.isInteger(dia) || dia <= 0) {

        syncRopeDiameter();

        mblOutput.textContent = "MBL: -- kN";

        statusOutput.textContent = "INVALID DIA.";

        statusOutput.style.background = "#fce4e4";
        statusOutput.style.color = "#b42318";

        return;
    }

    const core = document.getElementById("Rope_Core").value;

    const grade = document.getElementById("Rope_Grade").value;

    const requiredMBL = Number(window.Rope_Required_MBL);

    const strength = getManufacturerRopeStrength(
        dia,
        core,
        grade
    );

    // Diameter not available in Rope Table
    if (strength === null) {

        syncRopeDiameter();

        mblOutput.textContent = "MBL: Not Available";

        statusOutput.textContent = "NOT IN ROPE TABLE";

        statusOutput.style.background = "#fce4e4";
        statusOutput.style.color = "#b42318";

        return;
    }

    // Display Manufacturer MBL
    mblOutput.textContent = `MBL: ${strength} kN`;

    // Validate required MBL
    const isValid = strength >= requiredMBL;

    if (isValid) {

        statusOutput.textContent = "ACCEPTABLE";

        statusOutput.style.background = "#e1f3e8";
        statusOutput.style.color = "#237747";

    } else {

        statusOutput.textContent = "NOT ACCEPTABLE";

        statusOutput.style.background = "#fce4e4";
        statusOutput.style.color = "#b42318";

    }

    // Keep manufacturer diameter unchanged
    syncRopeDiameter();

}



function calcWireRope() {

    // Get Main Hoist inputs
    let C = Number(HOIST.MH.C);
    let W1 = Number(HOIST.MH.W1);
	
	updateRopeMass();

    // Mass of load
    let M = C + W1;

    // Get rope inputs
    let S = Number(document.getElementById("Rope_S").value);
    let N = Number(document.getElementById("Rope_N").value);

    if (!Number.isFinite(M) || M <= 0) {
        alert("Please enter valid Main Hoist load and hook weight.");
        return;
    }

    if (!Number.isFinite(S) || S <= 0 ||
        !Number.isFinite(N) || N <= 0) {
        alert("Please enter valid Safety Factor and Number of Falls.");
        return;
    }

    // Minimum Breaking Load in Tonnes
    let MBL_t = (M * S) / N;

    // Convert Tonnes to kN
    let MBL_kN = MBL_t * 9.81;
	
	window.Rope_Required_MBL = MBL_kN;
// ==============================================
//       ROPE DIAMETER CALCULATION
// ==============================================

// Get Rope Core and Grade
let core = document.getElementById("Rope_Core").value;

let grade = document.getElementById("Rope_Grade").value;



// Get Recommended Diameter
let recommended = getRecommendedRopeDia(
    MBL_kN,
    core,
    grade
);

// Validate recommended diameter availability
if (!recommended) {
    alert("Required MBL exceeds the available Rope Table range.");
    return;
}


    // ==============================================
    // PRESERVE MANUFACTURER SELECTED ROPE DIAMETER
    // ==============================================

    const existingManufacturerInput = document.getElementById(
        "Rope_Manufacturer_Dia"
    );

    // First priority: Existing manually entered value
    let manufacturerDia = "";

    if (
        existingManufacturerInput &&
        existingManufacturerInput.value.trim() !== ""
    ) {

        manufacturerDia = existingManufacturerInput.value.trim();

    }

    // Second priority: Value restored from saved project
    else if (
        window.HP_RestoredManufacturerRopeDia !== undefined &&
        window.HP_RestoredManufacturerRopeDia !== null &&
        window.HP_RestoredManufacturerRopeDia !== ""
    ) {

        manufacturerDia = window.HP_RestoredManufacturerRopeDia;

    }

    // Third priority: Recommended diameter
    else {

        manufacturerDia = recommended.dia;

    }

    // Get manufacturer rope strength
    let manufacturerStrength = getManufacturerRopeStrength(
        Number(manufacturerDia),
        core,
        grade
    );

    // Store recommended diameter
    window.Rope_Recommended_Dia = recommended.dia;

    window.Rope_Required_MBL = MBL_kN;

    // Store selected manufacturer diameter
    window.HP_ManufacturerRopeDia = manufacturerDia;

    // Clear pending restored value
    window.HP_RestoredManufacturerRopeDia = null;

    // Synchronize Drum Diameter
    syncRopeDiameter();





    // Update input
    document.getElementById("Rope_M").value = M.toFixed(2);

    // Display results
    document.getElementById("Rope_Result").innerHTML = `

        <div class="sub-heading">
            Minimum Breaking Load Calculation
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Rated Load (C)</span>
                <strong>${C.toFixed(2)} t</strong>
            </div>

            <div class="calc-table-row">
                <span>Bottom Block / Hook Weight (W1)</span>
                <strong>${W1.toFixed(2)} t</strong>
            </div>

            <div class="calc-table-row">
                <span>Mass of Load (M = C + W1)</span>
                <strong>${M.toFixed(2)} t</strong>
            </div>

            <div class="calc-table-row">
                <span>Safety Factor (S)</span>
                <strong>${S}</strong>
            </div>

            <div class="calc-table-row">
                <span>Number of Falls (N)</span>
                <strong>${N}</strong>
            </div>

            <div class="calc-table-row">
                <span>Minimum Breaking Load (M × S / N)</span>
                <strong>${MBL_t.toFixed(2)} t</strong>
            </div>

            <div class="calc-table-row">
                <span>Minimum Breaking Load in kN</span>
                <strong>${MBL_kN.toFixed(2)} kN</strong>
            </div>

        </div>
		
		
<div class="sub-heading">
    Wire Rope Diameter Selection
</div>

 <div class="final-result">
            <h3>Required Minimum Breaking Load</h3>
            <h2>${MBL_t.toFixed(2)} t</h2>
            <p>${MBL_kN.toFixed(2)} kN</p>
        </div>

<div class="rope-dia-comparison">

    <!-- Recommended Diameter -->

    <div class="rope-dia-box recommended">

        <span class="rope-dia-label">
            Recommended Rope Dia.
        </span>

        <strong>${recommended.dia} mm</strong>

        <span class="rope-dia-strength">
            MBL: ${recommended.strength} kN
        </span>

        <span class="rope-dia-tag">
            AS PER ROPE TABLE
        </span>

    </div>


    
<!-- Manufacturer Selected Diameter -->

<div class="rope-dia-box manufacturer">

    <span class="rope-dia-label">
        Manufacturer Selected Rope Dia.
    </span>

    <div class="rope-manufacturer-input">

        <input type="number"
               id="Rope_Manufacturer_Dia"
               value="${manufacturerDia}"
               min="${recommended.dia}"
               step="1"
               oninput="updateManufacturerRope()">

        <span>mm</span>

    </div>

    <span class="rope-dia-strength"
          id="Manufacturer_Rope_MBL">
        MBL: ${manufacturerStrength} kN
    </span>

    <span class="rope-dia-tag"
          id="Manufacturer_Rope_Status">
        ACCEPTABLE
    </span>

</div>


</div>


       

    `;

}
function updateRopeMass() {

    // Read directly from Main Hoist HTML inputs
    let C = Number(document.getElementById("C").value);
    let W1 = Number(document.getElementById("W1").value);

    let M = C + W1;

    if (!Number.isFinite(M) || M <= 0) {
        document.getElementById("Rope_M").value = "";
        return;
    }

    document.getElementById("Rope_M").value = M.toFixed(2);
}

// ==============================================
//       ROPE DRUM & SHEAVE CALCULATION
// ==============================================


// ==============================================
//   AUTOMATIC ROPE DIA. LINKING
//   WIRE ROPE → DRUM & SHEAVE
// ==============================================

function getSelectedRopeDiameter() {

    // Get Recommended Diameter
    const recommendedDia = Number(
        window.Rope_Recommended_Dia
    );

    if (!Number.isFinite(recommendedDia) ||
        recommendedDia <= 0) {

        alert("Please calculate Wire Rope Diameter first.");
        return null;
    }

    // Get Manufacturer Diameter Input
    const manufacturerInput = document.getElementById(
        "Rope_Manufacturer_Dia"
    );

    let selectedDia = recommendedDia;
    let selectionType = "Recommended";

    // Check whether Manufacturer Diameter is entered
    if (manufacturerInput &&
        manufacturerInput.value.trim() !== "") {

        const manufacturerDia = Number(
            manufacturerInput.value
        );

        if (!Number.isFinite(manufacturerDia) ||
            manufacturerDia <= 0) {

            alert("Please enter a valid Manufacturer Rope Diameter.");
            return null;
        }

        selectedDia = manufacturerDia;
        selectionType = "Manufacturer Selected";
    }

    // Update Rope Drum & Sheave Input
    document.getElementById("Dr").value = selectedDia;
	updateDrumPitch();

    return {
        dia: selectedDia,
        type: selectionType
    };
}

function calcRopeSheave() {
	
	
	 // Automatically Select Wire Rope Diameter
    const ropeSelection = getSelectedRopeDiameter();

    if (!ropeSelection) return;

    let d = ropeSelection.dia;

    

    // Validation
    if (!Number.isFinite(d) || d <= 0) {
        alert("Please enter a valid Wire Rope Diameter.");
        return;
    }

    // ==========================================
    // ROPE DRUM DIAMETER
    // ==========================================

    // Minimum Bottom Groove Diameter
    let Drum_Dia = 17 * d;


    // ==========================================
    // SHEAVE DIAMETER
    // ==========================================

    // Minimum Sheave Diameter
    // IS 3938:1983 - Clause 6.2.1.2

    let Sheave_Dia = 17 * d;


    // Minimum Equalizer Sheave Diameter
    // IS 3938:1983 - Clause 6.2.1.6

    let Equalizer_Dia = 12 * d;


    // ==========================================
    // GROOVE DEPTH
    // ==========================================

    // IS 3938:1983 - Clause 6.2.1.1

    let Groove_Depth = 1.5 * d;


    // ==========================================
    // DISPLAY RESULTS
    // ==========================================

    document.getElementById("RopeSheave_Result").innerHTML = `



         <div class="calc-table-row">
    <span>Selected Wire Rope Diameter</span>
    <strong>${d} mm</strong>
</div>

<div class="calc-table-row">
    <span>Diameter Selection Basis</span>
    <strong>${ropeSelection.type}</strong>
</div>

        <div class="sub-heading">
            Rope Drum Diameter Selection
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Selected Wire Rope Diameter (d)</span>
                <strong>${d.toFixed(2)} mm</strong>
            </div>

            <div class="calc-table-row">
                <span>Minimum Bottom Groove Diameter (17 × d)</span>
                <strong>${Drum_Dia.toFixed(2)} mm</strong>
            </div>

        </div>


        <div class="sub-heading">
            Sheave Diameter Selection
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Minimum Sheave Diameter (17 × d)</span>
                <strong>${Sheave_Dia.toFixed(2)} mm</strong>
            </div>

            <div class="calc-table-row">
                <span>Minimum Equalizer Sheave Diameter (12 × d)</span>
                <strong>${Equalizer_Dia.toFixed(2)} mm</strong>
            </div>

        </div>


        <div class="sub-heading">
            Rope Groove Selection
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Depth of Groove (1.5 × d)</span>
                <strong>${Groove_Depth.toFixed(2)} mm</strong>
            </div>

        </div>


        <div class="final-result">

            <h3>Minimum Required Diameters</h3>

            <h2>${Drum_Dia.toFixed(2)} mm</h2>

            <p>
                Drum Bottom Groove Diameter
            </p>

        </div>

    `;

}



// ==============================================
//          ROPE DRUM LENGTH CALCULATION
// ==============================================


// ==============================================
//       ROPE DRUM PITCH SYNCHRONIZATION
//       IS 3938 - Minimum Rope Clearance
// ==============================================

let DrumPitchManualOverride = false;


// ==============================================
//       AUTOMATIC PITCH CALCULATION
// ==============================================

function updateDrumPitch() {

    let RopeDia = Number(
        document.getElementById("Dr").value
    );

    let PitchInput = document.getElementById("Drum_P");

    // Invalid rope diameter
    if (!Number.isFinite(RopeDia) || RopeDia <= 0) {
        PitchInput.value = "";
        return;
    }

    // Preserve manufacturer's manual pitch
    if (DrumPitchManualOverride) {
        return;
    }

    let Clearance;

    // IS 3938 Minimum Clearance Table

    if (RopeDia <= 12) {
        Clearance = 1.5;
    }
    else if (RopeDia <= 20) {
        Clearance = 2.0;
    }
    else if (RopeDia <= 29) {
        Clearance = 2.5;
    }
    else {
        Clearance = 3.0;
    }

    // Calculate Drum Pitch

    let Pitch = RopeDia + Clearance;

    PitchInput.value = Pitch.toFixed(2);
	
	// Synchronize with Rope Drum calculation
syncDrumPitchValue();

}


// ==============================================
//       MANUAL PITCH EDIT DETECTION
// ==============================================

document.getElementById("Drum_P").addEventListener("input", function () {

    DrumPitchManualOverride = true;

});


// ==============================================
//       RESTORE AUTOMATIC PITCH
// ==============================================

function resetDrumPitchAuto() {

    DrumPitchManualOverride = false;

    updateDrumPitch();

}


function calcDrumLength() {

    // ==========================================
    // GET INPUT PARAMETERS
    // ==========================================

    let H   = Number(document.getElementById("Drum_H").value);
    let N   = Number(document.getElementById("Drum_N").value);
    let D   = Number(document.getElementById("Drum_D").value);
    let p   = Number(document.getElementById("Drum_P").value);
    let G   = Number(document.getElementById("Drum_G").value);
    let ULC = Number(document.getElementById("Drum_ULC").value);
    let ULE = Number(document.getElementById("Drum_ULE").value);


    // ==========================================
    // INPUT VALIDATION
    // ==========================================

    if (
        !Number.isFinite(H) || H <= 0 ||
        !Number.isFinite(N) || N <= 0 ||
        !Number.isInteger(N) ||
        !Number.isFinite(D) || D <= 0 ||
        !Number.isFinite(p) || p <= 0 ||
        !Number.isFinite(G) || G < 0 ||
        !Number.isInteger(G) ||
        !Number.isFinite(ULC) || ULC < 0 ||
        !Number.isFinite(ULE) || ULE < 0
    ) {

        alert("Please enter valid Rope Drum parameters.");
        return;
    }


    // ==========================================
    // ACTIVE GROOVE CALCULATION
    // ==========================================

    let Active_Grooves = Math.ceil(
        (1000 * H * N) / (2 * Math.PI * D)
    );


    // ==========================================
    // TOTAL GROOVES ON EACH SIDE
    // ==========================================

    let Total_Grooves =  G + Active_Grooves;


    // ==========================================
    // GROOVED LENGTH
    // ==========================================

    let Grooved_Length = 2 * Total_Grooves * p;


    // ==========================================
    // UN-GROOVED END LENGTH
    // ==========================================

    let End_Length = ULE;


    // ==========================================
    // MINIMUM DRUM LENGTH
    // ==========================================

    let Drum_Length =
        Grooved_Length + ULC + End_Length;


    // ==========================================
    // DISPLAY RESULTS
    // ==========================================

    document.getElementById("DrumLength_Result").innerHTML = `

        <!-- ================================== -->
        <!-- ACTIVE GROOVE CALCULATION          -->
        <!-- ================================== -->

        <div class="sub-heading">
            Active Groove Calculation
        </div>

        <div class="calculation-table">

            <div class="calc-table-row formula-row">

                <span>Formula</span>

                <strong>
                    ⌈(1000 × H × N) / (2 × π × D)⌉
                </strong>

            </div>

            <div class="calc-table-row calculation-row">

                <span>Substituting Values</span>

                <strong>
                    ⌈(1000 × ${H} × ${N}) / (2 × π × ${D})⌉
                </strong>

            </div>

            <div class="calc-table-row result-row">

                <span>Total Active Grooves Required on Each Side</span>

                <strong>${Active_Grooves} Nos.</strong>

            </div>


            <div class="calc-table-row formula-row">

                <span>Formula</span>

                <strong> G + Active Grooves</strong>

            </div>

            <div class="calc-table-row calculation-row">

                <span>Substituting Values</span>

                <strong>
                     ${G} + ${Active_Grooves}
                </strong>

            </div>

            <div class="calc-table-row result-row">

                <span>Total Grooves on Each Side</span>

                <strong>${Total_Grooves} Nos.</strong>

            </div>

        </div>


        <!-- ================================== -->
        <!-- GROOVED LENGTH CALCULATION         -->
        <!-- ================================== -->

        <div class="sub-heading">
            Grooved Length Calculation
        </div>

        <div class="calculation-table">

            <div class="calc-table-row formula-row">

                <span>Formula</span>

                <strong>
                    2 × Total Grooves × Pitch
                </strong>

            </div>

            <div class="calc-table-row calculation-row">

                <span>Substituting Values</span>

                <strong>
                    2 × ${Total_Grooves} × ${p}
                </strong>

            </div>

            <div class="calc-table-row result-row">

                <span>Total Grooved Length</span>

                <strong>
                    ${Grooved_Length.toFixed(2)} mm
                </strong>

            </div>

        </div>


        <!-- ================================== -->
        <!-- MINIMUM DRUM LENGTH CALCULATION    -->
        <!-- ================================== -->

        <div class="sub-heading">
            Minimum Drum Length Calculation
        </div>

        <div class="calculation-table">

            <div class="calc-table-row formula-row">

                <span>Formula</span>

                <strong>
                    Grooved Length + ULC +  ULE
                </strong>

            </div>

            <div class="calc-table-row calculation-row">

                <span>Substituting Values</span>

                <strong>
                    ${Grooved_Length.toFixed(2)} + ${ULC} +  ${ULE}
                </strong>

            </div>

            <div class="calc-table-row result-row">

                <span>Minimum Drum Length</span>

                <strong>
                    ${Drum_Length.toFixed(2)} mm
                </strong>

            </div>

        </div>


        <!-- ================================== -->
        <!-- FINAL RESULT                       -->
        <!-- ================================== -->

        <div class="final-result">

            <h3>Minimum Required Rope Drum Length</h3>

            <h2>${Drum_Length.toFixed(2)} mm</h2>

            <p>
                ${(Drum_Length / 1000).toFixed(3)} m
            </p>

        </div>

    `;

}


// ==============================================
//             GEARBOX CALCULATION
// ==============================================





//===============================================
//       UPDATE GEARBOX MOTOR RATINGS
//===============================================

function updateGearboxMotorRatings(){

    let HT_MotorKW = getEffectiveMotorRating("HT");
    let CT_MotorKW = getEffectiveMotorRating("CT");


    let HT_Input = document.getElementById("GB_HT_MotorKW");

    let CT_Input = document.getElementById("GB_CT_MotorKW");


    if(HT_Input){

        HT_Input.value =
            HT_MotorKW !== null ? HT_MotorKW : "";

    }


    if(CT_Input){

        CT_Input.value =
            CT_MotorKW !== null ? CT_MotorKW : "";

    }

}



function calcGearbox() {

    // ==========================================
    // HT GEARBOX INPUTS
    // ==========================================

    let HT_PCD = Number(document.getElementById("GB_HT_PCD").value);
    let HT_RPM = Number(document.getElementById("GB_HT_RPM").value);
    let HT_V = Number(document.getElementById("GB_HT_V").value);
    let HT_N = Number(document.getElementById("GB_HT_N").value);
    let HT_MotorKW = getEffectiveMotorRating("HT");


    // ==========================================
    // CT GEARBOX INPUTS
    // ==========================================

    let CT_D = Number(document.getElementById("GB_CT_D").value);
    let CT_RPM = Number(document.getElementById("GB_CT_RPM").value);
    let CT_V = Number(document.getElementById("GB_CT_V").value);
    let CT_Open = Number(document.getElementById("GB_CT_Open").value);
    let CT_MotorKW = getEffectiveMotorRating("CT");


    // ==========================================
    // INPUT VALIDATION
    // ==========================================

    if(
    HT_MotorKW === null ||
    CT_MotorKW === null ||
    !Number.isFinite(HT_MotorKW) ||
    !Number.isFinite(CT_MotorKW)
){

    alert("Please calculate Hoisting and CT power first to determine motor ratings.");

    return;
}


    // ==========================================
    // HT GEARBOX CALCULATION
    // ==========================================

    // Required Gearbox Ratio

    let HT_RequiredRatio =
        (Math.PI * HT_PCD * HT_RPM) /
        (HT_V * 1000 * (HT_N / 2));


    // Mechanical Rating

    let HT_MechanicalKW = 1.5 * HT_MotorKW;


    // ==========================================
    // CT GEARBOX CALCULATION
    // ==========================================

    // Overall Required Gear Ratio

    let CT_OverallRatio =
        (Math.PI * CT_D * CT_RPM) /
        (CT_V * 1000);


    // Required Gearbox Ratio after Open Reduction

    let CT_RequiredRatio =
        CT_OverallRatio / CT_Open;


    // Mechanical Rating

    let CT_MechanicalKW = 1.5 * CT_MotorKW;


    // ==========================================
    // HT GEARBOX RESULTS
    // ==========================================

    document.getElementById("HT_Gearbox_Result").innerHTML = `

        <!-- REQUIRED GEARBOX RATIO -->

        <div class="sub-heading">
            Required Gearbox Ratio
        </div>

        <div class="calculation-table">

            <div class="calc-table-row formula-row">
                <span>Formula</span>
                <strong>
                    i = (π × PCD × RPM) / (V × 1000 × N/2)
                </strong>
            </div>

            <div class="calc-table-row calculation-row">
                <span>Substituting Values</span>
                <strong>
                    (π × ${HT_PCD} × ${HT_RPM}) /
                    (${HT_V} × 1000 × ${HT_N}/2)
                </strong>
            </div>

            <div class="calc-table-row result-row">
                <span>Required HT Gearbox Ratio</span>
                <strong>${HT_RequiredRatio.toFixed(2)} : 1</strong>
            </div>

        </div>


        <!-- MECHANICAL RATING -->

        <div class="sub-heading">
            Gearbox Mechanical Rating
        </div>

        <div class="calculation-table">

            <div class="calc-table-row formula-row">
                <span>Formula</span>
                <strong>
                    Gearbox Rating = 1.5 × Motor Rating
                </strong>
            </div>

            <div class="calc-table-row calculation-row">
                <span>Substituting Values</span>
                <strong>
                    1.5 × ${HT_MotorKW} kW
                </strong>
            </div>

            <div class="calc-table-row result-row">
                <span>Required Mechanical Rating</span>
                <strong>${HT_MechanicalKW.toFixed(2)} kW</strong>
            </div>

        </div>


        <!-- HT FINAL RESULT -->

        <div class="final-result">

            <h3>HT Required Gearbox Ratio</h3>

            <h2>${HT_RequiredRatio.toFixed(2)} : 1</h2>

            <h3>HT Gearbox Mechanical Rating</h3>

            <h2>${HT_MechanicalKW.toFixed(2)} kW</h2>

        </div>

    `;


    // ==========================================
    // CT GEARBOX RESULTS
    // ==========================================

    document.getElementById("CT_Gearbox_Result").innerHTML = `

        <!-- OVERALL GEAR RATIO -->

        <div class="sub-heading">
            Overall Required Gear Ratio
        </div>

        <div class="calculation-table">

            <div class="calc-table-row formula-row">
                <span>Formula</span>
                <strong>
                    i = (π × D × RPM) / (V × 1000)
                </strong>
            </div>

            <div class="calc-table-row calculation-row">
                <span>Substituting Values</span>
                <strong>
                    (π × ${CT_D} × ${CT_RPM}) /
                    (${CT_V} × 1000)
                </strong>
            </div>

            <div class="calc-table-row result-row">
                <span>Overall Required Gear Ratio</span>
                <strong>${CT_OverallRatio.toFixed(2)} : 1</strong>
            </div>

        </div>


        <!-- REQUIRED GEARBOX RATIO -->

        <div class="sub-heading">
            Required Gearbox Ratio
        </div>

        <div class="calculation-table">

            <div class="calc-table-row formula-row">
                <span>Formula</span>
                <strong>
                    Gearbox Ratio = Overall Ratio / Open Reduction
                </strong>
            </div>

            <div class="calc-table-row calculation-row">
                <span>Substituting Values</span>
                <strong>
                    ${CT_OverallRatio.toFixed(2)} / ${CT_Open}
                </strong>
            </div>

            <div class="calc-table-row result-row">
                <span>Required CT Gearbox Ratio</span>
                <strong>${CT_RequiredRatio.toFixed(2)} : 1</strong>
            </div>

        </div>


        <!-- MECHANICAL RATING -->

        <div class="sub-heading">
            Gearbox Mechanical Rating
        </div>

        <div class="calculation-table">

            <div class="calc-table-row formula-row">
                <span>Formula</span>
                <strong>
                    Gearbox Rating = 1.5 × Motor Rating
                </strong>
            </div>

            <div class="calc-table-row calculation-row">
                <span>Substituting Values</span>
                <strong>
                    1.5 × ${CT_MotorKW} kW
                </strong>
            </div>

            <div class="calc-table-row result-row">
                <span>Required Mechanical Rating</span>
                <strong>${CT_MechanicalKW.toFixed(2)} kW</strong>
            </div>

        </div>


        <!-- CT FINAL RESULT -->

        <div class="final-result">

            <h3>CT Required Gearbox Ratio</h3>

            <h2>${CT_RequiredRatio.toFixed(2)} : 1</h2>

            <h3>CT Gearbox Mechanical Rating</h3>

            <h2>${CT_MechanicalKW.toFixed(2)} kW</h2>

        </div>

    `;

}







// ==============================================
//             COUPLING CALCULATION
// ==============================================

function calcCoupling() {

    // ==========================================
    // GET INPUT DATA
    // ==========================================

    let HS = {
        P: Number(document.getElementById("CPL_HS_P").value),
        RPM: Number(document.getElementById("CPL_HS_RPM").value),
        K: Number(document.getElementById("CPL_HS_K").value)
    };

    let LS = {
        P: Number(document.getElementById("CPL_LS_P").value),
        RPM: Number(document.getElementById("CPL_LS_RPM").value),
        K: Number(document.getElementById("CPL_LS_K").value)
    };

    let CT = {
        P: Number(document.getElementById("CPL_CT_P").value),
        RPM: Number(document.getElementById("CPL_CT_RPM").value),
        K: Number(document.getElementById("CPL_CT_K").value)
    };


    // ==========================================
    // INPUT VALIDATION
    // ==========================================

    let allInputs = [HS, LS, CT];

    for (let item of allInputs) {

        if (
            !Number.isFinite(item.P) || item.P <= 0 ||
            !Number.isFinite(item.RPM) || item.RPM <= 0 ||
            !Number.isFinite(item.K) || item.K <= 0
        ) {

            alert("Please enter valid Coupling parameters.");
            return;
        }
    }


    // ==========================================
    // TORQUE CALCULATION
    // ==========================================

    function calculateTorque(data) {

        // T = (60 x P x 1000 x k) / (2 x PI x RPM)

        let Torque_Nm =
            (60 * data.P * 1000 * data.K) /
            (2 * Math.PI * data.RPM);

        // N-m to kgf-m conversion

        let Torque_kgm = Torque_Nm / 9.80665;

        return {
            Torque_Nm,
            Torque_kgm
        };
    }


    // ==========================================
    // CALCULATE ALL COUPLINGS
    // ==========================================

    let HS_Result = calculateTorque(HS);
    let LS_Result = calculateTorque(LS);
    let CT_Result = calculateTorque(CT);


    // ==========================================
    // RESULT ROW HELPER
    // ==========================================

    function resultRow(label, value, type = "") {

        return `
            <div class="calc-table-row ${type}">
                <span>${label}</span>
                <strong>${value}</strong>
            </div>
        `;
    }


    // ==========================================
    // COUPLING RESULT DISPLAY
    // ==========================================

    function couplingResult(title, data, result) {

        return `

            <div class="coupling-calculation-block">

                <div class="sub-heading">
                    ${title}
                </div>

                <div class="calculation-table">

                    ${resultRow(
                        "Torque Formula",
                        "T = (60 × P × 1000 × k) / (2 × π × N)",
                        "formula-row"
                    )}

                    ${resultRow(
                        "Substitution",
                        `(60 × ${data.P.toFixed(2)} × 1000 × ${data.K.toFixed(2)}) / (2 × π × ${data.RPM.toFixed(2)})`,
                        "calculation-row"
                    )}

                    ${resultRow(
                        "Minimum Coupling Torque",
                        `${result.Torque_Nm.toFixed(2)} N-m`,
                        "result-row"
                    )}

                    ${resultRow(
                        "Conversion Formula",
                        "T (kgf-m) = T (N-m) / 9.80665",
                        "formula-row"
                    )}

                    ${resultRow(
                        "Substitution",
                        `${result.Torque_Nm.toFixed(2)} / 9.80665`,
                        "calculation-row"
                    )}

                    ${resultRow(
                        "Minimum Coupling Rating",
                        `${result.Torque_kgm.toFixed(2)} kgf-m`,
                        "result-row"
                    )}

                </div>

            </div>

        `;
    }


    // ==========================================
    // DISPLAY HT RESULTS
    // ==========================================

    document.getElementById("HT_Coupling_Result").innerHTML = `

        ${couplingResult(
            "HT – HS Coupling (Motor & Gearbox)",
            HS,
            HS_Result
        )}

        ${couplingResult(
            "HT – LS Coupling (Gearbox & Rope Drum)",
            LS,
            LS_Result
        )}

        <div class="final-result">

            <h3>HT – LS Minimum Coupling Rating</h3>

            <h2>${LS_Result.Torque_kgm.toFixed(2)} kgf-m</h2>

            <p>${LS_Result.Torque_Nm.toFixed(2)} N-m</p>

        </div>

    `;


    // ==========================================
    // DISPLAY CT RESULTS
    // ==========================================

    document.getElementById("CT_Coupling_Result").innerHTML = `

        ${couplingResult(
            "CT Coupling (Motor & Gearbox)",
            CT,
            CT_Result
        )}

        <div class="final-result">

            <h3>CT Minimum Coupling Rating</h3>

            <h2>${CT_Result.Torque_kgm.toFixed(2)} kgf-m</h2>

            <p>${CT_Result.Torque_Nm.toFixed(2)} N-m</p>

        </div>

    `;

}






// ==============================================
//          CROSS TRAVEL WHEEL CALCULATION
// ==============================================

// ==============================================
//       CT WHEEL CAPACITY & WEIGHT SYNCHRONIZATION
// ==============================================

function updateCTWheelInputs() {

    // ------------------------------------------
    // CAPACITY: Tons to kg
    // ------------------------------------------

    let CapacityTon = Number(
        document.getElementById("C").value
    );

    let CapacityKg = CapacityTon * 1000;

    document.getElementById("CTW_Capacity").value =
        Number.isFinite(CapacityKg) ? CapacityKg : "";


    // ------------------------------------------
    // HOIST WEIGHT: Tons to kg
    // ------------------------------------------

    let WeightTon = Number(
        document.getElementById("W2").value
    );

    let WeightKg = WeightTon * 1000;

    document.getElementById("CTW_HoistWeight").value =
        Number.isFinite(WeightKg) ? WeightKg : "";

}


// ==============================================
//       AUTO UPDATE & INITIAL UPDATE
// ==============================================

function initializeCTWheelSync() {

    // Initial update on page load
    updateCTWheelInputs();

    // Trigger update whenever input changes
    document.getElementById("C").addEventListener(
        "input", updateCTWheelInputs
    );

    document.getElementById("W2").addEventListener(
        "input", updateCTWheelInputs
    );

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded", initializeCTWheelSync
    );

} else {

    initializeCTWheelSync();

}


// ==============================================
//       CT WHEEL CALCULATION
// ==============================================

function calcCTWheel() {

    // ==========================================
    // GET INPUT PARAMETERS
    // ==========================================

    let Capacity = Number(
        document.getElementById("CTW_Capacity").value
    );

    let HoistWeight = Number(
        document.getElementById("CTW_HoistWeight").value
    );

    let NoWheels = Number(
        document.getElementById("CTW_NoWheels").value
    );

    let FaceWidth = Number(
        document.getElementById("CTW_FaceWidth").value
    );


    // ==========================================
    // INPUT VALIDATION
    // ==========================================

    if (
        !Number.isFinite(Capacity) || Capacity <= 0 ||
        !Number.isFinite(HoistWeight) || HoistWeight < 0 ||
        !Number.isInteger(NoWheels) || NoWheels <= 0 ||
        !Number.isFinite(FaceWidth) || FaceWidth <= 0
    ) {
        alert("Please enter valid CT Wheel parameters.");
        return;
    }


    // ==========================================
    // STEP 1: TOTAL LOAD
    // ==========================================

    let TotalLoad = Capacity + HoistWeight;


    // ==========================================
    // STEP 2: LOAD PER CT WHEEL
    // ==========================================

    let WheelLoad = TotalLoad / NoWheels;


    // ==========================================
    // STEP 3: MINIMUM WHEEL DIAMETER
    // ==========================================

    let MinWheelDia = (1.5 * WheelLoad) / FaceWidth;


    // ==========================================
    // DISPLAY CALCULATIONS
    // ==========================================

    document.getElementById("CTWheel_Result").innerHTML = `

        <!-- STEP 1 -->

        <div class="sub-heading">
            1. Total Load Calculation
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Total Load (P)</span>
                <strong>Capacity + Hoist Weight</strong>
            </div>

            <div class="calc-table-row">
                <span>Substitution</span>
                <strong>
                    ${Capacity.toFixed(2)} + ${HoistWeight.toFixed(2)}
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Total Load (P)</span>
                <strong>${TotalLoad.toFixed(2)} kg</strong>
            </div>

        </div>


        <!-- STEP 2 -->

        <div class="sub-heading">
            2. Load per CT Wheel
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Formula</span>
                <strong>W = P / N</strong>
            </div>

            <div class="calc-table-row">
                <span>Where</span>
                <strong>
                    P = Total Load, N = Number of Wheels
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Substitution</span>
                <strong>
                    ${TotalLoad.toFixed(2)} / ${NoWheels}
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Load per CT Wheel (W)</span>
                <strong>${WheelLoad.toFixed(2)} kg</strong>
            </div>

        </div>


        <!-- STEP 3 -->

        <div class="sub-heading">
            3. Minimum CT Wheel Diameter
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Formula</span>
                <strong>Dmin = (1.5 × W) / a</strong>
            </div>

            <div class="calc-table-row">
                <span>Where</span>
                <strong>
                    W = Load per Wheel, a = Face Width
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Substitution</span>
                <strong>
                    (1.5 × ${WheelLoad.toFixed(2)}) / ${FaceWidth.toFixed(2)}
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Minimum Wheel Diameter</span>
                <strong>${MinWheelDia.toFixed(2)} mm</strong>
            </div>

        </div>


        <!-- FINAL RESULT -->

        <div class="final-result">

            <h3>Minimum CT Wheel Diameter</h3>

            <h2>${MinWheelDia.toFixed(2)} mm</h2>

            <p>
                Dmin = (1.5 × W) / a
            </p>

        </div>

    `;

}


// ==============================================
//      ROPE DRUM SHELL THICKNESS CALCULATION
// ==============================================
// ==============================================
//   ROPE DRUM LOAD SYNCHRONIZATION
// ==============================================

function updateRopeDrumLoad() {

    // Get Capacity and Bottom Block Weight (Tons)

    let Capacity = Number(
        document.getElementById("C").value
    );

    let BottomBlockWeight = Number(
        document.getElementById("W1").value
    );

    // Calculate Total Weight in Tons

    let TotalWeight = Capacity + BottomBlockWeight;

    // Convert Tons into Kg

    let TotalWeightKg = TotalWeight * 1000;

    // Update Rope Drum Load

    document.getElementById("RD_Q").value =
        TotalWeightKg.toFixed(2);

}

document.addEventListener("DOMContentLoaded", function () {
    updateRopeDrumLoad();
});

// ==============================================
//       DRUM PITCH VALUE SYNCHRONIZATION
// ==============================================

function syncDrumPitchValue() {

    const DrumPitch = document.getElementById("Drum_P");
    const RD_PITCH = document.getElementById("RD_PITCH");

    if (!DrumPitch || !RD_PITCH) return;

    // Transfer Drum Pitch value
    RD_PITCH.value = DrumPitch.value;

}
document.getElementById("Drum_P").addEventListener("input", function () {

    DrumPitchManualOverride = true;

    let Mode = document.getElementById("Drum_P_Mode");

    if (Mode) {
        Mode.textContent = "MANUAL";
        Mode.className = "pitch-mode manual";
    }

    // Synchronize manual value also
    syncDrumPitchValue();

});

function calcRopeDrumThickness() {

    // ==========================================
    // GET INPUT PARAMETERS
    // ==========================================

    let Q = Number(document.getElementById("RD_Q").value);
    let N = Number(document.getElementById("RD_N").value);
    let DOG = Number(document.getElementById("RD_DOG").value);
    let MA = Number(document.getElementById("RD_MA").value);
    let Sigma = Number(document.getElementById("RD_SIGMA").value);
    let Pitch = Number(document.getElementById("RD_PITCH").value);


    // ==========================================
    // INPUT VALIDATION
    // ==========================================

    if (
        !Number.isFinite(Q) || Q <= 0 ||
        !Number.isInteger(N) || N <= 0 ||
        !Number.isFinite(DOG) || DOG < 0 ||
        !Number.isFinite(MA) || MA < 0 ||
        !Number.isFinite(Sigma) || Sigma <= 0 ||
        !Number.isFinite(Pitch) || Pitch <= 0
    ) {
        alert("Please enter valid Rope Drum parameters.");
        return;
    }


    // ==========================================
    // STEP 1: MAXIMUM LOAD ON WIRE ROPE
    // ==========================================

    let RopeLoad = Q / N;


    // ==========================================
    // STEP 2: MINIMUM DRUM THICKNESS BELOW GROOVE
    // ==========================================

    let BaseThickness = RopeLoad / (Pitch * Sigma);


    // ==========================================
    // STEP 3: MINIMUM DRUM THICKNESS REQUIRED
    // ==========================================

    let MinThickness = BaseThickness + DOG + MA;


    // ==========================================
    // DISPLAY CALCULATIONS
    // ==========================================

    document.getElementById("RopeDrum_Result").innerHTML = `

        <!-- STEP 1 -->

        <div class="sub-heading">
            1. Maximum Load on Wire Rope
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Formula</span>
                <strong>q = Q / N</strong>
            </div>

            <div class="calc-table-row">
                <span>Where</span>
                <strong>
                    Q = Capacity and Bottom Block Weight,
                    N = Number of Falls
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Substitution</span>
                <strong>
                    ${Q.toFixed(2)} / ${N}
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Maximum Load on Wire Rope (q)</span>
                <strong>${RopeLoad.toFixed(2)} kg</strong>
            </div>

        </div>


        <!-- STEP 2 -->

        <div class="sub-heading">
            2. Minimum Drum Thickness Below Groove
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Formula</span>
                <strong>tb = q / (p × σcr)</strong>
            </div>

            <div class="calc-table-row">
                <span>Where</span>
                <strong>
                    q = Rope Load, p = Pitch of Groove,
                    σcr = Crushing Strength
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Substitution</span>
                <strong>
                    ${RopeLoad.toFixed(2)} /
                    (${Pitch.toFixed(2)} × ${Sigma.toFixed(2)})
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Thickness Below Groove (tb)</span>
                <strong>${BaseThickness.toFixed(2)} mm</strong>
            </div>

        </div>


        <!-- STEP 3 -->

        <div class="sub-heading">
            3. Minimum Drum Thickness Required
        </div>

        <div class="calculation-table">

            <div class="calc-table-row">
                <span>Formula</span>
                <strong>tmin = tb + DOG + MA</strong>
            </div>

            <div class="calc-table-row">
                <span>Where</span>
                <strong>
                    tb = Thickness Below Groove,
                    DOG = Depth of Groove,
                    MA = Machining Allowance
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Substitution</span>
                <strong>
                    ${BaseThickness.toFixed(2)} +
                    ${DOG.toFixed(2)} +
                    ${MA.toFixed(2)}
                </strong>
            </div>

            <div class="calc-table-row">
                <span>Minimum Drum Thickness</span>
                <strong>${MinThickness.toFixed(2)} mm</strong>
            </div>

        </div>


        <!-- FINAL RESULT -->

        <div class="final-result">

            <h3>Minimum Rope Drum Shell Thickness</h3>

            <h2>${MinThickness.toFixed(2)} mm</h2>

            <p>
                tmin = tb + DOG + MA
            </p>

        </div>

    `;

}




// synic tab button//////
/////////////////////////////
///////////////////////////////
//////////////////////////////

// ==============================================
//       CENTRAL LIVE DATA SYNCHRONIZATION
// ==============================================


// ----------------------------------------------
// UPDATE ALL ELEMENTS WITH SAME DATA-SYNC KEY
// ----------------------------------------------

function syncField(source) {

    const syncKey = source.dataset.sync;

    if (!syncKey) return;

    const elements = document.querySelectorAll(
        `[data-sync="${syncKey}"]`
    );

    elements.forEach(element => {

        if (element === source) return;

        element.value = source.value;

    });

}


// ----------------------------------------------
// INITIAL SYNCHRONIZATION
// ----------------------------------------------

function syncAllFields() {

    const elements = document.querySelectorAll("[data-sync]");

    const syncGroups = {};

    elements.forEach(element => {

        const key = element.dataset.sync;

        if (!syncGroups[key]) {
            syncGroups[key] = [];
        }

        syncGroups[key].push(element);

    });


    Object.values(syncGroups).forEach(group => {

        // First editable element becomes the source
        const source = group.find(element =>
            !element.readOnly && !element.disabled
        );

        if (!source) return;

        group.forEach(element => {

            if (element === source) return;

            element.value = source.value;

        });

    });

}


// ----------------------------------------------
// LIVE INPUT EVENT
// ----------------------------------------------

document.addEventListener("input", function(event) {

    const element = event.target;

    if (!element.matches("[data-sync]")) return;

    syncField(element);

});


// ----------------------------------------------
// CHANGE EVENT
// For Select, Date and other controls
// ----------------------------------------------

document.addEventListener("change", function(event) {

    const element = event.target;

    if (!element.matches("[data-sync]")) return;

    syncField(element);

});


// ----------------------------------------------
// PROGRAMMATIC VALUE UPDATE
// ----------------------------------------------

function setSyncedValue(syncKey, value) {

    const elements = document.querySelectorAll(
        `[data-sync="${syncKey}"]`
    );

    elements.forEach(element => {

        element.value = value;

    });

}


// ----------------------------------------------
// INITIALIZE AFTER HTML LOAD
// ----------------------------------------------

function initializeLiveSync() {

    syncAllFields();

}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeLiveSync
    );

} else {

    initializeLiveSync();

}
