using TestPlatforma.Domain.Configuration;
using TestPlatforma.Domain.Enums;

namespace TestPlatforma.Domain.Entities;

public class Test : Auditable
{
    public Guid SubjectId { get; set; }
    public string Title { get; set; } = null!;
    public string? Description { get; set; }
    public int PassingPercentage { get; set; }
    public bool IsPublished { get; set; } = false;
    public int TimeLimitMinutes { get; set; }
    public int MaxAttemptsPerStudent { get; set; } = 0;
    public bool ShowReviewAfterSubmit { get; set; } = true;
    public DifficultyLevel Difficulty { get; set; } = DifficultyLevel.Medium;

    public Subject Subject { get; set; } = null!;
    public ICollection<Question> Questions { get; set; } = new List<Question>();
    public ICollection<TestAttempt> Attempts { get; set; } = new List<TestAttempt>();
    public ICollection<Topic> Topics { get; set; } = new List<Topic>();
}