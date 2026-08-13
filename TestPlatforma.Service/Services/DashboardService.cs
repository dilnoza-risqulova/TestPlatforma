using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs.Dashboard;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class DashboardService : IDashboardService
{
    private readonly IRepository<Subject> _subjects;
    private readonly IRepository<Test> _tests;
    private readonly IRepository<Question> _questions;
    private readonly IRepository<TestAttempt> _attempts;

    public DashboardService(IRepository<Subject> subjects, IRepository<Test> tests, IRepository<Question> questions, IRepository<TestAttempt> attempts)
    {
        _subjects = subjects; _tests = tests; _questions = questions; _attempts = attempts;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        var subjects = await _subjects.GetAllAsync();
        var tests = await _tests.GetAllAsync();
        var questions = await _questions.GetAllAsync();
        var attempts = await _attempts.GetAllAsync();

        var avg = attempts.Count > 0 ? attempts.Average(a => a.Percentage) : 0;

        return new DashboardSummaryDto(
            subjects.Count,
            tests.Count,
            tests.Count(t => t.IsPublished),
            questions.Count,
            attempts.Count,
            Math.Round(avg, 2),
            attempts.Count(a => a.IsPassed),
            attempts.Count(a => !a.IsPassed));
    }

    public async Task<List<TopTestDto>> GetTopTestsAsync()
    {
        var tests = await _tests.GetAllAsync();
        var attempts = await _attempts.GetAllAsync();

        return tests
            .Select(t => new
            {
                Test = t,
                TestAttempts = attempts.Where(a => a.TestId == t.Id).ToList()
            })
            .Where(x => x.TestAttempts.Count > 0)
            .OrderByDescending(x => x.TestAttempts.Count)
            .Take(5)
            .Select(x => new TopTestDto(x.Test.Id, x.Test.Title, x.TestAttempts.Count, Math.Round(x.TestAttempts.Average(a => a.Percentage), 2)))
            .ToList();
    }

    public async Task<List<RecentAttemptDto>> GetRecentAttemptsAsync()
    {
        var attempts = await _attempts.GetAllAsync("Test");
        return attempts
            .OrderByDescending(a => a.SubmittedAt)
            .Take(10)
            .Select(a => new RecentAttemptDto(a.Id, a.StudentName, a.Test.Title, a.Percentage, a.IsPassed, a.SubmittedAt))
            .ToList();
    }
}