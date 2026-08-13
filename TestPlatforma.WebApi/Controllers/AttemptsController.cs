using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api/attempts")]
[Authorize(Roles = "Admin,Student")]
public class AttemptsController : ControllerBase
{
    private readonly IAttemptService _service;

    public AttemptsController(IAttemptService service) => _service = service;

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        return Ok(new ApiResponse<object>
        {
            StatusCode = 200,
            Message = "Attempt retrieved successfully",
            Data = result
        });
    }
}