using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = "Admin")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _service;
    public DashboardController(IDashboardService service) => _service = service;

    [HttpGet("summary")]
    public async Task<ActionResult<ApiResponse<object>>> Summary()
    {
        var result = await _service.GetSummaryAsync();
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "OK", Data = result });
    }

    [HttpGet("top-tests")]
    public async Task<ActionResult<ApiResponse<object>>> TopTests()
    {
        var result = await _service.GetTopTestsAsync();
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "OK", Data = result });
    }

    [HttpGet("recent-attempts")]
    public async Task<ActionResult<ApiResponse<object>>> RecentAttempts()
    {
        var result = await _service.GetRecentAttemptsAsync();
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "OK", Data = result });
    }
}