using TestPlatforma.Domain.Configuration;
using TestPlatforma.Domain.Entities;

namespace TestPlatforma.Domain.Entities;

public class StudentAnswer : Auditable
{
    public Guid TestAttemptId { get; set; }
    public Guid QuestionId { get; set; }
    public Guid SelectedOptionId { get; set; }
    public bool IsCorrect { get; set; }
    public int EarnedPoints { get; set; }

    public TestAttempt TestAttempt { get; set; } = null!;
}