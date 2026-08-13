using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs.Profile;
using TestPlatforma.Service.Exceptions;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class ProfileService : IProfileService
{
    private readonly IRepository<User> _users;
    private readonly IRepository<TestAttempt> _attempts;
    private readonly IRepository<Question> _questions;
    private readonly IRepository<AnswerOption> _options;

    public ProfileService(IRepository<User> users, IRepository<TestAttempt> attempts, IRepository<Question> questions, IRepository<AnswerOption> options)
    {
        _users = users;
        _attempts = attempts;
        _questions = questions;
        _options = options;
    }

    public async Task<ProfileDto> GetProfileAsync(Guid userId)
    {
        var user = await _users.GetByIdAsync(userId);
        if (user is null) throw new NotFoundException("Foydalanuvchi topilmadi");
        return new ProfileDto(user.Id, user.FullName, user.Email, user.Role.ToString());
    }

    public async Task<ProfileDto> UpdateProfileAsync(Guid userId, UpdateProfileDto dto)
    {
        var user = await _users.GetByIdAsync(userId);
        if (user is null) throw new NotFoundException("Foydalanuvchi topilmadi");

        user.FullName = dto.FullName;
        _users.Update(user);
        await _users.SaveChangesAsync();

        return new ProfileDto(user.Id, user.FullName, user.Email, user.Role.ToString());
    }

    public async Task<List<MyAttemptDto>> GetMyAttemptsAsync(Guid userId)
    {
        var attempts = await _attempts.FindAsync(a => a.StudentId == userId, "Test");
        return attempts
            .OrderByDescending(a => a.SubmittedAt)
            .Select(a => new MyAttemptDto(a.Id, a.Test.Title, a.Score, a.MaxScore, a.Percentage, a.IsPassed, a.SubmittedAt))
            .ToList();
    }

    public async Task<AttemptReviewDto> GetAttemptReviewAsync(Guid userId, Guid attemptId)
    {
        var attempt = await _attempts.GetByIdAsync(attemptId, "Test", "Answers");
        if (attempt is null || attempt.StudentId != userId)
            throw new NotFoundException("Urinish topilmadi");

        var reviewQuestions = new List<ReviewQuestionDto>();

        foreach (var answer in attempt.Answers)
        {
            var question = await _questions.GetByIdAsync(answer.QuestionId, "Options");
            var selectedOption = question?.Options.FirstOrDefault(o => o.Id == answer.SelectedOptionId);
            string? correctText = null;

            if (attempt.Test.ShowReviewAfterSubmit)
            {
                var correctOption = question?.Options.FirstOrDefault(o => o.IsCorrect);
                correctText = correctOption?.Text;
            }

            reviewQuestions.Add(new ReviewQuestionDto(
                question?.Text ?? "",
                selectedOption?.Text ?? "",
                answer.IsCorrect,
                answer.EarnedPoints,
                correctText));
        }

        return new AttemptReviewDto(attempt.Id, attempt.Percentage, attempt.IsPassed, reviewQuestions);
    }
}