using biostar_inventory_dashboard.Models;

using System.Text;
using System.Text.Json;

namespace biostar_inventory_dashboard.Services
{
    public class ApiService
    {
        private readonly HttpClient _httpClient;
        private readonly JsonSerializerOptions _jsonOptions;

        public ApiService(HttpClient httpClient)
        {
            _httpClient = httpClient;
            _jsonOptions = new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            };
        }

        //Dashboard

        public async Task<DashboardDto> GetDashboardAsync()
        {
            var response = await _httpClient.GetAsync("api/Dashboard");

            if (!response.IsSuccessStatusCode)
            {
                return new DashboardDto();
            }

            var json = await response.Content.ReadAsStringAsync();

            return JsonSerializer.Deserialize<DashboardDto>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            }) ?? new DashboardDto();
        }


        //PTP

        public async Task<string> GetPlanningShortagesAsync()
        {
            var response = await _httpClient.GetAsync("api/ProductToProduce/planning-shortages");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadAsStringAsync();
        }

        public async Task<string> CreateProductToProduceAsync(string json)
        {
            var content = new StringContent(json, System.Text.Encoding.UTF8, "application/json");
            var response = await _httpClient.PostAsync("api/ProductToProduce", content);
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadAsStringAsync();
        }

        public async Task<string> GetProductToProduceByIdAsync(long id)
        {
            var response = await _httpClient.GetAsync($"api/ProductToProduce/{id}");

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                throw new Exception(error);
            }

            return await response.Content.ReadAsStringAsync();
        }

        public async Task<PagedInventoryResponse> GetInventoryAsync(
    int page = 1,
    int pageSize = 30,
    string productId = "",
    string lot_no = "",
    string search = "",
    string warehouse = "",
    string category = "",
    string stockStatus = "",
    string expiryStatus = "",
    string months = "",
    string from = "",
    string to = "",
    string sortBy = "lot",
    string order = "desc")
        {
            var queryParams = new List<string>
    {
        $"page={page}",
        $"pageSize={pageSize}"
    };

            if (!string.IsNullOrWhiteSpace(productId))
            {
                queryParams.Add(
                    $"productId={Uri.EscapeDataString(productId)}"
                );
            }

            if (!string.IsNullOrWhiteSpace(lot_no))
                queryParams.Add($"lot_no={Uri.EscapeDataString(lot_no)}");

            if (!string.IsNullOrWhiteSpace(search))
                queryParams.Add($"search={Uri.EscapeDataString(search)}");

            if (!string.IsNullOrWhiteSpace(warehouse))
                queryParams.Add($"warehouse={Uri.EscapeDataString(warehouse)}");

            if (!string.IsNullOrWhiteSpace(category))
                queryParams.Add($"category={Uri.EscapeDataString(category)}");

            if (!string.IsNullOrWhiteSpace(stockStatus))
                queryParams.Add($"stockStatus={Uri.EscapeDataString(stockStatus)}");

            if (!string.IsNullOrWhiteSpace(expiryStatus))
                queryParams.Add($"expiryStatus={Uri.EscapeDataString(expiryStatus)}");

            if (!string.IsNullOrWhiteSpace(months))
                queryParams.Add($"months={Uri.EscapeDataString(months)}");

            if (!string.IsNullOrWhiteSpace(from))
                queryParams.Add($"from={Uri.EscapeDataString(from)}");

            if (!string.IsNullOrWhiteSpace(to))
                queryParams.Add($"to={Uri.EscapeDataString(to)}");
            if (!string.IsNullOrWhiteSpace(sortBy))
                queryParams.Add($"sortBy={Uri.EscapeDataString(sortBy)}");

            if (!string.IsNullOrWhiteSpace(order))
                queryParams.Add($"order={Uri.EscapeDataString(order)}");

            var url = "api/inventoryDisplay";

            if (queryParams.Any())
                url += "?" + string.Join("&", queryParams);

            var response = await _httpClient.GetAsync(url);

            if (!response.IsSuccessStatusCode)
                return new PagedInventoryResponse();

            var json = await response.Content.ReadAsStringAsync();

            return JsonSerializer.Deserialize<PagedInventoryResponse>(json, _jsonOptions)
                   ?? new PagedInventoryResponse();
        }





        //Raw material inventory


        public async Task<string> GetPurchasingSuppliersAsync()
        {
            var response =
                await _httpClient.GetAsync(
                    "api/purchasing/suppliers");

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }

        public async Task<string>
    GetPurchasingSuppliersByMaterialAsync(
        int materialId)
        {
            var response =
                await _httpClient.GetAsync(
                    $"api/purchasing/suppliers/by-material/{materialId}");

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }





        public async Task<string> GetRawMaterialInventoryAsync(
    string search = "",
    string branchId = "",
    int? categoryId = null,
    string stockStatus = "",
    string expiryStatus = "",
    string fromDate = "",
    string toDate = "")
        {
            var queryParams = new List<string>();

            if (!string.IsNullOrWhiteSpace(search))
            {
                queryParams.Add(
                    $"search={Uri.EscapeDataString(search)}");
            }

            if (!string.IsNullOrWhiteSpace(branchId))
            {
                queryParams.Add(
                    $"branchId={Uri.EscapeDataString(branchId)}");
            }

            if (categoryId.HasValue)
            {
                queryParams.Add(
                    $"categoryId={categoryId.Value}");
            }

            if (!string.IsNullOrWhiteSpace(stockStatus))
            {
                queryParams.Add(
                    $"stockStatus={Uri.EscapeDataString(stockStatus)}");
            }

            if (!string.IsNullOrWhiteSpace(expiryStatus))
            {
                queryParams.Add(
                    $"expiryStatus={Uri.EscapeDataString(expiryStatus)}");
            }

            if (!string.IsNullOrWhiteSpace(fromDate))
            {
                queryParams.Add(
                    $"fromDate={Uri.EscapeDataString(fromDate)}");
            }

            if (!string.IsNullOrWhiteSpace(toDate))
            {
                queryParams.Add(
                    $"toDate={Uri.EscapeDataString(toDate)}");
            }

            var url = "api/inventory/raw-materials";

            if (queryParams.Any())
            {
                url += "?" + string.Join("&", queryParams);
            }

            var response = await _httpClient.GetAsync(url);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }

        public async Task<string> GetRawMaterialTransactionsAsync(
      string search = "",
      string branchId = "",
      string movement = "",
      string transactionType = "",
      string fromDate = "",
      string toDate = "")
        {
            var query = new List<string>();

            if (!string.IsNullOrWhiteSpace(search))
            {
                query.Add(
                    $"Search={Uri.EscapeDataString(search)}");
            }

            if (!string.IsNullOrWhiteSpace(branchId))
            {
                query.Add(
                    $"BranchId={Uri.EscapeDataString(branchId)}");
            }

            if (!string.IsNullOrWhiteSpace(movement))
            {
                query.Add(
                    $"Movement={Uri.EscapeDataString(movement)}");
            }

            if (!string.IsNullOrWhiteSpace(transactionType))
            {
                query.Add(
                    $"TransactionType={Uri.EscapeDataString(transactionType)}");
            }

            if (!string.IsNullOrWhiteSpace(fromDate))
            {
                query.Add(
                    $"FromDate={Uri.EscapeDataString(fromDate)}");
            }

            if (!string.IsNullOrWhiteSpace(toDate))
            {
                query.Add(
                    $"ToDate={Uri.EscapeDataString(toDate)}");
            }

            var url =
                "api/inventory/raw-materials/transactions";

            if (query.Count > 0)
            {
                url += "?" + string.Join("&", query);
            }

            var response =
                await _httpClient.GetAsync(url);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }

        public async Task<string>
    GetRawMaterialTransactionDetailsAsync(
        int transactionId)
        {
            var response =
                await _httpClient.GetAsync(
                    $"api/inventory/raw-materials/transactions/{transactionId}");

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }


        public async Task<string>
    GetRawMaterialInventoryTransactionsAsync(int materialLotId)
        {
            var response = await _httpClient.GetAsync(
                $"api/inventory/raw-materials/{materialLotId}/transactions");

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }


        public async Task<string> GetTimeInMotionReportAsync()
        {
            var response =
                await _httpClient.GetAsync(
                    "api/reports/time-in-motion"
                );

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }

        public async Task<string>
    GetPurchasingLeadTimeReportAsync()
        {
            var response =
                await _httpClient.GetAsync(
                    "api/reports/purchasing-lead-time"
                );

            var content =
                await response.Content
                    .ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(
                    string.IsNullOrWhiteSpace(content)
                        ? "Failed to load Purchasing Lead Time report."
                        : content
                );
            }

            return content;
        }






        public async Task<string> TransferAsync(string jsonData)
        {
            var content = new StringContent(jsonData, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync("api/Inventory/transfer", content);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<string> AdjustAsync(string jsonData)
        {
            var content = new StringContent(jsonData, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync("api/Inventory/adjust", content);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }
        public async Task<string> GetHistoryAsync(string product_id, string lot_no, string branch_id)
        {
            var url =
                $"api/Inventory/history?product_id={Uri.EscapeDataString(product_id)}" +
                $"&lot_no={Uri.EscapeDataString(lot_no)}" +
                $"&branch_id={Uri.EscapeDataString(branch_id)}";

            var response = await _httpClient.GetAsync(url);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<PagedTransactionResponse> GetTransactionsAsync(
    int page = 1,
    int pageSize = 30,
    string lot_no = "",
    string search = "",
    string type = "",
    string from = "",
    string to = "",
    string scanned_by = "",
    string full_name = "",
    string reference = "",
    string warehouse = "",
    string order = "desc",
    string customer = "")
        {
            var url = $"api/Inventory?page={page}&pageSize={pageSize}";

            if (!string.IsNullOrWhiteSpace(lot_no))
                url += $"&lot_no={Uri.EscapeDataString(lot_no)}";

            if (!string.IsNullOrWhiteSpace(search))
                url += $"&search={Uri.EscapeDataString(search)}";

            if (!string.IsNullOrWhiteSpace(type))
                url += $"&type={Uri.EscapeDataString(type)}";

            if (!string.IsNullOrWhiteSpace(from))
                url += $"&from={Uri.EscapeDataString(from)}";

            if (!string.IsNullOrWhiteSpace(to))
                url += $"&to={Uri.EscapeDataString(to)}";

            if (!string.IsNullOrWhiteSpace(scanned_by))
                url += $"&scanned_by={Uri.EscapeDataString(scanned_by)}";

            if (!string.IsNullOrWhiteSpace(full_name))
                url += $"&full_name={Uri.EscapeDataString(full_name)}";

            if (!string.IsNullOrWhiteSpace(reference))
                url += $"&reference={Uri.EscapeDataString(reference)}";

            if (!string.IsNullOrWhiteSpace(warehouse))
                url += $"&warehouse={Uri.EscapeDataString(warehouse)}";

            if (!string.IsNullOrWhiteSpace(order))
                url += $"&order={Uri.EscapeDataString(order)}";

            if (!string.IsNullOrWhiteSpace(customer))
                url += $"&customer={Uri.EscapeDataString(customer)}";

            var response = await _httpClient.GetAsync(url);

            if (!response.IsSuccessStatusCode)
                return new PagedTransactionResponse();

            var json = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<PagedTransactionResponse>(json, _jsonOptions) ?? new PagedTransactionResponse();
        }



        public async Task<string> GetInventoryCategoriesAsync()
        {
            var response = await _httpClient.GetAsync("api/inventoryDisplay/categories");

            var content = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(content);

            return content;
        }

        // categories
        public async Task<List<Categories>> GetCategoriesAsync()
        {
            var response = await _httpClient.GetAsync("api/Category");

            if (!response.IsSuccessStatusCode)
                return new List<Categories>();

            var json = await response.Content.ReadAsStringAsync();
            return JsonSerializer.Deserialize<List<Categories>>(json, _jsonOptions) ?? new List<Categories>();
        }


        public async Task<bool> AddCategoryAsync(Categories category)
        {
            var json = JsonSerializer.Serialize(category);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync("api/Category", content);
            return response.IsSuccessStatusCode;
        }

        public async Task<bool> UpdateCategoryAsync(Categories category)
        {
            var json = JsonSerializer.Serialize(category);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync($"api/Category/{category.catg_id}", content);
            return response.IsSuccessStatusCode;
        }


        // products
        public async Task<ProductPagedResponse> GetProductsAsync(
     int page = 1,
     int pageSize = 50,
     string? search = null,
     string? categoryId = null,
     bool? status = null,
     string? source = null)
        {
            var url = $"api/Products?page={page}&pageSize={pageSize}";

            if (!string.IsNullOrWhiteSpace(search))
                url += $"&search={Uri.EscapeDataString(search)}";

            if (!string.IsNullOrWhiteSpace(categoryId))
                url += $"&categoryId={Uri.EscapeDataString(categoryId)}";

            if (status.HasValue)
                url += $"&status={status.Value.ToString().ToLower()}";

            if (!string.IsNullOrWhiteSpace(source))
                url += $"&source={Uri.EscapeDataString(source)}";

            var response = await _httpClient.GetAsync(url);
            var json = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(json);

            return JsonSerializer.Deserialize<ProductPagedResponse>(
                json,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }
            ) ?? new ProductPagedResponse();
        }
        public async Task<bool> AddProductAsync(object product)
        {
            var json = JsonSerializer.Serialize(product);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync("api/Products", content);
            return response.IsSuccessStatusCode;
        }

        public async Task<bool> UpdateProductAsync(string id, object product)
        {
            var json = JsonSerializer.Serialize(product);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync($"api/Products/{id}", content);
            return response.IsSuccessStatusCode;
        }

        //branches
        public async Task<List<dynamic>> GetBranchesAsync()
        {
            var response = await _httpClient.GetAsync("api/Branches");

            if (!response.IsSuccessStatusCode)
                return new List<dynamic>();

            var json = await response.Content.ReadAsStringAsync();

            return JsonSerializer.Deserialize<List<dynamic>>(json, _jsonOptions)
                   ?? new List<dynamic>();
        }

        public async Task<bool> AddBranchAsync(object branch)
        {
            var json = JsonSerializer.Serialize(branch);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync("api/Branches", content);
            return response.IsSuccessStatusCode;
        }

        public async Task<bool> UpdateBranchAsync(string id, object branch)
        {
            var json = JsonSerializer.Serialize(branch);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync($"api/Branches/{id}", content);
            return response.IsSuccessStatusCode;
        }


        //users

        public async Task<string> GetUsersAsync()
        {
            return await _httpClient.GetStringAsync("api/User");
        }

        public async Task<string> AddUserAsync(string jsonData)
        {
            var content = new StringContent(
                jsonData,
                System.Text.Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync("api/User", content);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> UpdateUserAsync(string id, string jsonData)
        {
            var content = new StringContent(
                jsonData,
                System.Text.Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PutAsync($"api/User/{id}", content);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> DeleteUserAsync(string id)
        {
            var response =
                await _httpClient.DeleteAsync(
                    $"api/User/{Uri.EscapeDataString(id)}");

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        // =====================================================
        // USER ACCESS POINTS
        // =====================================================

        public async Task<string> GetAvailableAccessPointsAsync()
        {
            var response =
                await _httpClient.GetAsync(
                    "api/User/available-access-points");

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<string> GetUserAccessPointsAsync(string userId)
        {
            var response =
                await _httpClient.GetAsync(
                    $"api/User/{Uri.EscapeDataString(userId)}/access-points");

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<string> SaveUserAccessPointsAsync(
            string userId,
            string jsonData)
        {
            var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            var response =
                await _httpClient.PutAsync(
                    $"api/User/{Uri.EscapeDataString(userId)}/access-points",
                    content);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<string> GetUserAccessCodesAsync(
            string userId)
        {
            var response =
                await _httpClient.GetAsync(
                    $"api/User/{Uri.EscapeDataString(userId)}/access-codes");

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


       
        //partner


        public async Task<string> GetPartnersAsync()
        {
            return await _httpClient.GetStringAsync("api/Partners");
        }

        public async Task<string> GetPartnersPagedAsync(
    string? search,
    string? type,
    string? region,
    bool? isDeleted,
    string? agentId,
    int page = 1,
    int pageSize = 50,
    string sort = "partner_id_asc")
        {
            var query = new List<string>
    {
        $"page={page}",
        $"pageSize={pageSize}"
    };

            if (!string.IsNullOrWhiteSpace(search))
                query.Add($"search={Uri.EscapeDataString(search)}");

            if (!string.IsNullOrWhiteSpace(type))
                query.Add($"type={Uri.EscapeDataString(type)}");

            if (!string.IsNullOrWhiteSpace(region))
                query.Add($"region={Uri.EscapeDataString(region)}");

            if (isDeleted.HasValue)
                query.Add($"isDeleted={isDeleted.Value.ToString().ToLower()}");

            if (!string.IsNullOrWhiteSpace(agentId))
                query.Add($"agentId={Uri.EscapeDataString(agentId)}");

            if (!string.IsNullOrWhiteSpace(sort))
                query.Add($"sort={Uri.EscapeDataString(sort)}");

            var url = "api/Partners/paged?" + string.Join("&", query);

            var response = await _httpClient.GetAsync(url);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> AddPartnerAsync(string jsonData)
        {
            var content = new StringContent(
                jsonData,
                System.Text.Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync("api/Partners", content);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> UpdatePartnerAsync(string id, string jsonData)
        {
            var content = new StringContent(
                jsonData,
                System.Text.Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PutAsync($"api/Partners/{id}", content);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> UpdateTransactionReferenceAsync(string jsonData)
        {
            var content = new StringContent(jsonData, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync("api/Inventory/UpdateReference", content);

            var responseBody = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(responseBody);

            return responseBody;
        }

        //login 

        public async Task<User?> LoginAsync(string username, string password)
        {
            var payload = new
            {
                username = username,
                password = password
            };

            var content = new StringContent(
                JsonSerializer.Serialize(payload),
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync("api/User/login", content);

            if (!response.IsSuccessStatusCode)
                return null;

            var json = await response.Content.ReadAsStringAsync();

            return JsonSerializer.Deserialize<User>(json, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });
        }




        //MyAccount

        public async Task<UserAccountDto?> GetUserByIdAsync(string userId)
        {
            var response = await _httpClient.GetAsync($"api/User/{Uri.EscapeDataString(userId)}");

            if (!response.IsSuccessStatusCode)
                return null;

            var json = await response.Content.ReadAsStringAsync();

            return JsonSerializer.Deserialize<UserAccountDto>(json, _jsonOptions);
        }


        public async Task<UserAccountDto?> GetMyAccountAsync()
        {
            var response = await _httpClient.GetAsync("api/User/me");

            if (!response.IsSuccessStatusCode)
                return null;

            var json = await response.Content.ReadAsStringAsync();

            return JsonSerializer.Deserialize<UserAccountDto>(
                json,
                _jsonOptions);
        }


        public async Task<bool> UpdateMyAccountAsync(string userId, UpdateMyAccountDto dto)
        {
            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync(
                $"api/User/UpdateMyAccount/{Uri.EscapeDataString(userId)}",
                content);

            return response.IsSuccessStatusCode;
        }

        public async Task<string?> UploadProfileImageAsync(string userId, IFormFile file)
        {
            using var form = new MultipartFormDataContent();

            using var stream = file.OpenReadStream();
            using var fileContent = new StreamContent(stream);

            fileContent.Headers.ContentType =
                new System.Net.Http.Headers.MediaTypeHeaderValue(
                    string.IsNullOrWhiteSpace(file.ContentType) ? "application/octet-stream" : file.ContentType);

            form.Add(fileContent, "file", file.FileName);

            var response = await _httpClient.PostAsync(
                $"api/User/UploadProfileImage/{Uri.EscapeDataString(userId)}",
                form);

            if (!response.IsSuccessStatusCode)
                return null;

            var json = await response.Content.ReadAsStringAsync();

            using var doc = JsonDocument.Parse(json);
            if (doc.RootElement.TryGetProperty("profile_image", out var profileImageProp))
            {
                return profileImageProp.GetString();
            }

            return null;
        }

        // daily order

        public async Task<string> GetDailyOrdersAsync(
      string? className,
      int? year,
      string? month,
      string? status,
      string? search,
      string? sortBy,
      string? sortDir,
      int page = 1,
      int pageSize = 50)
        {
            var query = new List<string>();

            if (!string.IsNullOrWhiteSpace(className))
                query.Add($"className={Uri.EscapeDataString(className)}");

            if (year.HasValue)
                query.Add($"year={year.Value}");

            if (!string.IsNullOrWhiteSpace(month))
                query.Add($"month={Uri.EscapeDataString(month)}");

            if (!string.IsNullOrWhiteSpace(status))
                query.Add($"status={Uri.EscapeDataString(status)}");

            if (!string.IsNullOrWhiteSpace(search))
                query.Add($"search={Uri.EscapeDataString(search)}");

            if (!string.IsNullOrWhiteSpace(sortBy))
                query.Add($"sortBy={Uri.EscapeDataString(sortBy)}");

            if (!string.IsNullOrWhiteSpace(sortDir))
                query.Add($"sortDir={Uri.EscapeDataString(sortDir)}");

            query.Add($"page={page}");
            query.Add($"pageSize={pageSize}");

            var url = "api/DailyOrders";

            if (query.Any())
                url += "?" + string.Join("&", query);

            return await _httpClient.GetStringAsync(url);
        }


        public async Task<string> GetDailyOrdersOverdueCountAsync()
        {
            return await _httpClient.GetStringAsync(
                "api/DailyOrders/overdue-count");
        }

        public async Task<string> GetDailyOrderDetailsAsync(long orderId)
        {
            return await _httpClient.GetStringAsync($"api/DailyOrders/{orderId}");
        }

        public async Task<string> AllocateDailyOrderAsync(long orderId, string json)
        {
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync(
                $"api/DailyOrders/{orderId}/allocate",
                content);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> ManualAllocateOrderAsync(
    long orderId,
    string json)
        {
            var content = new StringContent(
                json,
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync(
                $"api/DailyOrders/{orderId}/manual-allocate",
                content);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> MarkDailyOrderReadyForDispatchAsync(long orderId)
        {
            var response = await _httpClient.PostAsync($"api/DailyOrders/{orderId}/ready-for-dispatch", null);
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadAsStringAsync();
        }

        public async Task<string> UpdateDailyOrderAsync(long orderId, object request)
        {
            var json = JsonSerializer.Serialize(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync($"api/DailyOrders/{orderId}", content);
            response.EnsureSuccessStatusCode();

            return await response.Content.ReadAsStringAsync();
        }

        public async Task<string> DeleteDailyOrderAsync(long orderId)
        {
            var response = await _httpClient.DeleteAsync($"api/DailyOrders/{orderId}");

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> CreateDailyOrderAsync(object request)
        {
            var json = JsonSerializer.Serialize(request);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync("api/DailyOrders", content);
            response.EnsureSuccessStatusCode();

            return await response.Content.ReadAsStringAsync();
        }



        //public async Task<List<ProductLookupDto>> GetProductsLookupAsync(string? categoryId, string? search)
        //{
        //    var query = new List<string>();

        //    if (!string.IsNullOrWhiteSpace(categoryId))
        //        query.Add($"categoryId={Uri.EscapeDataString(categoryId)}");

        //    if (!string.IsNullOrWhiteSpace(search))
        //        query.Add($"search={Uri.EscapeDataString(search)}");

        //    var url = "api/Products/lookup";
        //    if (query.Any())
        //        url += "?" + string.Join("&", query);

        //    var response = await _httpClient.GetAsync(url);

        //    if (!response.IsSuccessStatusCode)
        //        return new List<ProductLookupDto>();

        //    var json = await response.Content.ReadAsStringAsync();
        //    return JsonSerializer.Deserialize<List<ProductLookupDto>>(json, _jsonOptions) ?? new List<ProductLookupDto>();
        //}


        public async Task<string> CompleteChecklistLineAsync(JsonElement data)
        {
            var response = await _httpClient.PostAsJsonAsync("api/deliveryChecklist/complete-line", data);

            var content = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(content);

            return content;
        }
        public async Task<List<ProductLookupDto>> GetProductsLookupAsync(string? categoryId, string? search)
        {
            var query = new List<string>();

            if (!string.IsNullOrWhiteSpace(categoryId))
                query.Add($"categoryId={Uri.EscapeDataString(categoryId)}");

            if (!string.IsNullOrWhiteSpace(search))
                query.Add($"search={Uri.EscapeDataString(search)}");

            var url = "api/Products/lookup";

            if (query.Any())
                url += "?" + string.Join("&", query);

            return await GetAsync<List<ProductLookupDto>>(url);
        }

        public async Task<string> GetChecklistListAsync(
     DateTime? date,
     string? status,
     string? truck,
     string? search,
     bool activeOnly = false)
        {
            var query = new List<string>();

            if (date.HasValue)
                query.Add($"date={date.Value:yyyy-MM-dd}");

            if (!string.IsNullOrWhiteSpace(status))
                query.Add($"status={Uri.EscapeDataString(status)}");

            if (!string.IsNullOrWhiteSpace(truck))
                query.Add($"truck={Uri.EscapeDataString(truck)}");

            if (!string.IsNullOrWhiteSpace(search))
                query.Add($"search={Uri.EscapeDataString(search)}");

            query.Add($"activeOnly={activeOnly.ToString().ToLowerInvariant()}");

            var url = "api/DeliveryChecklist/list";

            if (query.Any())
                url += "?" + string.Join("&", query);

            var response = await _httpClient.GetAsync(url);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> GetChecklistListAsync()
        {
            return await GetChecklistListAsync(
                null,
                null,
                null,
                null,
                false
            );
        }

        public async Task<string> GetReadyForChecklistAsync()
        {
            var response = await _httpClient.GetAsync("api/DeliveryChecklist/ready-for-checklist");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadAsStringAsync();
        }

        public async Task<string> GetChecklistDetailsAsync(long id)
        {
            var response = await _httpClient.GetAsync($"api/DeliveryChecklist/{id}");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadAsStringAsync();
        }

        public async Task<string> CreateChecklistAsync(
     object data,
     string createdBy)
        {
            var json = JsonSerializer.Serialize(data);
            var content = new StringContent(
                json,
                Encoding.UTF8,
                "application/json");

            var request = new HttpRequestMessage(
                HttpMethod.Post,
                "api/DeliveryChecklist/create");

            request.Content = content;
            request.Headers.Add("X-User-Id", createdBy);

            var response = await _httpClient.SendAsync(request);
            var responseBody = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(responseBody);

            return responseBody;
        }

        public async Task<string> DeleteChecklistAsync(long id)
        {
            var response = await _httpClient.PostAsync($"api/DeliveryChecklist/delete/{id}", null);
            var responseBody = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(responseBody);
            }

            return responseBody;
        }

        //confirm loading
        public async Task<string> ConfirmLoadingAsync(long id)
        {
            var response = await _httpClient.PostAsync($"api/DeliveryChecklist/confirm-loading/{id}", null);
            var body = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(body);

            return body;
        }

        public async Task<string> ReopenChecklistAsync(long checklistId)
        {
            var response = await _httpClient.PostAsync($"api/ChecklistOut/reopen/{checklistId}", null);

            var content = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(content);

            return content;
        }


        public async Task<string> ChangePasswordAsync(string userId, ChangePasswordDto dto)
        {
            var json = JsonSerializer.Serialize(dto);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync(
                $"api/User/ChangePassword/{Uri.EscapeDataString(userId)}",
                content);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        // return 

        public async Task<string> GetReturnsAsync(string status = "active")
        {
            var url = $"api/Returns?status={Uri.EscapeDataString(status)}";

            var response = await _httpClient.GetAsync(url);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }
        public async Task<string> GetReturnByIdAsync(long id)
        {
            var response = await _httpClient.GetAsync($"api/Returns/{id}");
            response.EnsureSuccessStatusCode();
            return await response.Content.ReadAsStringAsync();
        }

        public async Task<string> CreateReturnAsync(string json)
        {
            var content = new StringContent(json, System.Text.Encoding.UTF8, "application/json");
            var response = await _httpClient.PostAsync("api/Returns", content);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> ReleaseReturnForReprocessAsync(long id, string json)
        {
            var content = new StringContent(json, System.Text.Encoding.UTF8, "application/json");
            var response = await _httpClient.PostAsync($"api/Returns/{id}/release-reprocess", content);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> CancelReturnAsync(long id)
        {
            var response = await _httpClient.PostAsync($"api/Returns/{id}/cancel", null);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> SearchOutTransactionsForReturnAsync(string search = "", string lotNo = "")
        {
            var url =
                $"api/Inventory/search-out-for-return?search={Uri.EscapeDataString(search ?? "")}&lotNo={Uri.EscapeDataString(lotNo ?? "")}";

            var response = await _httpClient.GetAsync(url);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> GetRecentReturnsAsync(int limit = 5)
        {
            var response = await _httpClient.GetAsync($"api/Returns/recent?limit={limit}");
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        // end return

        // manual stockin

        public async Task<TResponse?> PostAsync<TRequest, TResponse>(string url, TRequest data)
        {
            var json = JsonSerializer.Serialize(data);

            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync(url, content);

            var responseString = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(responseString);
            }

            if (string.IsNullOrWhiteSpace(responseString))
                return default;

            return JsonSerializer.Deserialize<TResponse>(responseString, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });
        }

        public async Task<T?> GetAsync<T>(string url)
        {
            var response = await _httpClient.GetAsync(url);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            if (string.IsNullOrWhiteSpace(result))
                return default;

            return JsonSerializer.Deserialize<T>(result, new JsonSerializerOptions
            {
                PropertyNameCaseInsensitive = true
            });
        }

        public async Task<string> GetProductToProduceListAsync(
      int page = 1,
      int pageSize = 50,
      string status = "ACTIVE",
      string search = "")
        {
            var response = await _httpClient.GetAsync(
                $"api/ProductToProduce?page={page}&pageSize={pageSize}&status={Uri.EscapeDataString(status)}&search={Uri.EscapeDataString(search ?? "")}");

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }
        //ptp
        public async Task<string> DeleteProductToProduceLineAsync(long ptpLineId)
        {
            var response = await _httpClient.DeleteAsync($"api/ProductToProduce/line/{ptpLineId}");
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> StartProductToProduceLineAsync(long ptpLineId)
        {
            var response = await _httpClient.PostAsync($"api/ProductToProduce/line/{ptpLineId}/start", null);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> ProduceStockAsync(string json)
        {
            var response = await _httpClient.PostAsync(
                "api/ProductToProduce/produce",
                new StringContent(json, Encoding.UTF8, "application/json"));

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> GetAvailableLotsAsync(long orderId)
        {
            var response = await _httpClient.GetAsync(
                $"api/DailyOrders/{orderId}/available-lots"
            );

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<string> UpdateDailyOrderLineRequiredQtyAsync(
      long orderId,
      long orderLineId,
      object request)
        {
            var json = JsonSerializer.Serialize(request);

            var content = new StringContent(
                json,
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.PutAsync(
                $"api/DailyOrders/{orderId}/lines/{orderLineId}/required-qty",
                content);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> ClearDailyOrderLineAllocationAsync(
            long orderId,
            long orderLineId)
        {
            var response = await _httpClient.DeleteAsync(
                $"api/DailyOrders/{orderId}/lines/{orderLineId}/allocation");

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }
        public async Task<string> BackToAllocationDailyOrderAsync(long orderId)
        {
            var response = await _httpClient.PostAsync(
                $"api/DailyOrders/{orderId}/back-to-allocation",
                null);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }public async Task<string> AddDailyOrderLineAsync(
    long orderId,
    object request)
{
    var json = JsonSerializer.Serialize(request);

    var content = new StringContent(
        json,
        Encoding.UTF8,
        "application/json");

    var response = await _httpClient.PostAsync(
        $"api/DailyOrders/{orderId}/lines",
        content);

    var result = await response.Content.ReadAsStringAsync();

    if (!response.IsSuccessStatusCode)
        throw new Exception(result);

    return result;
}

        public async Task<string> DeleteDailyOrderLineAsync(
    long orderId,
    long orderLineId)
        {
            var response = await _httpClient.DeleteAsync(
                $"api/DailyOrders/{orderId}/lines/{orderLineId}");

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }
        

        public async Task<string> RenameLotAsync(string jsonData)
        {
            var content = new StringContent(jsonData, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync("api/ProductLotNumber/rename-lot", content);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> UpdateLotDatesAsync(string json)
        {
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync(
                "api/inventoryDisplay/update-lot-dates",
                content
            );

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> GetAvailableLotsForChecklistLineAsync(long checklistLineId)
        {
            var response = await _httpClient.GetAsync(
                $"api/DeliveryChecklist/available-lots-for-line/{checklistLineId}"
            );

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> UpdateChecklistLineLotAsync(JsonElement data)
        {
            var response = await _httpClient.PostAsJsonAsync(
                "api/DeliveryChecklist/update-line-lot",
                data
            );

            return await response.Content.ReadAsStringAsync();
        }

        public async Task<string> ReplaceChecklistLotsAsync(JsonElement data)
        {
            var response = await _httpClient.PostAsJsonAsync(
                "api/DeliveryChecklist/replace-checklist-lots",
                data
            );

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<string> CompleteChecklistCustomerAsync(JsonElement data)
        {
            var content = new StringContent(
                data.GetRawText(),
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.PostAsync(
                "api/DeliveryChecklist/complete-customer",
                content
            );

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> CompleteChecklistLinesAsync(JsonElement data)
        {
            var content = new StringContent(
                data.GetRawText(),
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.PostAsync(
                "api/DeliveryChecklist/complete-lines",
                content
            );

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> DeleteChecklistLineAsync(long checklistLineId)
        {
            var response = await _httpClient.PostAsync(
                $"api/DeliveryChecklist/delete-line/{checklistLineId}",
                null
            );

            var content = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(content);

            return content;
        }

        public async Task<string> GetProductStockLotsAsync(string productId)
        {
            var url = $"api/Products/{Uri.EscapeDataString(productId)}/stock-lots";

            var response = await _httpClient.GetAsync(url);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> UpdateProductStatusAsync(string productId, bool isDeleted)
        {
            var url = $"api/Products/{Uri.EscapeDataString(productId)}/status?isDeleted={isDeleted.ToString().ToLower()}";

            var response = await _httpClient.PutAsync(url, null);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<List<InventoryPrintSummaryDto>>
GetInventoryPrintSummaryAsync(
    string search = "",
    string warehouse = "",
    string categories = "",
    string stockStatus = "",
    string expiryStatus = "",
    string months = "",
    string from = "",
    string to = "",
    string sortBy = "lot",
    string order = "desc")
        {
            var queryParams = new List<string>();

            if (!string.IsNullOrWhiteSpace(search))
            {
                queryParams.Add(
                    $"search={Uri.EscapeDataString(search)}"
                );
            }

            if (!string.IsNullOrWhiteSpace(warehouse))
            {
                queryParams.Add(
                    $"warehouse={Uri.EscapeDataString(warehouse)}"
                );
            }

            if (!string.IsNullOrWhiteSpace(categories))
            {
                queryParams.Add(
                    $"categories={Uri.EscapeDataString(categories)}"
                );
            }

            if (!string.IsNullOrWhiteSpace(stockStatus))
            {
                queryParams.Add(
                    $"stockStatus={Uri.EscapeDataString(stockStatus)}"
                );
            }

            // Expiry filter
            if (!string.IsNullOrWhiteSpace(expiryStatus))
            {
                queryParams.Add(
                    $"expiryStatus={Uri.EscapeDataString(expiryStatus)}"
                );
            }

            // Remaining months filter
            if (!string.IsNullOrWhiteSpace(months))
            {
                queryParams.Add(
                    $"months={Uri.EscapeDataString(months)}"
                );
            }

            // Date filters
            if (!string.IsNullOrWhiteSpace(from))
            {
                queryParams.Add(
                    $"from={Uri.EscapeDataString(from)}"
                );
            }

            if (!string.IsNullOrWhiteSpace(to))
            {
                queryParams.Add(
                    $"to={Uri.EscapeDataString(to)}"
                );
            }

            // Sort field
            if (!string.IsNullOrWhiteSpace(sortBy))
            {
                queryParams.Add(
                    $"sortBy={Uri.EscapeDataString(sortBy)}"
                );
            }

            // Sort direction
            if (!string.IsNullOrWhiteSpace(order))
            {
                queryParams.Add(
                    $"order={Uri.EscapeDataString(order)}"
                );
            }

            var url =
                "api/inventoryDisplay/print-summary";

            if (queryParams.Any())
            {
                url += "?" + string.Join("&", queryParams);
            }

            var response =
                await _httpClient.GetAsync(url);

            var json =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(json);
            }

            return JsonSerializer.Deserialize<
                List<InventoryPrintSummaryDto>
            >(json, _jsonOptions)
            ?? new List<InventoryPrintSummaryDto>();
        }

        public async Task<string> GetAvailableLinesForChecklistAsync(long checklistId)
        {
            var response = await _httpClient.GetAsync(
                $"api/DeliveryChecklist/{checklistId}/available-lines");

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }
        public async Task<string> AddLinesToChecklistAsync(
    JsonElement data)
        {
            var content = new StringContent(
                data.GetRawText(),
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.PostAsync(
                "api/DeliveryChecklist/add-lines",
                content
            );

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> RemoveCustomerFromChecklistAsync(
    JsonElement data)
        {
            var content = new StringContent(
                data.GetRawText(),
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.PostAsync(
                "api/DeliveryChecklist/remove-customer",
                content
            );

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string>
    UpdateChecklistTripInfoAsync(JsonElement data)
        {
            var content = new StringContent(
                data.GetRawText(),
                Encoding.UTF8,
                "application/json"
            );

            var response = await _httpClient.PostAsync(
                "api/DeliveryChecklist/update-trip-info",
                content
            );

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<StockOverviewPagedResult> GetStockOverviewAsync(
       int page = 1,
       int pageSize = 25,
       string search = "",
       string warehouse = "",
       string categories = "",
       string stockStatus = "",
       string order = "asc")
        {
            var query = new Dictionary<string, string?>
            {
                ["page"] = page.ToString(),
                ["pageSize"] = pageSize.ToString(),
                ["search"] = search,
                ["warehouse"] = warehouse,
                ["categories"] = categories,
                ["stockStatus"] = stockStatus,
                ["order"] = order
            };

            var queryString = string.Join(
                "&",
                query.Select(x =>
                    $"{Uri.EscapeDataString(x.Key)}=" +
                    $"{Uri.EscapeDataString(x.Value ?? "")}")
            );

            var url =
                $"api/inventoryDisplay/stock-overview?{queryString}";

            var response = await _httpClient.GetAsync(url);

            response.EnsureSuccessStatusCode();

            return await response.Content
                .ReadFromJsonAsync<StockOverviewPagedResult>()
                ?? new StockOverviewPagedResult();
        }


        public async Task<string> GetInventoryAgingAsync(
    int page = 1,
    int pageSize = 30,
    string search = "",
    string lotNo = "",
    string category="",
    string warehouse = "",
    string status = "",
    int? minimumDays = null,
    int? maximumDays = null,
    string order = "desc")
        {
            var queryParams = new List<string>
    {
        $"page={page}",
        $"pageSize={pageSize}"
    };

            if (!string.IsNullOrWhiteSpace(search))
            {
                queryParams.Add(
                    $"search={Uri.EscapeDataString(search)}"
                );
            }

            if (!string.IsNullOrWhiteSpace(lotNo))
            {
                queryParams.Add(
                    $"lotNo={Uri.EscapeDataString(lotNo)}"
                );
            }

            if (!string.IsNullOrWhiteSpace(category))
            {
                queryParams.Add(
                    $"category={Uri.EscapeDataString(category)}"
                );
            }

            if (!string.IsNullOrWhiteSpace(warehouse))
            {
                queryParams.Add(
                    $"warehouse={Uri.EscapeDataString(warehouse)}"
                );
            }

            if (!string.IsNullOrWhiteSpace(status))
            {
                queryParams.Add(
                    $"status={Uri.EscapeDataString(status)}"
                );
            }

            if (minimumDays.HasValue)
            {
                queryParams.Add(
                    $"minimumDays={minimumDays.Value}"
                );
            }

            if (maximumDays.HasValue)
            {
                queryParams.Add(
                    $"maximumDays={maximumDays.Value}"
                );
            }

            queryParams.Add(
                $"order={Uri.EscapeDataString(order)}"
            );

            var url =
                "api/inventoryDisplay/aging?" +
                string.Join("&", queryParams);

            var response =
                await _httpClient.GetAsync(url);

            var content =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(content);
            }

            return content;
        }



        public async Task<string> ManualRawMaterialStockInAsync(
    string jsonData)
        {
            var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync(
                "api/inventory/raw-materials/manual-stock-in",
                content);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }



        // =====================================================
        // MATERIAL REQUISITION SLIP (RAW MATERIAL OUT)
        // =====================================================

        public async Task<string>
            GetMaterialRequisitionNotificationCountsAsync()
        {
            using var response = await _httpClient.GetAsync(
                "api/inventory/material-requisitions/notification-counts");

            response.EnsureSuccessStatusCode();

            return await response.Content.ReadAsStringAsync();
        }

        public async Task<string> GetMaterialRequisitionsAsync()
        {
            var response = await _httpClient.GetAsync(
                "api/inventory/material-requisitions");

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> GetMaterialRequisitionAsync(int id)
        {
            var response = await _httpClient.GetAsync(
                $"api/inventory/material-requisitions/{id}");

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> CreateMaterialRequisitionAsync(
            string jsonData)
        {
            var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync(
                "api/inventory/material-requisitions",
                content);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> UpdateMaterialRequisitionAsync(
            int id,
            string jsonData)
        {
            var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PutAsync(
                $"api/inventory/material-requisitions/{id}",
                content);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> SubmitMaterialRequisitionAsync(
      int id,
      string jsonData)
        {
            var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync(
                $"api/inventory/material-requisitions/{id}/submit",
                content);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<string> ApproveMaterialRequisitionAsync(
            int id,
            string jsonData)
        {
            var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync(
                $"api/inventory/material-requisitions/{id}/approve",
                content);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<string> RejectMaterialRequisitionAsync(
            int id,
            string jsonData)
        {
            var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync(
                $"api/inventory/material-requisitions/{id}/reject",
                content);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }


        public async Task<string> ReleaseMaterialRequisitionAsync(
            int id,
            string jsonData)
        {
            var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            var response = await _httpClient.PostAsync(
                $"api/inventory/material-requisitions/{id}/release",
                content);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        public async Task<string> GetAvailableRawMaterialLotsAsync(
    int materialId,
    string branchId)
        {
            var url =
                "api/inventory/material-requisitions/available-lots" +
                $"?materialId={materialId}" +
                $"&branchId={Uri.EscapeDataString(branchId)}";

            using var response = await _httpClient.GetAsync(url);

            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    $"MRS API returned {(int)response.StatusCode} " +
                    $"({response.ReasonPhrase}). Response: {result}",
                    null,
                    response.StatusCode);
            }

            return result;
        }


        // =====================================================
        // MRS - WAREHOUSE ALLOCATION CONFIRMATION
        // =====================================================
        public async Task<string> ConfirmMrsWarehouseAllocationAsync(
            int id,
            string jsonData)
        {
            return await PostMrsWorkflowAsync(
                id,
                "confirm-warehouse-allocation",
                jsonData);
        }

        // =====================================================
        // MRS - WAREHOUSE STAFF APPROVAL
        // =====================================================
        public async Task<string> StaffApproveMrsAsync(
            int id,
            string jsonData)
        {
            return await PostMrsWorkflowAsync(
                id,
                "staff-approve",
                jsonData);
        }

        // =====================================================
        // MRS - WAREHOUSE HEAD APPROVAL
        // =====================================================
        public async Task<string> HeadApproveMrsAsync(
            int id,
            string jsonData)
        {
            return await PostMrsWorkflowAsync(
                id,
                "head-approve",
                jsonData);
        }

        // =====================================================
        // MRS - WAREHOUSE PHYSICAL PREPARATION
        // =====================================================
        public async Task<string> PrepareMrsWarehouseAllocationAsync(
            int id,
            string jsonData)
        {
            return await PostMrsWorkflowAsync(
                id,
                "prepare",
                jsonData);
        }

        // =====================================================
        // SHARED MRS WORKFLOW HTTP HELPER
        // =====================================================
        private async Task<string> PostMrsWorkflowAsync(
            int id,
            string action,
            string jsonData)
        {
            using var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            using var response = await _httpClient.PostAsync(
                $"api/inventory/material-requisitions/{id}/{action}",
                content);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    $"MRS {action} failed ({(int)response.StatusCode}): {result}",
                    null,
                    response.StatusCode);
            }

            return result;
        }



        public async Task<string>
    AdjustRawMaterialStockAsync(
        string jsonData)
        {
            var content =
                new StringContent(
                    jsonData,
                    Encoding.UTF8,
                    "application/json");

            var response =
                await _httpClient.PostAsync(
                    "api/inventory/raw-materials/adjust-stock",
                    content);

            var result =
                await response.Content
                    .ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }


        public async Task<string>
    GetConsolidatedRawMaterialInventoryAsync(
        string search = "",
        string branchId = "",
        int? categoryId = null,
        int? subCategoryId = null,
        string stockStatus = "")
        {
            var query =
                new List<string>();

            if (!string.IsNullOrWhiteSpace(search))
            {
                query.Add(
                    $"search={Uri.EscapeDataString(search)}");
            }

            if (!string.IsNullOrWhiteSpace(branchId))
            {
                query.Add(
                    $"branchId={Uri.EscapeDataString(branchId)}");
            }

            if (categoryId.HasValue)
            {
                query.Add(
                    $"categoryId={categoryId.Value}");
            }

            if (subCategoryId.HasValue)
            {
                query.Add(
                    $"subCategoryId={subCategoryId.Value}");
            }

            if (!string.IsNullOrWhiteSpace(stockStatus))
            {
                query.Add(
                    $"stockStatus={Uri.EscapeDataString(stockStatus)}");
            }

            var url =
                "api/inventory/raw-materials/consolidated";

            if (query.Count > 0)
            {
                url +=
                    "?" +
                    string.Join("&", query);
            }

            var response =
                await _httpClient.GetAsync(url);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(result);
            }

            return result;
        }


        //rmw reports
        // =====================================================
        // RAW MATERIAL RELEASE REPORT
        // =====================================================

        public async Task<string> GetRawMaterialReleaseReportAsync(
            DateTime? fromDate = null,
            DateTime? toDate = null,
            string? branchId = null,
            int? materialId = null,
            string? search = null)
        {
            var query = new List<string>();

            if (fromDate.HasValue)
            {
                query.Add(
                    $"FromDate={fromDate.Value:yyyy-MM-dd}"
                );
            }

            if (toDate.HasValue)
            {
                query.Add(
                    $"ToDate={toDate.Value:yyyy-MM-dd}"
                );
            }

            if (!string.IsNullOrWhiteSpace(branchId))
            {
                query.Add(
                    $"BranchId={Uri.EscapeDataString(branchId)}"
                );
            }

            if (materialId.HasValue)
            {
                query.Add(
                    $"MaterialId={materialId.Value}"
                );
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                query.Add(
                    $"Search={Uri.EscapeDataString(search)}"
                );
            }

            var url =
                "api/reports/raw-materials/releases";

            if (query.Count > 0)
            {
                url +=
                    "?" + string.Join("&", query);
            }

            var response =
                await _httpClient.GetAsync(url);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(
                    string.IsNullOrWhiteSpace(result)
                        ? "Failed to load Raw Material Release report."
                        : result
                );
            }

            return result;
        }


        // =====================================================
        // RAW MATERIAL AGING & LAST MOVEMENT REPORT
        // =====================================================

        public async Task<string> GetRawMaterialAgingReportAsync(
            string? branchId = null,
            int? categoryId = null,
            string? search = null,
            string? movementStatus = null,
            int? minimumDaysIdle = null,
            int? maximumDaysIdle = null)
        {
            var query = new List<string>();

            if (!string.IsNullOrWhiteSpace(branchId))
            {
                query.Add(
                    $"BranchId={Uri.EscapeDataString(branchId.Trim())}"
                );
            }

            if (categoryId.HasValue)
            {
                query.Add(
                    $"CategoryId={categoryId.Value}"
                );
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                query.Add(
                    $"Search={Uri.EscapeDataString(search.Trim())}"
                );
            }

            if (!string.IsNullOrWhiteSpace(movementStatus))
            {
                query.Add(
                    $"MovementStatus={Uri.EscapeDataString(movementStatus.Trim())}"
                );
            }

            if (minimumDaysIdle.HasValue)
            {
                query.Add(
                    $"MinimumDaysIdle={minimumDaysIdle.Value}"
                );
            }

            if (maximumDaysIdle.HasValue)
            {
                query.Add(
                    $"MaximumDaysIdle={maximumDaysIdle.Value}"
                );
            }

            var url =
                "api/reports/raw-materials/aging";

            if (query.Count > 0)
            {
                url +=
                    "?" + string.Join("&", query);
            }

            var response =
                await _httpClient.GetAsync(url);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(
                    string.IsNullOrWhiteSpace(result)
                        ? "Failed to load Raw Material Aging report."
                        : result
                );
            }

            return result;
        }


        public async Task<string> GetRawMaterialUsageTrendReportAsync(
    DateTime? fromDate = null,
    DateTime? toDate = null,
    string? branchId = null,
    int? materialId = null,
    int? categoryId = null,
    string? search = null)
        {
            var query = new List<string>();

            if (fromDate.HasValue)
            {
                query.Add(
                    $"FromDate={fromDate.Value:yyyy-MM-dd}"
                );
            }

            if (toDate.HasValue)
            {
                query.Add(
                    $"ToDate={toDate.Value:yyyy-MM-dd}"
                );
            }

            if (!string.IsNullOrWhiteSpace(branchId))
            {
                query.Add(
                    $"BranchId={Uri.EscapeDataString(branchId.Trim())}"
                );
            }

            if (materialId.HasValue)
            {
                query.Add(
                    $"MaterialId={materialId.Value}"
                );
            }

            if (categoryId.HasValue)
            {
                query.Add(
                    $"CategoryId={categoryId.Value}"
                );
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                query.Add(
                    $"Search={Uri.EscapeDataString(search.Trim())}"
                );
            }

            var url =
                "api/reports/raw-materials/usage-trend";

            if (query.Count > 0)
            {
                url +=
                    "?" + string.Join("&", query);
            }

            var response =
                await _httpClient.GetAsync(url);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(
                    string.IsNullOrWhiteSpace(result)
                        ? "Failed to load Raw Material Usage Trend report."
                        : result
                );
            }

            return result;
        }

        public async Task<string> GetRawMaterialForecastReportAsync(
    string? branchId = null,
    int? materialId = null,
    int? categoryId = null,
    string? search = null,
    int usageHistoryDays = 30,
    int safetyStockDays = 14,
    int targetCoverDays = 60,
    string? status = null)
        {
            var query = new List<string>
    {
        $"UsageHistoryDays={usageHistoryDays}",
        $"SafetyStockDays={safetyStockDays}",
        $"TargetCoverDays={targetCoverDays}"
    };

            if (!string.IsNullOrWhiteSpace(branchId))
                query.Add($"BranchId={Uri.EscapeDataString(branchId)}");

            if (materialId.HasValue)
                query.Add($"MaterialId={materialId.Value}");

            if (categoryId.HasValue)
                query.Add($"CategoryId={categoryId.Value}");

            if (!string.IsNullOrWhiteSpace(search))
                query.Add($"Search={Uri.EscapeDataString(search)}");

            if (!string.IsNullOrWhiteSpace(status))
                query.Add($"Status={Uri.EscapeDataString(status)}");

            var url =
                "api/reports/raw-materials/forecast?"
                + string.Join("&", query);

            var response =
                await _httpClient.GetAsync(url);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new Exception(
                    string.IsNullOrWhiteSpace(result)
                        ? "Failed to load Raw Material Forecast / Reorder report."
                        : result
                );
            }

            return result;
        }




        public async Task<DailyInventoryPrintResponse?> GetDailyInventoryPrintAsync(
            DateTime fromDate,
            DateTime toDate,
            string warehouse = "")
        {
            var url =
                "api/inventoryDisplay/daily-inventory-print" +
                $"?fromDate={fromDate:yyyy-MM-dd}" +
                $"&toDate={toDate:yyyy-MM-dd}";

            if (!string.IsNullOrWhiteSpace(warehouse))
            {
                url += $"&warehouse={Uri.EscapeDataString(warehouse.Trim())}";
            }

            return await GetAsync<DailyInventoryPrintResponse>(url);
        }

        public async Task<string> DeactivateLaboratoryItemAsync(long itemId)
        {
            var response = await _httpClient.PostAsync(
                $"api/laboratory/items/{itemId}/deactivate",
                null);

            var json = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                // Preserve the API's validation error response.
                return json;
            }

            return json;
        }


        // =====================================================
        // LABORATORY INVENTORY
        // =====================================================


        private async Task<string> LaboratoryGetAsync(string url)
        {
            try
            {
                using var response = await _httpClient.GetAsync(url);

                var result = await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                {
                    throw new Exception(
                        $"Laboratory API Error: {(int)response.StatusCode} " +
                        $"{response.ReasonPhrase}\n" +
                        $"URL: {response.RequestMessage?.RequestUri}\n" +
                        $"Response: {result}"
                    );
                }

                return result;
            }
            catch (HttpRequestException ex)
            {
                throw new Exception(
                    $"Laboratory API connection failed.\n" +
                    $"BaseAddress: {_httpClient.BaseAddress}\n" +
                    $"Endpoint: {url}\n" +
                    $"Details: {ex}",
                    ex
                );
            }
        }


        private async Task<string> LaboratoryPostAsync(
            string url, string jsonData)
        {
            using var content = new StringContent(
                jsonData, Encoding.UTF8, "application/json");

            var response = await _httpClient.PostAsync(url, content);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        private async Task<string> LaboratoryPutAsync(
            string url, string jsonData)
        {
            using var content = new StringContent(
                jsonData, Encoding.UTF8, "application/json");

            var response = await _httpClient.PutAsync(url, content);
            var result = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception(result);

            return result;
        }

        // MASTER DATA

        public Task<string> GetLaboratoryCategoriesAsync() =>
            LaboratoryGetAsync("api/laboratory/categories");

        public Task<string> SaveLaboratoryCategoryAsync(string json) =>
            LaboratoryPostAsync("api/laboratory/categories", json);

        public Task<string> GetLaboratoryBrandsAsync() =>
            LaboratoryGetAsync("api/laboratory/brands");

        public Task<string> SaveLaboratoryBrandAsync(string json) =>
            LaboratoryPostAsync("api/laboratory/brands", json);

        public Task<string> GetLaboratoryLocationsAsync() =>
            LaboratoryGetAsync("api/laboratory/locations");

        public Task<string> SaveLaboratoryLocationAsync(string json) =>
            LaboratoryPostAsync("api/laboratory/locations", json);

        // ITEMS

        public Task<string> GetLaboratoryItemsAsync(
            string search = "") =>
            LaboratoryGetAsync(
                "api/laboratory/items?search=" +
                Uri.EscapeDataString(search ?? ""));

        public Task<string> SaveLaboratoryItemAsync(string json) =>
            LaboratoryPostAsync("api/laboratory/items", json);

        // INVENTORY LIST

        public async Task<string> GetLaboratoryInventoryAsync(
            string search = "",
            long? categoryId = null,
            long? brandId = null,
            long? locationId = null,
            string stockStatus = "")
        {
            var query = new List<string>();

            if (!string.IsNullOrWhiteSpace(search))
                query.Add("search=" + Uri.EscapeDataString(search));

            if (categoryId.HasValue)
                query.Add($"categoryId={categoryId.Value}");

            if (brandId.HasValue)
                query.Add($"brandId={brandId.Value}");

            if (locationId.HasValue)
                query.Add($"locationId={locationId.Value}");

            if (!string.IsNullOrWhiteSpace(stockStatus))
                query.Add("stockStatus=" +
                    Uri.EscapeDataString(stockStatus));

            var url = "api/laboratory/inventory";

            if (query.Count > 0)
                url += "?" + string.Join("&", query);

            return await LaboratoryGetAsync(url);
        }

        public Task<string> CreateLaboratoryInventoryAsync(
            string json) =>
            LaboratoryPostAsync("api/laboratory/inventory", json);

        public Task<string> UpdateLaboratoryInventoryDetailsAsync(
            long inventoryId, string json) =>
            LaboratoryPutAsync(
                $"api/laboratory/inventory/{inventoryId}/details",
                json);

        // STOCK MOVEMENTS

        public Task<string> LaboratoryStockInAsync(string json) =>
            LaboratoryPostAsync(
                "api/laboratory/inventory/stock-in", json);

        public Task<string> LaboratoryStockOutAsync(string json) =>
            LaboratoryPostAsync(
                "api/laboratory/inventory/stock-out", json);

        public Task<string> LaboratoryAdjustAsync(string json) =>
            LaboratoryPostAsync(
                "api/laboratory/inventory/adjust", json);

        // TRANSACTION HISTORY

        public async Task<string> GetLaboratoryTransactionsAsync(
            string search = "",
            long? locationId = null,
            string movement = "",
            string referenceType = "",
            DateTime? fromDate = null,
            DateTime? toDate = null)
        {
            var query = new List<string>();

            if (!string.IsNullOrWhiteSpace(search))
                query.Add("search=" + Uri.EscapeDataString(search));

            if (locationId.HasValue)
                query.Add($"locationId={locationId.Value}");

            if (!string.IsNullOrWhiteSpace(movement))
                query.Add("movement=" +
                    Uri.EscapeDataString(movement));

            if (!string.IsNullOrWhiteSpace(referenceType))
                query.Add("referenceType=" +
                    Uri.EscapeDataString(referenceType));

            if (fromDate.HasValue)
                query.Add($"fromDate={fromDate.Value:yyyy-MM-dd}");

            if (toDate.HasValue)
                query.Add($"toDate={toDate.Value:yyyy-MM-dd}");

            var url = "api/laboratory/transactions";

            if (query.Count > 0)
                url += "?" + string.Join("&", query);

            return await LaboratoryGetAsync(url);
        }

        public Task<string> GetLaboratoryTransactionSummaryAsync() =>
            LaboratoryGetAsync(
                "api/laboratory/transactions/summary");



        // =====================================================
        // MANUFACTURING RECORD (MR)
        // =====================================================

        // =====================================================
        // GET MR MASTER LIST
        // =====================================================

        public async Task<string> GetManufacturingRecordsAsync(
            string? search = null,
            string? templateType = null,
            string? status = null,
            string? productId = null,
            string? customerId = null,
            string? branchId = null)
        {
            var query = new List<string>();

            if (!string.IsNullOrWhiteSpace(search))
            {
                query.Add(
                    $"search={Uri.EscapeDataString(search)}");
            }

            if (!string.IsNullOrWhiteSpace(templateType))
            {
                query.Add(
                    $"templateType={Uri.EscapeDataString(templateType)}");
            }

            if (!string.IsNullOrWhiteSpace(status))
            {
                query.Add(
                    $"status={Uri.EscapeDataString(status)}");
            }

            if (!string.IsNullOrWhiteSpace(productId))
            {
                query.Add(
                    $"productId={Uri.EscapeDataString(productId)}");
            }

            if (!string.IsNullOrWhiteSpace(customerId))
            {
                query.Add(
                    $"customerId={Uri.EscapeDataString(customerId)}");
            }

            if (!string.IsNullOrWhiteSpace(branchId))
            {
                query.Add(
                    $"branchId={Uri.EscapeDataString(branchId)}");
            }

            var url = "api/ManufacturingRecord";

            if (query.Count > 0)
            {
                url += "?" + string.Join("&", query);
            }

            using var response =
                await _httpClient.GetAsync(url);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    string.IsNullOrWhiteSpace(result)
                        ? "Unable to load Manufacturing Records."
                        : result,
                    null,
                    response.StatusCode);
            }

            return result;
        }


        // =====================================================
        // GET MR MASTER DETAILS
        // =====================================================

        public async Task<string> GetManufacturingRecordAsync(
            int mrId)
        {
            using var response =
                await _httpClient.GetAsync(
                    $"api/ManufacturingRecord/{mrId}");

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    string.IsNullOrWhiteSpace(result)
                        ? "Unable to load Manufacturing Record."
                        : result,
                    null,
                    response.StatusCode);
            }

            return result;
        }


        // =====================================================
        // CREATE MR MASTER
        // =====================================================

        public async Task<string> CreateManufacturingRecordAsync(
            string jsonData)
        {
            using var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            using var response =
                await _httpClient.PostAsync(
                    "api/ManufacturingRecord",
                    content);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    string.IsNullOrWhiteSpace(result)
                        ? "Unable to create Manufacturing Record."
                        : result,
                    null,
                    response.StatusCode);
            }

            return result;
        }


        // =====================================================
        // UPDATE MR MASTER
        // =====================================================

        public async Task<string> UpdateManufacturingRecordAsync(
            int mrId,
            string jsonData)
        {
            using var content = new StringContent(
                jsonData,
                Encoding.UTF8,
                "application/json");

            using var response =
                await _httpClient.PutAsync(
                    $"api/ManufacturingRecord/{mrId}",
                    content);

            var result =
                await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    string.IsNullOrWhiteSpace(result)
                        ? "Unable to update Manufacturing Record."
                        : result,
                    null,
                    response.StatusCode);
            }

            return result;
        }

        // =====================================================
        // MATERIAL MASTER
        // =====================================================


        public async Task<string> GetMaterialsAsync(
            int page = 1,
            int pageSize = 50,
            string? search = null,
            int? categoryId = null,
            int? subCategoryId = null,
            bool? status = null,
            int? excludeCategoryId = null)
        {
            var queryParams = new List<string>
    {
        $"page={page}",
        $"pageSize={pageSize}"
    };

            if (!string.IsNullOrWhiteSpace(search))
            {
                queryParams.Add(
                    $"search={Uri.EscapeDataString(search.Trim())}");
            }

            if (categoryId.HasValue)
            {
                queryParams.Add(
                    $"categoryId={categoryId.Value}");
            }

            if (subCategoryId.HasValue)
            {
                queryParams.Add(
                    $"subCategoryId={subCategoryId.Value}");
            }

            if (status.HasValue)
            {
                queryParams.Add(
                    $"status={status.Value.ToString().ToLowerInvariant()}");
            }

            // NEW: Exclude selected material category
            if (excludeCategoryId.HasValue)
            {
                queryParams.Add(
                    $"excludeCategoryId={excludeCategoryId.Value}");
            }

            var url =
                $"api/manufacturing/materials?{string.Join("&", queryParams)}";

            var response = await _httpClient.GetAsync(url);

            var content = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                throw new HttpRequestException(
                    content,
                    null,
                    response.StatusCode);
            }

            return content;
        }







    }
}