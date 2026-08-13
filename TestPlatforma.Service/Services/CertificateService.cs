using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs.Certificates;
using TestPlatforma.Service.Exceptions;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class CertificateService : ICertificateService
{
    private readonly IRepository<TestAttempt> _attempts;
    private readonly IRepository<Certificate> _certificates;

    public CertificateService(IRepository<TestAttempt> attempts, IRepository<Certificate> certificates)
    {
        _attempts = attempts;
        _certificates = certificates;
    }

    public async Task<CertificateDto> GenerateAsync(Guid attemptId)
    {
        var attempt = await _attempts.GetByIdAsync(attemptId, "Test");
        if (attempt is null) throw new NotFoundException("Urinish topilmadi");
        if (!attempt.IsPassed) throw new ValidationException("Faqat o'tgan testlar uchun sertifikat beriladi");

        var existing = await _certificates.FindAsync(c => c.AttemptId == attemptId);
        if (existing.Any()) throw new ConflictException("Bu urinish uchun sertifikat allaqachon yaratilgan");

        var certificate = new Certificate
        {
            AttemptId = attemptId,
            CertificateNumber = $"CERT-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString()[..8].ToUpper()}",
            IssuedAt = DateTime.UtcNow,
            StudentName = attempt.StudentName,
            TestTitle = attempt.Test.Title
        };

        await _certificates.CreateAsync(certificate);
        await _certificates.SaveChangesAsync();

        return new CertificateDto(certificate.CertificateNumber, certificate.StudentName, certificate.TestTitle, certificate.IssuedAt);
    }

    public async Task<CertificateDto> GetByCertificateNumberAsync(string certificateNumber)
    {
        var certs = await _certificates.FindAsync(c => c.CertificateNumber == certificateNumber);
        var cert = certs.FirstOrDefault();
        if (cert is null) throw new NotFoundException("Sertifikat topilmadi");

        return new CertificateDto(cert.CertificateNumber, cert.StudentName, cert.TestTitle, cert.IssuedAt);
    }
}