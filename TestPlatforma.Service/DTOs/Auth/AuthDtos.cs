using TestPlatforma.Domain.Enums;

namespace TestPlatforma.Service.DTOs.Auth;

public record RegisterDto(string FullName, string Email, string Password, UserRole Role);
public record LoginDto(string Email, string Password);
public record AuthResultDto(string Token, string FullName, string Email, string Role);