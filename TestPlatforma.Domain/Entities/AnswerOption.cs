using TestPlatforma.Domain.Configuration;
using TestPlatforma.Domain.Entities;

namespace TestPlatforma.Domain.Entities;

public class AnswerOption : Auditable
{
    public Guid QuestionId { get; set; }
    public string Text { get; set; } = null!;
    public bool IsCorrect { get; set; }

    public Question Question { get; set; } = null!;
}