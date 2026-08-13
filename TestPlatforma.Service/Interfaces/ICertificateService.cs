using TestPlatforma.Service.DTOs.Certificates;

namespace TestPlatforma.Service.Interfaces;

public interface ICertificateService
{
    Task<CertificateDto> GenerateAsync(Guid attemptId);
    Task<CertificateDto> GetByCertificateNumberAsync(string certificateNumber);
}