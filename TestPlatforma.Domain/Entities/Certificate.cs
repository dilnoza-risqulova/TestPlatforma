using TestPlatforma.Domain.Configuration;

namespace TestPlatforma.Domain.Entities;

public class Certificate : Auditable
{
    public Guid AttemptId { get; set; }
    public string CertificateNumber { get; set; } = null!;
    public DateTime IssuedAt { get; set; }
    public string StudentName { get; set; } = null!;
    public string TestTitle { get; set; } = null!;
}