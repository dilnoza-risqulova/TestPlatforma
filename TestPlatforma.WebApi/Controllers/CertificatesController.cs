using Microsoft.AspNetCore.Mvc;
using TestPlatforma.Service.Interfaces;
using TestPlatforma.WebApi.Models;

namespace TestPlatforma.WebApi.Controllers;

[ApiController]
[Route("api")]
public class CertificatesController : ControllerBase
{
    private readonly ICertificateService _service;
    public CertificatesController(ICertificateService service) => _service = service;

    [HttpPost("attempts/{attemptId}/certificate")]
    public async Task<ActionResult<ApiResponse<object>>> Generate(Guid attemptId)
    {
        var result = await _service.GenerateAsync(attemptId);
        return StatusCode(201, new ApiResponse<object> { StatusCode = 201, Message = "Sertifikat yaratildi", Data = result });
    }

    [HttpGet("certificates/{certificateNumber}")]
    public async Task<ActionResult<ApiResponse<object>>> Get(string certificateNumber)
    {
        var result = await _service.GetByCertificateNumberAsync(certificateNumber);
        return Ok(new ApiResponse<object> { StatusCode = 200, Message = "OK", Data = result });
    }
}