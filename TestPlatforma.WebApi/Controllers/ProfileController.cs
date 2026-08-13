using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.DTOs.Profile;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api/profile")]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly IProfileService _service;
    public ProfileController(IProfileService service) => _service = service;

    private Guid CurrentUserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult<ApiResponse<ProfileDto>>> Get()
    {
        var result = await _service.GetProfileAsync(CurrentUserId);
        return Ok(new ApiResponse<ProfileDto> { StatusCode = 200, Message = "OK", Data = result });
    }

    [HttpPut]
    public async Task<ActionResult<ApiResponse<ProfileDto>>> Update(UpdateProfileDto dto)
    {
        var result = await _service.UpdateProfileAsync(CurrentUserId, dto);
        return Ok(new ApiResponse<ProfileDto> { StatusCode = 200, Message = "Yangilandi", Data = result });
    }

    [HttpGet("attempts")]
    public async Task<ActionResult<ApiResponse<object>>> MyAttempts()
    {
        var result = await _service.GetMyAttemptsAsync(CurrentUserId);
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "OK", Data = result });
    }

    [HttpGet("attempts/{attemptId}/review")]
    public async Task<ActionResult<ApiResponse<object>>> Review(Guid attemptId)
    {
        var result = await _service.GetAttemptReviewAsync(CurrentUserId, attemptId);
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "OK", Data = result });
    }
}