using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api")]
public class LeaderboardController : ControllerBase
{
    private readonly ILeaderboardService _service;
    public LeaderboardController(ILeaderboardService service) => _service = service;

    [HttpGet("tests/{id}/leaderboard")]
    public async Task<ActionResult<ApiResponse<object>>> TestLeaderboard(Guid id)
    {
        var result = await _service.GetTestLeaderboardAsync(id);
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "OK", Data = result });
    }

    [HttpGet("leaderboard/global")]
    public async Task<ActionResult<ApiResponse<object>>> Global()
    {
        var result = await _service.GetGlobalLeaderboardAsync();
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "OK", Data = result });
    }
}