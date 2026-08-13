using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.DTOs.Subjects;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api/subjects")]
[Authorize(Roles = "Admin")]
public class SubjectsController : ControllerBase
{
    private readonly ISubjectService _service;

    public SubjectsController(ISubjectService service) => _service = service;

    [HttpPost]
    public async Task<ActionResult<ApiResponse<SubjectResultDto>>> Create(SubjectCreateDto dto)
    {
        var result = await _service.CreateAsync(dto);
        return StatusCode(201, new ApiResponse<SubjectResultDto>
        {
            StatusCode = 201,
            Message = "Subject created successfully",
            Data = result
        });
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<List<SubjectResultDto>>>> GetAll()
    {
        var result = await _service.GetAllAsync();
        return Ok(new ApiResponse<List<SubjectResultDto>>
        {
            StatusCode = 200,
            Message = "Subjects retrieved successfully",
            Data = result
        });
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ApiResponse<SubjectResultDto>>> GetById(Guid id)
    {
        var result = await _service.GetByIdAsync(id);
        return Ok(new ApiResponse<SubjectResultDto>
        {
            StatusCode = 200,
            Message = "Subject retrieved successfully",
            Data = result
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ApiResponse<SubjectResultDto>>> Update(Guid id, SubjectUpdateDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        return Ok(new ApiResponse<SubjectResultDto>
        {
            StatusCode = 200,
            Message = "Subject updated successfully",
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
            Message = "Subject deleted successfully",
            Data = null
        });
    }
}