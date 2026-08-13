using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs;
using TestPlatforma.Service.DTOs.Tests;
using TestPlatforma.Service.Exceptions;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class TestService : ITestService
{
    private readonly IRepository<Test> _testRepository;
    private readonly IRepository<Subject> _subjectRepository;
    private readonly IRepository<TestAttempt> _attemptRepository;

    public TestService(
        IRepository<Test> testRepository,
        IRepository<Subject> subjectRepository,
        IRepository<TestAttempt> attemptRepository)
    {
        _testRepository = testRepository;
        _subjectRepository = subjectRepository;
        _attemptRepository = attemptRepository;
    }

    public async Task<TestListDto> CreateAsync(TestCreateDto dto)
    {
        if (dto.TimeLimitMinutes < 1 || dto.TimeLimitMinutes > 180)
            throw new ValidationException("Vaqt limiti 1 dan 180 gacha bo'lishi kerak");

        var subject = await _subjectRepository.GetByIdAsync(dto.SubjectId);
        if (subject is null)
            throw new NotFoundException("Fan topilmadi");

        var test = new Test
        {
            SubjectId = dto.SubjectId,
            Title = dto.Title,
            Description = dto.Description,
            PassingPercentage = dto.PassingPercentage,
            TimeLimitMinutes = dto.TimeLimitMinutes,
            MaxAttemptsPerStudent = dto.MaxAttemptsPerStudent,
            Difficulty = dto.Difficulty,
            IsPublished = false
        };

        await _testRepository.CreateAsync(test);
        await _testRepository.SaveChangesAsync();

        return new TestListDto(test.Id, test.Title, subject.Name, 0, test.IsPublished, test.Difficulty);
    }

    public async Task<List<TestListDto>> GetAllAsync()
    {
        var tests = await _testRepository.GetAllAsync("Subject", "Questions");
        return tests.Select(t => new TestListDto(t.Id, t.Title, t.Subject.Name, t.Questions.Count, t.IsPublished, t.Difficulty)).ToList();
    }

    public async Task<PagedResultDto<TestListDto>> GetPagedAsync(int page, int pageSize, string? search, Guid? subjectId, bool? isPublished)
    {
        pageSize = Math.Min(pageSize, 50);
        if (page < 1) page = 1;

        var (items, total) = await _testRepository.GetPagedAsync(
            page, pageSize,
            t => (string.IsNullOrEmpty(search) || t.Title.Contains(search))
                 && (subjectId == null || t.SubjectId == subjectId)
                 && (isPublished == null || t.IsPublished == isPublished),
            "Subject", "Questions");

        return new PagedResultDto<TestListDto>
        {
            Items = items.Select(t => new TestListDto(t.Id, t.Title, t.Subject.Name, t.Questions.Count, t.IsPublished, t.Difficulty)).ToList(),
            Page = page,
            PageSize = pageSize,
            TotalCount = total
        };
    }

    public async Task<TestDetailsDto> GetByIdAsync(Guid id)
    {
        var test = await _testRepository.GetByIdAsync(id, "Questions.Options");
        if (test is null)
            throw new NotFoundException("Test topilmadi");

        return MapToDetails(test);
    }

    public async Task<TestListDto> UpdateAsync(Guid id, TestUpdateDto dto)
    {
        if (dto.TimeLimitMinutes < 1 || dto.TimeLimitMinutes > 180)
            throw new ValidationException("Vaqt limiti 1 dan 180 gacha bo'lishi kerak");

        var test = await _testRepository.GetByIdAsync(id, "Subject", "Questions");
        if (test is null)
            throw new NotFoundException("Test topilmadi");

        if (test.IsPublished)
            throw new ValidationException("Nashr qilingan testni tahrirlab bo'lmaydi, avval unpublish qiling");

        var subject = await _subjectRepository.GetByIdAsync(dto.SubjectId);
        if (subject is null)
            throw new NotFoundException("Fan topilmadi");

        test.SubjectId = dto.SubjectId;
        test.Title = dto.Title;
        test.Description = dto.Description;
        test.PassingPercentage = dto.PassingPercentage;
        test.TimeLimitMinutes = dto.TimeLimitMinutes;
        test.MaxAttemptsPerStudent = dto.MaxAttemptsPerStudent;
        test.Difficulty = dto.Difficulty;

        _testRepository.Update(test);
        await _testRepository.SaveChangesAsync();

        return new TestListDto(test.Id, test.Title, subject.Name, test.Questions.Count, test.IsPublished, test.Difficulty);
    }

    public async Task DeleteAsync(Guid id)
    {
        var test = await _testRepository.GetByIdAsync(id);
        if (test is null)
            throw new NotFoundException("Test topilmadi");

        var hasAttempts = await _attemptRepository.AnyAsync(a => a.TestId == id);
        if (hasAttempts)
            throw new ConflictException("Natijasi mavjud testni o'chirib bo'lmaydi");

        _testRepository.Delete(test);
        await _testRepository.SaveChangesAsync();
    }

    public async Task PublishAsync(Guid id)
    {
        var test = await _testRepository.GetByIdAsync(id, "Questions");
        if (test is null)
            throw new NotFoundException("Test topilmadi");

        if (!test.Questions.Any())
            throw new ValidationException("Kamida bitta savoli bo'lmagan test nashr qilinmaydi");

        test.IsPublished = true;
        _testRepository.Update(test);
        await _testRepository.SaveChangesAsync();
    }

    public async Task UnpublishAsync(Guid id)
    {
        var test = await _testRepository.GetByIdAsync(id);
        if (test is null)
            throw new NotFoundException("Test topilmadi");

        test.IsPublished = false;
        _testRepository.Update(test);
        await _testRepository.SaveChangesAsync();
    }

    public async Task<List<TestResultSummaryDto>> GetResultsAsync(Guid testId)
    {
        var test = await _testRepository.GetByIdAsync(testId);
        if (test is null)
            throw new NotFoundException("Test topilmadi");

        var attempts = await _attemptRepository.FindAsync(a => a.TestId == testId);

        return attempts.Select(a => new TestResultSummaryDto(
            a.Id, a.StudentName, a.Score, a.MaxScore, a.Percentage, a.IsPassed, a.SubmittedAt)).ToList();
    }

    private static TestDetailsDto MapToDetails(Test test) => new(
        test.Id,
        test.Title,
        test.Description,
        test.PassingPercentage,
        test.TimeLimitMinutes,
        test.IsPublished,
        test.Difficulty,
        test.Questions.Select(q => new QuestionDetailsDto(
            q.Id, q.Text, q.Points,
            q.Options.Select(o => new AnswerOptionDetailsDto(o.Id, o.Text)).ToList()
        )).ToList());
}