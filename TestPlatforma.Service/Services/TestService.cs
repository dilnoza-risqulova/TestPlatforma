using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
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
        var subject = await _subjectRepository.GetByIdAsync(dto.SubjectId);
        if (subject is null)
            throw new NotFoundException("Fan topilmadi");

        var test = new Test
        {
            SubjectId = dto.SubjectId,
            Title = dto.Title,
            Description = dto.Description,
            PassingPercentage = dto.PassingPercentage,
            IsPublished = false
        };

        await _testRepository.CreateAsync(test);
        await _testRepository.SaveChangesAsync();

        return new TestListDto(test.Id, test.Title, subject.Name, 0, test.IsPublished);
    }

    public async Task<List<TestListDto>> GetAllAsync()
    {
        var tests = await _testRepository.GetAllAsync("Subject", "Questions");
        return tests.Select(t => new TestListDto(t.Id, t.Title, t.Subject.Name, t.Questions.Count, t.IsPublished)).ToList();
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

        _testRepository.Update(test);
        await _testRepository.SaveChangesAsync();

        return new TestListDto(test.Id, test.Title, subject.Name, test.Questions.Count, test.IsPublished);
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
        test.IsPublished,
        test.Questions.Select(q => new QuestionDetailsDto(
            q.Id, q.Text, q.Points,
            q.Options.Select(o => new AnswerOptionDetailsDto(o.Id, o.Text)).ToList()
        )).ToList());
}