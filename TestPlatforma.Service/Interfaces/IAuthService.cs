using TestPlatforma.Service.DTOs.Auth;

namespace TestPlatforma.Service.Interfaces;

public interface IAuthService
{
    Task<AuthResultDto> RegisterAsync(RegisterDto dto);
    Task<AuthResultDto> LoginAsync(LoginDto dto);
}