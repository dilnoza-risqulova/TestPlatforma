using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.DTOs.Topics;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api/topics")]
[Authorize(Roles = "Admin")]
public class TopicsController : ControllerBase
{
    private readonly ITopicService _service;
    public TopicsController(ITopicService service) => _service = service;

    [HttpPost]
    public async Task<ActionResult<ApiResponse<TopicDto>>> Create(TopicCreateDto dto)
    {
        var result = await _service.CreateAsync(dto);
        return StatusCode(201, new ApiResponse<TopicDto> { StatusCode = 201, Message = "Yaratildi", Data = result });
    }

    [HttpGet]
    public async Task<ActionResult<ApiResponse<object>>> GetAll()
    {
        var result = await _service.GetAllAsync();
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "OK", Data = result });
    }

    [HttpDelete("{id}")]
    public async Task<ActionResult<ApiResponse<object>>> Delete(Guid id)
    {
        await _service.DeleteAsync(id);
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "O'chirildi", Data = null });
    }
}