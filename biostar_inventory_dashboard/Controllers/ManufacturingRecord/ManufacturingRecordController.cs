
using biostar_inventory_dashboard.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace biostar_inventory_dashboard.Controllers.ManufacturingRecord
{
    [Authorize]
    public class ManufacturingRecordController : Controller
    {
        private readonly ApiService _apiService;

        private readonly ILogger<ManufacturingRecordController> _logger;

        public ManufacturingRecordController(
            ApiService apiService,
            ILogger<ManufacturingRecordController> logger)
        {
            _apiService = apiService;
            _logger = logger;
        }


        // =====================================================
        // MR MASTER LIST PAGE
        // =====================================================

        [HttpGet]
        public IActionResult Index()
        {
            return View();
        }


        // =====================================================
        // CREATE MR MASTER PAGE
        // =====================================================

        [HttpGet]
        public IActionResult Create()
        {
            return View();
        }


        // =====================================================
        // EDIT MR MASTER PAGE
        // =====================================================

        [HttpGet]
        public IActionResult Edit(int id)
        {
            if (id <= 0)
            {
                return BadRequest("Invalid Manufacturing Record ID.");
            }

            ViewBag.MrId = id;

            return View();
        }


        // =====================================================
        // MR PREVIEW PAGE
        // =====================================================

        [HttpGet]
        public IActionResult Preview(int id)
        {
            if (id <= 0)
            {
                return BadRequest("Invalid Manufacturing Record ID.");
            }

            ViewBag.MrId = id;

            return View();
        }


        // =====================================================
        // GET MR MASTER LIST DATA
        // =====================================================

        [HttpGet("ManufacturingRecord/data")]
        [ResponseCache(
            NoStore = true,
            Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> GetList(
            string? search = null,
            string? templateType = null,
            string? status = null,
            string? productId = null,
            string? customerId = null,
            string? branchId = null)
        {
            try
            {
                var result = await _apiService
                    .GetManufacturingRecordsAsync(
                        search,
                        templateType,
                        status,
                        productId,
                        customerId,
                        branchId);

                return Content(
                    result,
                    "application/json");
            }
            catch (Exception ex)
            {
                return HandleApiError(
                    ex,
                    "Unable to load Manufacturing Records.");
            }
        }


        // =====================================================
        // GET MR MASTER DETAILS
        // =====================================================

        [HttpGet("ManufacturingRecord/{id:int}/details")]
        [ResponseCache(
            NoStore = true,
            Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> GetDetails(int id)
        {
            if (id <= 0)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Invalid Manufacturing Record ID."
                });
            }

            try
            {
                var result = await _apiService
                    .GetManufacturingRecordAsync(id);

                return Content(
                    result,
                    "application/json");
            }
            catch (Exception ex)
            {
                return HandleApiError(
                    ex,
                    "Unable to load Manufacturing Record.");
            }
        }


        // =====================================================
        // CREATE MR MASTER
        // =====================================================

        [HttpPost("ManufacturingRecord/save")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Save(
            [FromBody] JsonElement request)
        {
            if (request.ValueKind != JsonValueKind.Object)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Invalid Manufacturing Record data."
                });
            }

            try
            {
                var json = request.GetRawText();

                var result = await _apiService
                    .CreateManufacturingRecordAsync(json);

                return new ContentResult
                {
                    Content = result,
                    ContentType = "application/json",
                    StatusCode = 201
                };
            }
            catch (Exception ex)
            {
                return HandleApiError(
                    ex,
                    "Unable to save Manufacturing Record.");
            }
        }


        // =====================================================
        // UPDATE MR MASTER
        // =====================================================

        [HttpPut("ManufacturingRecord/{id:int}")]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Update(
            int id,
            [FromBody] JsonElement request)
        {
            if (id <= 0 ||
                request.ValueKind != JsonValueKind.Object)
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Invalid Manufacturing Record data."
                });
            }

            try
            {
                var json = request.GetRawText();

                var result = await _apiService
                    .UpdateManufacturingRecordAsync(
                        id,
                        json);

                return Content(
                    result,
                    "application/json");
            }
            catch (Exception ex)
            {
                return HandleApiError(
                    ex,
                    "Unable to update Manufacturing Record.");
            }
        }


        // =====================================================
        // SHARED API ERROR HANDLING
        // =====================================================


        // =====================================================
        // SEARCH FINISHED PRODUCTS
        // =====================================================

        [HttpGet("ManufacturingRecord/products")]
        public async Task<IActionResult> GetProducts(
            string? search = null,
            int page = 1)
        {
            try
            {
                var result = await _apiService
                    .GetProductsAsync(
                        page: Math.Max(1, page),
                        pageSize: 20,
                        search: search);

                return Json(result);
            }
            catch (Exception ex)
            {
                return HandleApiError(
                    ex,
                    "Unable to load finished products.");
            }
        }


        // =====================================================
        // MATERIAL MASTER LOOKUP
        // =====================================================


        [HttpGet("ManufacturingRecord/materials")]
        [ResponseCache(
            NoStore = true,
            Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> GetMaterials(
            string? search = null,
            int? categoryId = null,
            int? subCategoryId = null,
            int page = 1,
            int? excludeCategoryId = null)
        {
            try
            {
                var result = await _apiService.GetMaterialsAsync(
                    page: Math.Max(1, page),
                    pageSize: 20,
                    search: search,
                    categoryId: categoryId,
                    subCategoryId: subCategoryId,
                    status: true,
                    excludeCategoryId: excludeCategoryId
                );

                return Content(result, "application/json");
            }
            catch (Exception ex)
            {
                return HandleApiError(
                    ex,
                    "Failed to load materials.");
            }
        }



        // =====================================================
        // MR RAW MATERIAL STOCK AVAILABILITY
        // =====================================================

        [HttpGet("ManufacturingRecord/material-stock")]
        [ResponseCache(
            NoStore = true,
            Location = ResponseCacheLocation.None)]
        public async Task<IActionResult> GetMaterialStock(
            string? search = null,
            string? branchId = null,
            int? categoryId = null,
            int? subCategoryId = null)
        {
            try
            {
                var selectedBranch =
                    branchId?.Trim() ?? "";

                // Empty branch means all warehouses.
                if (string.Equals(
                    selectedBranch,
                    "ALL",
                    StringComparison.OrdinalIgnoreCase))
                {
                    selectedBranch = "";
                }

                var result = await _apiService
                    .GetConsolidatedRawMaterialInventoryAsync(
                        search: search?.Trim() ?? "",
                        branchId: selectedBranch,
                        categoryId: categoryId,
                        subCategoryId: subCategoryId
                    );

                return Content(
                    result,
                    "application/json");
            }
            catch (Exception ex)
            {
                return HandleApiError(
                    ex,
                    "Unable to load raw material stock availability.");
            }
        }



        // =====================================================
        // GET CUSTOMERS
        // =====================================================



        [HttpGet("ManufacturingRecord/customers")]
        public async Task<IActionResult> GetCustomers()
        {
            try
            {
                var result = await _apiService.GetPartnersAsync();

                using var document = JsonDocument.Parse(result);

                var customers = document.RootElement
                    .EnumerateArray()

                    // Active customers only
                    .Where(partner =>
                        partner.GetProperty("partner_type")
                            .GetString() == "CUSTOMER"
                        &&
                        partner.GetProperty("is_deleted")
                            .GetBoolean() == false
                    )

                    // Return only required information
                    .Select(partner => new
                    {
                        partner_id = partner
                            .GetProperty("partner_id")
                            .GetString(),

                        partner_name = partner
                            .GetProperty("partner_name")
                            .GetString(),

                        region = partner.TryGetProperty(
                            "region", out var region)
                            ? region.GetString() ?? ""
                            : "",

                        agent_id = partner.TryGetProperty(
                            "agent_id", out var agentId)
                            ? agentId.GetString() ?? ""
                            : "",

                        agent_name = partner.TryGetProperty(
                            "agent_name", out var agentName)
                            ? agentName.GetString() ?? ""
                            : ""
                    })

                    // Sort customers alphabetically
                    .OrderBy(partner => partner.partner_name)
                    .ThenBy(partner => partner.agent_name)
                    .ThenBy(partner => partner.partner_id)

                    .ToList();

                return Json(customers);
            }
            catch (Exception ex)
            {
                return HandleApiError(
                    ex,
                    "Unable to load customers."
                );
            }
        }




        // =====================================================
        // GET BRANCHES
        // =====================================================

        [HttpGet("ManufacturingRecord/branches")]
        public async Task<IActionResult> GetBranches()
        {
            try
            {
                var result = await _apiService
                    .GetBranchesAsync();

                return Json(result);
            }
            catch (Exception ex)
            {
                return HandleApiError(
                    ex,
                    "Unable to load branches.");
            }
        }

        private IActionResult HandleApiError(
            Exception ex,
            string fallbackMessage)
        {
            _logger.LogError(
                ex,
                "{Message}",
                fallbackMessage);

            if (ex is HttpRequestException httpException &&
                httpException.StatusCode.HasValue)
            {
                var statusCode =
                    (int)httpException.StatusCode.Value;

                var message = fallbackMessage;

                if (statusCode == 400 ||
                    statusCode == 404 ||
                    statusCode == 409)
                {
                    try
                    {
                        using var document =
                            JsonDocument.Parse(
                                httpException.Message);

                        if (document.RootElement.ValueKind ==
                            JsonValueKind.Object &&
                            document.RootElement.TryGetProperty(
                                "message",
                                out var messageProperty) &&
                            messageProperty.ValueKind ==
                            JsonValueKind.String)
                        {
                            message =
                                messageProperty.GetString()
                                ?? fallbackMessage;
                        }
                    }
                    catch (JsonException)
                    {
                        // Retain fallback message.
                    }
                }
                else if (statusCode == 401)
                {
                    message =
                        "Your session has expired. Please log in again.";
                }
                else if (statusCode == 403)
                {
                    message =
                        "You do not have permission to perform this action.";
                }

                return StatusCode(statusCode, new
                {
                    success = false,
                    message
                });
            }

            return StatusCode(500, new
            {
                success = false,
                message = fallbackMessage
            });
        }
    }
}
