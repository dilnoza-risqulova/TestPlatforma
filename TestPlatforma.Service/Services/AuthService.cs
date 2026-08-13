using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs.Auth;
using TestPlatforma.Service.Exceptions;
using TestPlatforma.Service.Helpers;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class AuthService : IAuthService
{
    private readonly IRepository<User> _users;
    private readonly JwtService _jwt;

    public AuthService(IRepository<User> users, JwtService jwt)
    {
        _users = users;
        _jwt = jwt;
    }

    public async Task<AuthResultDto> RegisterAsync(RegisterDto dto)
    {
        var exists = await _users.AnyAsync(u => u.Email == dto.Email);
        if (exists) throw new ConflictException("Bu email allaqachon ro'yxatdan o'tgan");

        var user = new User
        {
            FullName = dto.FullName,
            Email = dto.Email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = dto.Role
        };

        await _users.CreateAsync(user);
        await _users.SaveChangesAsync();

        var token = _jwt.GenerateToken(user);
        return new AuthResultDto(token, user.FullName, user.Email, user.Role.ToString());
    }

    public async Task<AuthResultDto> LoginAsync(LoginDto dto)
    {
        var users = await _users.FindAsync(u => u.Email == dto.Email);
        var user = users.FirstOrDefault();
        if (user is null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            throw new ValidationException("Email yoki parol noto'g'ri");

        var token = _jwt.GenerateToken(user);
        return new AuthResultDto(token, user.FullName, user.Email, user.Role.ToString());
    }
}