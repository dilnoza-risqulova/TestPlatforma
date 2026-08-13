using TestPlatforma.Service.DTOs;
using TestPlatforma.Service.DTOs.Tests;

namespace TestPlatforma.Service.Interfaces;

public interface ITestService
{
    Task<TestListDto> CreateAsync(TestCreateDto dto);
    Task<List<TestListDto>> GetAllAsync();
    Task<PagedResultDto<TestListDto>> GetPagedAsync(int page, int pageSize, string? search, Guid? subjectId, bool? isPublished);
    Task<TestDetailsDto> GetByIdAsync(Guid id);
    Task<TestListDto> UpdateAsync(Guid id, TestUpdateDto dto);
    Task DeleteAsync(Guid id);
    Task PublishAsync(Guid id);
    Task UnpublishAsync(Guid id);
    Task<List<TestResultSummaryDto>> GetResultsAsync(Guid testId);
}

public record TestResultSummaryDto(Guid AttemptId, string StudentName, int Score, int MaxScore, decimal Percentage, bool IsPassed, DateTime SubmittedAt);