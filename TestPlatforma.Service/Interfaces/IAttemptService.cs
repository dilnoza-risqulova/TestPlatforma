using TestPlatforma.Service.DTOs.Attempts;
using TestPlatforma.Service.DTOs.Tests;

namespace TestPlatforma.Service.Interfaces;

public interface IAttemptService
{
    Task<List<StudentTestDto>> GetPublishedTestsAsync();
    Task<StudentTestDto> GetPublishedTestByIdAsync(Guid id);
    Task<TestResultDto> SubmitAsync(Guid testId, SubmitTestDto dto);
    Task<AttemptDetailsDto> GetByIdAsync(Guid id);
}