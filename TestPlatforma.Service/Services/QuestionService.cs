using TestPlatforma.Data.IRepositories;
using TestPlatforma.Domain.Entities;
using TestPlatforma.Service.DTOs.Import;
using TestPlatforma.Service.DTOs.Questions;
using TestPlatforma.Service.Exceptions;
using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class QuestionService : IQuestionService
{
    private readonly IRepository<Question> _questionRepository;
    private readonly IRepository<Test> _testRepository;

    public QuestionService(IRepository<Question> questionRepository, IRepository<Test> testRepository)
    {
        _questionRepository = questionRepository;
        _testRepository = testRepository;
    }

    public async Task AddAsync(Guid testId, QuestionCreateDto dto)
    {
        var test = await _testRepository.GetByIdAsync(testId);
        if (test is null)
            throw new NotFoundException("Test topilmadi");

        ValidateOptions(dto.Options.Select(o => o.IsCorrect).ToList());

        var question = new Question
        {
            TestId = testId,
            Text = dto.Text,
            Points = dto.Points,
            Options = dto.Options.Select(o => new AnswerOption
            {
                Text = o.Text,
                IsCorrect = o.IsCorrect
            }).ToList()
        };

        await _questionRepository.CreateAsync(question);
        await _questionRepository.SaveChangesAsync();
    }

    public async Task UpdateAsync(Guid id, QuestionUpdateDto dto)
    {
        var question = await _questionRepository.GetByIdAsync(id, "Options");
        if (question is null)
            throw new NotFoundException("Savol topilmadi");

        ValidateOptions(dto.Options.Select(o => o.IsCorrect).ToList());

        question.Text = dto.Text;
        question.Points = dto.Points;

        question.Options.Clear();
        foreach (var o in dto.Options)
        {
            question.Options.Add(new AnswerOption { Text = o.Text, IsCorrect = o.IsCorrect });
        }

        _questionRepository.Update(question);
        await _questionRepository.SaveChangesAsync();
    }

    public async Task DeleteAsync(Guid id)
    {
        var question = await _questionRepository.GetByIdAsync(id);
        if (question is null)
            throw new NotFoundException("Savol topilmadi");

        _questionRepository.Delete(question);
        await _questionRepository.SaveChangesAsync();
    }

    public async Task<ImportResultDto> ImportAsync(Guid testId, ImportRequestDto dto)
    {
        var test = await _testRepository.GetByIdAsync(testId);
        if (test is null)
            throw new NotFoundException("Test topilmadi");
        if (test.IsPublished)
            throw new ValidationException("Nashr qilingan testga savol import qilib bo'lmaydi");

        int imported = 0;
        var errors = new List<string>();

        for (int i = 0; i < dto.Questions.Count; i++)
        {
            var q = dto.Questions[i];
            try
            {
                if (q.Options.Count != 4)
                    throw new Exception("4 ta variant bo'lishi kerak");
                if (q.Options.Count(o => o.IsCorrect) != 1)
                    throw new Exception("Aynan 1 ta to'g'ri variant bo'lishi kerak");

                var question = new Question
                {
                    TestId = testId,
                    Text = q.Text,
                    Points = q.Points,
                    Options = q.Options.Select(o => new AnswerOption { Text = o.Text, IsCorrect = o.IsCorrect }).ToList()
                };

                await _questionRepository.CreateAsync(question);
                imported++;
            }
            catch (Exception ex)
            {
                errors.Add($"Qator {i + 1}: {ex.Message}");
            }
        }

        await _questionRepository.SaveChangesAsync();

        return new ImportResultDto(dto.Questions.Count, imported, dto.Questions.Count - imported, errors);
    }

    private static void ValidateOptions(List<bool> isCorrectFlags)
    {
        if (isCorrectFlags.Count != 4)
            throw new ValidationException("Har savolda aynan 4 ta variant bo'lishi kerak");

        if (isCorrectFlags.Count(x => x) != 1)
            throw new ValidationException("Har savolda faqat 1 ta to'g'ri variant bo'lishi kerak");
    }
}