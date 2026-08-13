using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.DTOs.Auth;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _service;
    public AuthController(IAuthService service) => _service = service;

    [HttpPost("register")]
    public async Task<ActionResult<ApiResponse<AuthResultDto>>> Register(RegisterDto dto)
    {
        var result = await _service.RegisterAsync(dto);
        return StatusCode(201, new ApiResponse<AuthResultDto> { StatusCode = 201, Message = "Ro'yxatdan o'tildi", Data = result });
    }

    [HttpPost("login")]
    public async Task<ActionResult<ApiResponse<AuthResultDto>>> Login(LoginDto dto)
    {
        var result = await _service.LoginAsync(dto);
        return Ok(new ApiResponse<AuthResultDto> { StatusCode = 200, Message = "Kirish muvaffaqiyatli", Data = result });
    }
}