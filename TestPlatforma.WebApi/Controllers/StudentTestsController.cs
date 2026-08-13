using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.DTOs.Attempts;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api/student-tests")]
[Authorize(Roles = "Admin,Student")]
public class StudentTestsController : ControllerBase
{
    private readonly IAttemptService _service;

    public StudentTestsController(IAttemptService service) => _service = service;

    [HttpGet]
    public async Task<ActionResult<ApiResponse<object>>> GetAll()
    {
        var result = await _service.GetPublishedTestsAsync();
        return Ok(new ApiResponse<object>
        {
            StatusCode = 200,
            Message = "Published tests retrieved successfully",
            Data = result
        });
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> GetById(Guid id)
    {
        var result = await _service.GetPublishedTestByIdAsync(id);
        return Ok(new ApiResponse<object>
        {
            StatusCode = 200,
            Message = "Test retrieved successfully",
            Data = result
        });
    }

    [HttpPost("{id}/submit")]
    public async Task<ActionResult<ApiResponse<TestResultDto>>> Submit(Guid id, SubmitTestDto dto)
    {
        var result = await _service.SubmitAsync(id, dto);
        return Ok(new ApiResponse<TestResultDto>
        {
            StatusCode = 200,
            Message = "Test submitted successfully",
            Data = result
        });
    }
}