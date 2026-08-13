using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.DTOs.Tests;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api/tests")]
[Authorize(Roles = "Admin")]
public class TestsController : ControllerBase
{
    private readonly ITestService _service;

    public TestsController(ITestService service) => _service = service;

    [HttpPost]
    public async Task<ActionResult<ApiResponse<TestListDto>>> Create(TestCreateDto dto)
    {
        var result = await _service.CreateAsync(dto);
        return StatusCode(201, new ApiResponse<TestListDto>
        {
            StatusCode = 201,
            Message = "Test created successfully",
            Data = result
        });
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<object>>> GetAll(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null, [FromQuery] Guid? subjectId = null,
        [FromQuery] bool? isPublished = null)
    {
        var result = await _service.GetPagedAsync(page, pageSize, search, subjectId, isPublished);
        return Ok(new ApiResponse<object>
        {
            StatusCode = 200,
            Message = "Tests retrieved successfully",
            Data = result
        });
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<TestDetailsDto>>> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        return Ok(new ApiResponse<TestDetailsDto>
        {
            StatusCode = 200,
            Message = "Test retrieved successfully",
            Data = result
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<TestListDto>>> Update(Guid id, TestUpdateDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        return Ok(new ApiResponse<TestListDto>
        {
            StatusCode = 200,
            Message = "Test updated successfully",
            Data = result
        });
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(new ApiResponse<object>
        {
            StatusCode = 200,
            Message = "Test deleted successfully",
            Data = null
        });
    }

    [HttpPatch("{id}/publish")]
    public async Task<ActionResult<ApiResponse<object>>> Publish(Guid id)
    {
        await _service.PublishAsync(id);
        return Ok(new ApiResponse<object>
        {
            StatusCode = 200,
            Message = "Test published successfully",
            Data = null
        });
    }

    [HttpPatch("{id}/unpublish")]
    public async Task<ActionResult<ApiResponse<object>>> Unpublish(Guid id)
    {
        await _service.UnpublishAsync(id);
        return Ok(new ApiResponse<object>
        {
            StatusCode = 200,
            Message = "Test unpublished successfully",
            Data = null
        });
    }

    [HttpGet("{id}/results")]
    public async Task<ActionResult<ApiResponse<object>>> GetResults(Guid id)
    {
        var result = await _service.GetResultsAsync(id);
        return Ok(new ApiResponse<object>
        {
            StatusCode = 200,
            Message = "Results retrieved successfully",
            Data = result
        });
    }
}