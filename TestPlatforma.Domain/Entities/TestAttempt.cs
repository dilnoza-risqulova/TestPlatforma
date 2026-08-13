using TestPlatforma.Domain.Configuration;

namespace TestPlatforma.Domain.Entities;

public class TestAttempt : Auditable
{
    public Guid TestId { get; set; }
    public string StudentName { get; set; } = null!;
    public Guid? StudentId { get; set; }
    public int CorrectAnswersCount { get; set; }
    public int TotalQuestions { get; set; }
    public int Score { get; set; }
    public int MaxScore { get; set; }
    public decimal Percentage { get; set; }
    public bool IsPassed { get; set; }
    public DateTime SubmittedAt { get; set; }
    public DateTime StartedAt { get; set; }
    public int DurationSeconds { get; set; }
    public bool IsExpired { get; set; }

    public Test Test { get; set; } = null!;
    public User? Student { get; set; }
    public ICollection<StudentAnswer> Answers { get; set; } = new List<StudentAnswer>();
}