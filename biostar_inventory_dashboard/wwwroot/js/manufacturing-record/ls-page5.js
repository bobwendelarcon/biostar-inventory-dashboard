// ======================================================
// LS PAGE 5 - BATCH PACKAGING RECORD
// ======================================================

const lsPage5Defaults = {
    "samplingInstructions": [
        "Collect the representative sample from the mixer.",
        "Measure 100 mL sample using graduated cylinder.",
        "Transfer the sample to amber bottle.",
        "Transfer the collected sample to Laboratory."
    ],
    "technicalSpecifications": [
        {
            "category": "Physical Test",
            "parameter": "Appearance",
            "specification": "Turbid liquid"
        },
        {
            "category": "Physical Test",
            "parameter": "Color",
            "specification": "Orange"
        },
        {
            "category": "Physical Test",
            "parameter": "Odor",
            "specification": "With characteristic odor"
        },
        {
            "category": "Physical Test",
            "parameter": "pH",
            "specification": "6 - 8"
        },
        {
            "category": "Packaging",
            "parameter": "Primary",
            "specification": "20 L White Round Container"
        }
    ],
    "packagingInstructions": [
        "Ensure the CLEANED status label and line clearance before starting a new batch product.",
        "Ensure that the area is free from cleaning materials and chemical residues.",
        "Ensure that the area is clear of any items, debris, or materials from previous production and anything not related to the current product.",
        "Batch must be released from Quality Control for packaging.",
        "Make sure that all packaging materials, like dome type bottle and cap, corrugated box, labels are available in line according to packaging order.",
        "Turn on the automatic filling machine.",
        "Set the filling and capping of WIPEOUT.",
        "After capping, the production personnel must transfer the filled gallon with cap to the induction sealing machine.",
        "After induction sealing, attach the approved label with Lot Number, Mfg. date and Exp. Date.",
        "The Line Leader/QC inspector must check if the bottle is filled and tightly closed.",
        "Attach the QC Passed Sticker on the box.",
        "Transfer the Finished Goods to Finished Goods Staging Area.",
        "Dated evidence of the checks must be signed and recorded in the BMR.",
        "Transfer the BMR to the Production Supervisor/Manager.",
        "Clean the area after packaging."
    ],
    "equipment": [
        {
            "name": "Filling Machine",
            "condition": "Good Condition"
        },
        {
            "name": "Induction Sealing Machine",
            "condition": "Good Condition"
        },
        {
            "name": "Coding Machine",
            "condition": "Good Condition"
        }
    ],
    "qcParameters": [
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

const lsPackagingMaterialMaster = [
    {
        "id": "LS-PM-001",
        "name": "20 L White Round Container",
        "uom": "pcs",
        "stock": {
            "ALL": {
                "onHand": 50,
                "reserved": 10
            },
            "1": {
                "onHand": 20,
                "reserved": 5
            }
        }
    },
    {
        "id": "LS-PM-002",
        "name": "20 L Label",
        "uom": "pcs",
        "stock": {
            "ALL": {
                "onHand": 15,
                "reserved": 8
            },
            "1": {
                "onHand": 8,
                "reserved": 4
            }
        }
    }
];


// ======================================================
// HELPERS
// ======================================================

function ls5Escape(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}


function ls5DeleteButton() {

    return `
        <button type="button"
                class="btn btn-outline-danger btn-sm"
                onclick="removeLsPage5Row(this)">
            <i class="bi bi-trash"></i>
        </button>
    `;
}


function renumberLsPage5Rows(bodyId) {

    const body = document.getElementById(bodyId);

    if (!body) return;

    Array.from(body.rows).forEach((row, index) => {

        row.cells[0].textContent = index + 1;

    });

    const count = document.getElementById(
        "lsPackagingInstructionCount"
    );

    const packagingBody = document.getElementById(
        "lsPackagingInstructionBody"
    );

    if (count && packagingBody) {

        count.textContent =
            `${packagingBody.rows.length} of 15 instruction rows`;
    }
}


function removeLsPage5Row(button) {

    const row = button.closest("tr");
    const bodyId = row.parentElement.id;

    row.remove();

    renumberLsPage5Rows(bodyId);

    if (bodyId === "lsPackagingMaterialBody") {

        refreshLsPackagingStock();
    }
}


// ======================================================
// SAMPLING PROCEDURE
// ======================================================

function addLsSamplingInstruction(instruction = "") {

    const body = document.getElementById(
        "lsSamplingInstructionBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm ls-sampling-instruction"
                rows="2"
                placeholder="Enter sampling instruction..."
            >${ls5Escape(instruction)}</textarea>
        </td>

        <td class="text-center">
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);
}


// ======================================================
// TECHNICAL SPECIFICATIONS
// ======================================================

function addLsTechnicalSpecification(
    category = "",
    parameter = "",
    specification = ""
) {

    const body = document.getElementById(
        "lsTechnicalSpecificationBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-spec-category"
                   value="${ls5Escape(category)}"
                   placeholder="Category" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-spec-parameter"
                   value="${ls5Escape(parameter)}"
                   placeholder="Parameter" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-spec-value"
                   value="${ls5Escape(specification)}"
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
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);
}


// ======================================================
// PACKAGING PROCEDURE
// ======================================================

function addLsPackagingInstruction(
    instruction = "",
    responsible = ""
) {

    const body = document.getElementById(
        "lsPackagingInstructionBody"
    );

    if (!body) return;

    if (body.rows.length >= 15) {

        alert("Maximum of 15 packaging instructions allowed.");

        return;
    }

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <textarea
                class="form-control form-control-sm ls-packaging-instruction"
                rows="2"
                placeholder="Enter packaging instruction..."
            >${ls5Escape(instruction)}</textarea>
        </td>

        <td>
            <input class="form-control form-control-sm"
                   placeholder="Production only"
                   disabled />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-packaging-responsible"
                   value="${ls5Escape(responsible)}"
                   placeholder="e.g. Line Leader" />
        </td>

        <td class="text-center">
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);
}


// ======================================================
// PACKAGING MATERIALS
// ======================================================

function addLsPackagingMaterial(
    materialId = "",
    requiredQty = ""
) {

    const body = document.getElementById(
        "lsPackagingMaterialBody"
    );

    if (!body) return;

    const options = lsPackagingMaterialMaster.map(material => {

        const selected =
            material.id === materialId ? "selected" : "";

        return `
            <option value="${ls5Escape(material.id)}"
                    ${selected}>
                ${ls5Escape(material.name)}
            </option>
        `;

    }).join("");

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <select
                class="form-select form-select-sm ls-pm-material"
                onchange="refreshLsPackagingStock()">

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
                   value="${ls5Escape(requiredQty)}"
                   class="form-control form-control-sm ls-pm-qty"
                   placeholder="0"
                   oninput="refreshLsPackagingStock()" />
        </td>

        <td>
            <input class="form-control form-control-sm ls-pm-uom"
                   disabled />
        </td>

        <td class="text-end ls-pm-onhand">—</td>

        <td class="text-end ls-pm-reserved">—</td>

        <td class="text-end ls-pm-available">—</td>

        <td class="text-end ls-pm-shortage">—</td>

        <td class="text-center ls-pm-status">
            <span class="badge bg-secondary">Pending</span>
        </td>

        <td class="text-center">
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);

    refreshLsPackagingStock();
}


// ======================================================
// PACKAGING STOCK AVAILABILITY
// ======================================================

function refreshLsPackagingStock() {

    const body = document.getElementById(
        "lsPackagingMaterialBody"
    );

    const warehouse = document.getElementById(
        "lsPackagingWarehouse"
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
            row.querySelector(".ls-pm-material").value;

        const qty = Math.max(
            0,
            Number(row.querySelector(".ls-pm-qty").value) || 0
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
            row.querySelector(".ls-pm-material").value;

        const qty = Math.max(
            0,
            Number(row.querySelector(".ls-pm-qty").value) || 0
        );

        const material = lsPackagingMaterialMaster.find(
            x => x.id === materialId
        );

        const uom = row.querySelector(".ls-pm-uom");
        const onHandCell = row.querySelector(".ls-pm-onhand");
        const reservedCell = row.querySelector(".ls-pm-reserved");
        const availableCell = row.querySelector(".ls-pm-available");
        const shortageCell = row.querySelector(".ls-pm-shortage");
        const statusCell = row.querySelector(".ls-pm-status");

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
        "lsPackagingRequiredCount"
    ).textContent = requiredCount;

    document.getElementById(
        "lsPackagingAvailableCount"
    ).textContent = availableCount;

    document.getElementById(
        "lsPackagingInsufficientCount"
    ).textContent = insufficientCount;

    document.getElementById(
        "lsPackagingNoStockCount"
    ).textContent = noStockCount;


    const warning = document.getElementById(
        "lsPackagingShortageWarning"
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
        "lsPackagingStockUpdated"
    ).textContent =
        "Sample stock recalculated: " +
        new Date().toLocaleTimeString();
}


// ======================================================
// EQUIPMENT REQUIREMENTS
// ======================================================

function addLsPackagingEquipment(
    name = "",
    condition = "Good Condition"
) {

    const body = document.getElementById(
        "lsPackagingEquipmentBody"
    );

    if (!body) return;

    const row = document.createElement("tr");

    row.innerHTML = `
        <td class="text-center text-muted"></td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-equipment-name"
                   value="${ls5Escape(name)}"
                   placeholder="Equipment name" />
        </td>

        <td>
            <input type="text"
                   class="form-control form-control-sm ls-equipment-condition"
                   value="${ls5Escape(condition)}"
                   placeholder="Required condition" />
        </td>

        <td class="text-center">
            ${ls5DeleteButton()}
        </td>
    `;

    body.appendChild(row);

    renumberLsPage5Rows(body.id);
}


// ======================================================
// QC INSPECTION PARAMETERS
// ======================================================

function initializeLsPackagingQc() {

    const body = document.getElementById(
        "lsPackagingQcBody"
    );

    if (!body) return;

    body.innerHTML = "";

    lsPage5Defaults.qcParameters.forEach(parameter => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>
                <input type="text"
                       class="form-control form-control-sm ls-qc-parameter"
                       value="${ls5Escape(parameter)}" />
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

function initializeLsPage5() {

    const editor = document.getElementById(
        "lsPage5Editor"
    );

    if (!editor) return;

    // Prevent resetting values when navigating between pages.

    if (editor.dataset.initialized === "true") {

        return;
    }

    editor.dataset.initialized = "true";


    lsPage5Defaults.samplingInstructions.forEach(
        instruction => {

            addLsSamplingInstruction(instruction);
        }
    );


    lsPage5Defaults.technicalSpecifications.forEach(
        item => {

            addLsTechnicalSpecification(
                item.category,
                item.parameter,
                item.specification
            );
        }
    );


    lsPage5Defaults.packagingInstructions.forEach(
        instruction => {

            addLsPackagingInstruction(instruction);
        }
    );


    lsPage5Defaults.equipment.forEach(item => {

        addLsPackagingEquipment(
            item.name,
            item.condition
        );
    });


    // Illustrative planned quantities based on sample issued quantities; verify per master.

    addLsPackagingMaterial("LS-PM-001", 10);
    addLsPackagingMaterial("LS-PM-002", 11);


    initializeLsPackagingQc();

    refreshLsPackagingStock();
}


// ======================================================
// INITIAL PAGE LOAD
// ======================================================

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeLsPage5
    );

} else {

    initializeLsPage5();
}