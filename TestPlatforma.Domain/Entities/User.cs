using TestPlatforma.Domain.Configuration;
using TestPlatforma.Domain.Enums;

namespace TestPlatforma.Domain.Entities;

public class User : Auditable
{
    public string FullName { get; set; } = null!;
    public string Email { get; set; } = null!;
    public string PasswordHash { get; set; } = null!;
    public UserRole Role { get; set; }
}