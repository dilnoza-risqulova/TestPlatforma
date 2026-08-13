using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.DTOs.Import;
using TestPlatforma.Service.DTOs.Questions;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api")]
[Authorize(Roles = "Admin")]
public class QuestionsController : ControllerBase
{
    private readonly IQuestionService _service;

    public QuestionsController(IQuestionService service) => _service = service;

    [HttpPost("tests/{testId}/questions")]
    public async Task<ActionResult<ApiResponse<object>>> Add(Guid testId, QuestionCreateDto dto)
    {
        await _service.AddAsync(testId, dto);
        return StatusCode(201, new ApiResponse<object> { StatusCode = 201, Message = "Question added successfully", Data = null });
    }

    [HttpPut("questions/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> Update(Guid id, QuestionUpdateDto dto)
    {
        await _service.UpdateAsync(id, dto);
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "Question updated successfully", Data = null });
    }

    [HttpDelete("questions/{id}")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "Question deleted successfully", Data = null });
    }

    [HttpPost("tests/{testId}/questions/import")]
    public async Task<ActionResult<ApiResponse<object>>> Import(Guid testId, ImportRequestDto dto)
    {
        var result = await _service.ImportAsync(testId, dto);
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "Import yakunlandi", Data = result });
    }
}