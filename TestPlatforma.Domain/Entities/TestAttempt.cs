using TestPlatforma.Domain.Configuration;
using TestPlatforma.Domain.Entities;

namespace TestPlatforma.Domain.Entities;

public class TestAttempt : Auditable
{
    public Guid TestId { get; set; }
    public string StudentName { get; set; } = null!;
    public int CorrectAnswersCount { get; set; }
    public int TotalQuestions { get; set; }
    public int Score { get; set; }
    public int MaxScore { get; set; }
    public decimal Percentage { get; set; }
    public bool IsPassed { get; set; }
    public DateTime SubmittedAt { get; set; }

    public Test Test { get; set; } = null!;
    public ICollection<StudentAnswer> Answers { get; set; } = new List<StudentAnswer>();
}