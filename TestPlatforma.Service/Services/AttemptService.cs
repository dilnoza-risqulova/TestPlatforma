using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs.Attempts;
using TestPlatforma.Service.DTOs.Tests;
using TestPlatforma.Service.Exceptions;
using TestPlatforma.Service.Helpers;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class AttemptService : IAttemptService
{
    private readonly IRepository<Test> _testRepository;
    private readonly IRepository<TestAttempt> _attemptRepository;

    public AttemptService(IRepository<Test> testRepository, IRepository<TestAttempt> attemptRepository)
    {
        _testRepository = testRepository;
        _attemptRepository = attemptRepository;
    }

    public async Task<List<StudentTestDto>> GetPublishedTestsAsync()
    {
        var tests = await _testRepository.FindAsync(t => t.IsPublished, "Questions.Options");
        return tests.Select(MapToStudentDto).ToList();
    }

    public async Task<StudentTestDto> GetPublishedTestByIdAsync(Guid id)
    {
        var test = await _testRepository.GetByIdAsync(id, "Questions.Options");
        if (test is null || !test.IsPublished)
            throw new NotFoundException("Test topilmadi");

        return MapToStudentDto(test);
    }

    public async Task<StartAttemptResultDto> StartAsync(Guid testId, string studentName)
    {
        var test = await _testRepository.GetByIdAsync(testId);
        if (test is null || !test.IsPublished)
            throw new NotFoundException("Test topilmadi");

        var attempt = new TestAttempt
        {
            TestId = testId,
            StudentName = studentName,
            StartedAt = DateTime.UtcNow,
            TotalQuestions = 0,
            SubmittedAt = DateTime.MinValue
        };

        await _attemptRepository.CreateAsync(attempt);
        await _attemptRepository.SaveChangesAsync();

        return new StartAttemptResultDto(attempt.Id, attempt.StartedAt, test.TimeLimitMinutes);
    }

    public async Task<TestResultDto> SubmitAsync(Guid testId, SubmitTestDto dto, Guid? studentId)
    {
        var test = await _testRepository.GetByIdAsync(testId, "Questions.Options");
        if (test is null || !test.IsPublished)
            throw new NotFoundException("Test topilmadi");

        var attempt = await _attemptRepository.GetByIdAsync(dto.AttemptId);
        if (attempt is null)
            throw new NotFoundException("Urinish topilmadi");

        if (test.MaxAttemptsPerStudent > 0 && studentId != null)
        {
            var previousAttempts = await _attemptRepository.FindAsync(a => a.TestId == testId && a.StudentId == studentId);
            if (previousAttempts.Count(a => a.SubmittedAt > DateTime.MinValue) >= test.MaxAttemptsPerStudent)
                throw new ConflictException("Urinishlar soni tugadi");
        }

        var elapsedSeconds = (int)(DateTime.UtcNow - attempt.StartedAt).TotalSeconds;
        var limitSeconds = test.TimeLimitMinutes * 60;
        bool isExpired = elapsedSeconds > limitSeconds;

        if (dto.Answers.Count != test.Questions.Count)
            throw new ValidationException("Barcha savollarga javob berilishi kerak");

        var questionIds = dto.Answers.Select(a => a.QuestionId).ToList();
        if (questionIds.Distinct().Count() != questionIds.Count)
            throw new ValidationException("Bir savol uchun ikkita javob yuborib bo'lmaydi");

        var studentAnswers = new List<StudentAnswer>();
        int score = 0;
        int maxScore = 0;
        int correctCount = 0;

        foreach (var answer in dto.Answers)
        {
            var question = test.Questions.FirstOrDefault(q => q.Id == answer.QuestionId);
            if (question is null)
                throw new ValidationException("Savol ushbu testga tegishli emas");

            var option = question.Options.FirstOrDefault(o => o.Id == answer.SelectedOptionId);
            if (option is null)
                throw new ValidationException("Tanlangan variant ushbu savolga tegishli emas");

            maxScore += question.Points;
            bool isCorrect = option.IsCorrect;
            int earned = isCorrect ? question.Points : 0;

            if (isCorrect)
            {
                score += earned;
                correctCount++;
            }

            studentAnswers.Add(new StudentAnswer
            {
                QuestionId = question.Id,
                SelectedOptionId = option.Id,
                IsCorrect = isCorrect,
                EarnedPoints = earned
            });
        }

        var percentage = ScoreCalculator.CalculatePercentage(score, maxScore);

        attempt.StudentId = studentId;
        attempt.TotalQuestions = test.Questions.Count;
        attempt.CorrectAnswersCount = correctCount;
        attempt.Score = score;
        attempt.MaxScore = maxScore;
        attempt.Percentage = percentage;
        attempt.IsPassed = percentage >= test.PassingPercentage;
        attempt.DurationSeconds = elapsedSeconds;
        attempt.IsExpired = isExpired;
        attempt.SubmittedAt = DateTime.UtcNow;
        attempt.Answers = studentAnswers;

        _attemptRepository.Update(attempt);
        await _attemptRepository.SaveChangesAsync();

        return new TestResultDto(
            attempt.Id, attempt.StudentName, attempt.Score, attempt.MaxScore,
            attempt.Percentage, attempt.CorrectAnswersCount, attempt.TotalQuestions,
            attempt.IsPassed, attempt.SubmittedAt);
    }

    public async Task<AttemptDetailsDto> GetByIdAsync(Guid id)
    {
        var attempt = await _attemptRepository.GetByIdAsync(id);
        if (attempt is null)
            throw new NotFoundException("Urinish topilmadi");

        return new AttemptDetailsDto(
            attempt.Id, attempt.StudentName, attempt.Score, attempt.MaxScore,
            attempt.Percentage, attempt.IsPassed, attempt.SubmittedAt);
    }

    private static readonly Random _rng = new();

    private static StudentTestDto MapToStudentDto(Test test) => new(
        test.Id,
        test.Title,
        test.Description,
        test.TimeLimitMinutes,
        test.Questions
            .OrderBy(_ => _rng.Next())
            .Select(q => new QuestionDetailsDto(
                q.Id, q.Text, q.Points,
                q.Options.OrderBy(_ => _rng.Next()).Select(o => new AnswerOptionDetailsDto(o.Id, o.Text)).ToList()
            )).ToList());

    public Task<TestResultDto> SubmitAsync(Guid testId, SubmitTestDto dto)
    {
        throw new NotImplementedException();
    }
}