// ======================================================
// FP PAGE 5 - BATCH PACKAGING RECORD
// ======================================================

const fpPage5Defaults = {

    samplingInstructions: [
        "Collect the representative sample from the mixer.",
        "Weigh 200g sample.",
        "Transfer the sample to plastic container.",
        "Transfer the collected sample to Laboratory."
    ],

    technicalSpecifications: [
        {
            category: "Physical Test",
            parameter: "Appearance",
            specification: "Fine powder"
        },
        {
            category: "Physical Test",
            parameter: "Color",
            specification: "Off-white to light brown"
        },
        {
            category: "Physical Test",
            parameter: "Odor",
            specification: "With characteristic odor"
        },
        {
            category: "Physical Test",
            parameter: "Moisture",
            specification: "NMT 6%"
        },
        {
            category: "Packaging",
            parameter: "Primary",
            specification: "Small BNPI Kraft Bag"
        }
    ],

    packagingInstructions: [
        "Ensure the CLEANED status label and line clearance.",
        "Ensure that the area is free from cleaning materials and chemical residues.",
        "Ensure that the area is clear of any items, debris, or materials from previous production and anything not related to the current product.",
        "Batch must be released from Quality Control for packaging.",
        "Make sure that all packaging materials, like PE bag, Thick Aluminum Foil, Kraft Bag, Cable Tie and Labels are available in line according to packaging order.",
        "Attach the approved label with Batch Number, Manufacturing Date and Expiration Date to the designated packaging material.",
        "Fill and weigh the Feed Premix according to the approved packaging quantity, using the specified primary packaging with PE liner.",
        "Seal the primary packaging.",
        "Attach the QC Passed Sticker with date and signature to finished goods.",
        "Transfer the Finished Goods to Finished Goods Staging Area.",
        "Dated evidence of the checks must be signed and recorded in the MR.",
        "Transfer the MR to the Production Supervisor/Head.",
        "Clean the area after packaging."
    ],

    equipment: [
        {
            name: "Weighing Scale",
            condition: "Good Condition"
        },
        {
            name: "Sewing Machine",
            condition: "Good Condition"
        },
        {
            name: "Coding Machine",
            condition: "Good Condition"
        }
    ],

    qcParameters: [
        "Primary Packaging",
        "Secondary Packaging",
        "Lot Number",
        "Manufacturing Date",
        "Expiration Date",
        "Label"
    ]
};


// ======================================================
// TEMPORARY SAMPLE PACKAGING MATERIALS
// Replace with actual Material Master API later.
// ======================================================

const fpPackagingMaterialMaster = [
    {
        id: "PM-001",
        name: "Small BNPI Kraft Bag",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 500, reserved: 100 },
            "1": { onHand: 300, reserved: 50 }
        }
    },
    {
        id: "PM-002",
        name: "25 kg Label",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 250, reserved: 50 },
            "1": { onHand: 150, reserved: 30 }
        }
    },
    {
        id: "PM-003",
        name: "PE Bag",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 100, reserved: 20 },
            "1": { onHand: 50, reserved: 10 }
        }
    },
    {
        id: "PM-004",
        name: "Thick Aluminum Foil",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 30, reserved: 10 },
            "1": { onHand: 10, reserved: 5 }
        }
    },
    {
        id: "PM-005",
        name: "Cable Tie",
        uom: "pcs",
        stock: {
            "ALL": { onHand: 0, reserved: 0 },
            "1": { onHand: 0, reserved: 0 }
        }
    }
];


// ======================================================
// HELPERS
// ======================================================

function fp5Escape(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function fp5DeleteButton() {

    return `
        <button type="button"
                class="btn btn-outline-danger btn-sm"
                onclick="removeFpPage5Row(this)">
            <i class="bi bi-trash"></i>
        </button>
    `;
}


function renumberFpPage5Rows(bodyId) {

    const body = document.getElementById(bodyId);

    if (!body) return;

    Array.from(body.rows).forEach((row, index) => {

        row.cells[0].textContent = index + 1;

    });

    const count = document.getElementById(
        "fpPackagingInstructionCount"
    );

    const packagingBody = document.getElementById(
        "fpPackagingInstructionBody"
    );

    if (count && packagingBody) {

        count.textContent =
            `${packagingBody.rows.length} of 13 instruction rows`;
    }
}


function removeFpPage5Row(button) {

    const row = button.closest("tr");
    const bodyId = row.parentElement.id;

    row.remove();

    renumberFpPage5Rows(bodyId);

    if (bodyId === "fpPackagingMaterialBody") {

        refreshFpPackagingStock();
    }
}


// ======================================================
// SAMPLING PROCEDURE
// ======================================================

function addFpSamplingInstruction(instruction = "") {

    const body = document.getElementById(
        "fpSamplingInstructionBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm fp-sampling-instruction"
                rows="2"
                placeholder="Enter sampling instruction..."
            >${fp5Escape(instruction)}</textarea>
        </td>

        <td class="text-center">
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);
}


// ======================================================
// TECHNICAL SPECIFICATIONS
// ======================================================

function addFpTechnicalSpecification(
    category = "",
    parameter = "",
    specification = ""
) {

    const body = document.getElementById(
        "fpTechnicalSpecificationBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-spec-category"
                   value="${fp5Escape(category)}"
                   placeholder="Category" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-spec-parameter"
                   value="${fp5Escape(parameter)}"
                   placeholder="Parameter" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-spec-value"
                   value="${fp5Escape(specification)}"
                   placeholder="Specification" />
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="Production only"
                   disabled />
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="QC only"
                   disabled />
        </td>

        <td class="text-center">
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);
}


// ======================================================
// PACKAGING PROCEDURE
// ======================================================

function addFpPackagingInstruction(
    instruction = "",
    responsible = ""
) {

    const body = document.getElementById(
        "fpPackagingInstructionBody"
    );

    if (!body) return;

    if (body.rows.length >= 13) {

        alert("Maximum of 13 packaging instructions allowed.");

        return;
    }

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm fp-packaging-instruction"
                rows="2"
                placeholder="Enter packaging instruction..."
            >${fp5Escape(instruction)}</textarea>
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="Production only"
                   disabled />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-packaging-responsible"
                   value="${fp5Escape(responsible)}"
                   placeholder="e.g. Line Leader" />
        </td>

        <td class="text-center">
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);
}


// ======================================================
// PACKAGING MATERIALS
// ======================================================

function addFpPackagingMaterial(
    materialId = "",
    requiredQty = ""
) {

    const body = document.getElementById(
        "fpPackagingMaterialBody"
    );

    if (!body) return;

    const options = fpPackagingMaterialMaster.map(material => {

        const selected =
            material.id === materialId ? "selected" : "";

        return `
            <option value="${fp5Escape(material.id)}"
                    ${selected}>
                ${fp5Escape(material.name)}
            </option>
        `;

    }).join("");

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <select
                class="form-select form-select-sm fp-pm-material"
                onchange="refreshFpPackagingStock()">

                <option value="">
                    Select Packaging Material
                </option>

                ${options}

            </select>
        </td>

        <td>
            <input type="number"
                   min="0"
                   step="0.001"
                   value="${fp5Escape(requiredQty)}"
                   class="form-control form-control-sm fp-pm-qty"
                   placeholder="0"
                   oninput="refreshFpPackagingStock()" />
        </td>

        <td>
            <input class="form-control form-control-sm fp-pm-uom"
                   disabled />
        </td>

        <td class="text-end fp-pm-onhand">—</td>

        <td class="text-end fp-pm-reserved">—</td>

        <td class="text-end fp-pm-available">—</td>

        <td class="text-end fp-pm-shortage">—</td>

        <td class="text-center fp-pm-status">
            <span class="badge bg-secondary">Pending</span>
        </td>

        <td class="text-center">
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);

    refreshFpPackagingStock();
}


// ======================================================
// PACKAGING STOCK AVAILABILITY
// ======================================================

function refreshFpPackagingStock() {

    const body = document.getElementById(
        "fpPackagingMaterialBody"
    );

    const warehouse = document.getElementById(
        "fpPackagingWarehouse"
    );

    if (!body || !warehouse) return;

    const warehouseId = warehouse.value;

    const rows = Array.from(body.rows);

    const requiredByMaterial = new Map();

    const countedMaterials = new Set();

    let requiredCount = 0;
    let availableCount = 0;
    let insufficientCount = 0;
    let noStockCount = 0;


    // Combine duplicate material requirements.

    rows.forEach(row => {

        const materialId =
            row.querySelector(".fp-pm-material").value;

        const qty = Math.max(
            0,
            Number(row.querySelector(".fp-pm-qty").value) || 0
        );

        if (!materialId || qty <= 0) return;

        requiredByMaterial.set(
            materialId,
            (requiredByMaterial.get(materialId) || 0) + qty
        );
    });


    // Evaluate stock per material.

    rows.forEach(row => {

        const materialId =
            row.querySelector(".fp-pm-material").value;

        const qty = Math.max(
            0,
            Number(row.querySelector(".fp-pm-qty").value) || 0
        );

        const material = fpPackagingMaterialMaster.find(
            x => x.id === materialId
        );

        const uom = row.querySelector(".fp-pm-uom");
        const onHandCell = row.querySelector(".fp-pm-onhand");
        const reservedCell = row.querySelector(".fp-pm-reserved");
        const availableCell = row.querySelector(".fp-pm-available");
        const shortageCell = row.querySelector(".fp-pm-shortage");
        const statusCell = row.querySelector(".fp-pm-status");

        row.classList.remove(
            "table-warning",
            "table-danger"
        );

        shortageCell.classList.remove("text-danger");

        if (!material) {

            uom.value = "";

            onHandCell.textContent = "—";
            reservedCell.textContent = "—";
            availableCell.textContent = "—";
            shortageCell.textContent = "—";

            statusCell.innerHTML = `
                <span class="badge bg-secondary">Pending</span>
            `;

            return;
        }

        const stock = material.stock[warehouseId];

        uom.value = material.uom;

        if (!stock) {

            onHandCell.textContent = "—";
            reservedCell.textContent = "—";
            availableCell.textContent = "—";
            shortageCell.textContent = "—";

            statusCell.innerHTML = `
                <span class="badge bg-secondary">Unknown</span>
            `;

            return;
        }

        const onHand = stock.onHand;
        const reserved = stock.reserved;

        const available = Math.max(
            0,
            onHand - reserved
        );

        onHandCell.textContent = onHand.toFixed(3);
        reservedCell.textContent = reserved.toFixed(3);
        availableCell.textContent = available.toFixed(3);

        if (qty <= 0) {

            shortageCell.textContent = "—";

            statusCell.innerHTML = `
                <span class="badge bg-secondary">Pending</span>
            `;

            return;
        }

        const totalRequired =
            requiredByMaterial.get(materialId) || 0;

        const shortage = Math.max(
            0,
            totalRequired - available
        );

        shortageCell.textContent = shortage.toFixed(3);

        const firstOccurrence =
            !countedMaterials.has(materialId);

        if (firstOccurrence) {

            requiredCount++;

            countedMaterials.add(materialId);
        }

        if (available <= 0) {

            if (firstOccurrence) noStockCount++;

            row.classList.add("table-danger");

            shortageCell.classList.add("text-danger");

            statusCell.innerHTML = `
                <span class="badge bg-danger">No Stock</span>
            `;

        } else if (shortage > 0.000001) {

            if (firstOccurrence) insufficientCount++;

            row.classList.add("table-warning");

            shortageCell.classList.add("text-danger");

            statusCell.innerHTML = `
                <span class="badge bg-warning text-dark">
                    Insufficient
                </span>
            `;

        } else {

            if (firstOccurrence) availableCount++;

            statusCell.innerHTML = `
                <span class="badge bg-success">Available</span>
            `;
        }
    });


    document.getElementById(
        "fpPackagingRequiredCount"
    ).textContent = requiredCount;

    document.getElementById(
        "fpPackagingAvailableCount"
    ).textContent = availableCount;

    document.getElementById(
        "fpPackagingInsufficientCount"
    ).textContent = insufficientCount;

    document.getElementById(
        "fpPackagingNoStockCount"
    ).textContent = noStockCount;


    const warning = document.getElementById(
        "fpPackagingShortageWarning"
    );

    const shortageCount =
        insufficientCount + noStockCount;

    warning.classList.toggle(
        "d-none",
        shortageCount === 0
    );

    warning.textContent =
        `${shortageCount} packaging material(s) have insufficient usable stock. ` +
        `You can still save this Manufacturing Record Master.`;


    document.getElementById(
        "fpPackagingStockUpdated"
    ).textContent =
        "Sample stock recalculated: " +
        new Date().toLocaleTimeString();
}


// ======================================================
// EQUIPMENT REQUIREMENTS
// ======================================================

function addFpPackagingEquipment(
    name = "",
    condition = "Good Condition"
) {

    const body = document.getElementById(
        "fpPackagingEquipmentBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-equipment-name"
                   value="${fp5Escape(name)}"
                   placeholder="Equipment name" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm fp-equipment-condition"
                   value="${fp5Escape(condition)}"
                   placeholder="Required condition" />
        </td>

        <td class="text-center">
            ${fp5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberFpPage5Rows(body.id);
}


// ======================================================
// QC INSPECTION PARAMETERS
// ======================================================

function initializeFpPackagingQc() {

    const body = document.getElementById(
        "fpPackagingQcBody"
    );

    if (!body) return;

    body.innerHTML = "";

    fpPage5Defaults.qcParameters.forEach(parameter => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <input type="text"
                       class="form-control form-control-sm fp-qc-parameter"
                       value="${fp5Escape(parameter)}" />
            </td>

            <td>
                <input class="form-control form-control-sm"
                       placeholder="QC inspection only"
                       disabled />
            </td>
        `;

        body.appendChild(row);
    });
}


// ======================================================
// INITIALIZE PAGE 5
// ======================================================

function initializeFpPage5() {

    const editor = document.getElementById(
        "fpPage5Editor"
    );

    if (!editor) return;

    // Prevent resetting values when navigating between pages.

    if (editor.dataset.initialized === "true") {

        return;
    }

    editor.dataset.initialized = "true";


    fpPage5Defaults.samplingInstructions.forEach(
        instruction => {

            addFpSamplingInstruction(instruction);
        }
    );


    fpPage5Defaults.technicalSpecifications.forEach(
        item => {

            addFpTechnicalSpecification(
                item.category,
                item.parameter,
                item.specification
            );
        }
    );


    fpPage5Defaults.packagingInstructions.forEach(
        instruction => {

            addFpPackagingInstruction(instruction);
        }
    );


    fpPage5Defaults.equipment.forEach(item => {

        addFpPackagingEquipment(
            item.name,
            item.condition
        );
    });


    // Illustrative planned quantities based on sample issued quantities; verify per master.

    addFpPackagingMaterial("PM-001", 20);
    addFpPackagingMaterial("PM-002", 21);


    initializeFpPackagingQc();

    refreshFpPackagingStock();
}


// ======================================================
// INITIAL PAGE LOAD
// ======================================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeFpPage5
    );

} else {

    initializeFpPage5();
}