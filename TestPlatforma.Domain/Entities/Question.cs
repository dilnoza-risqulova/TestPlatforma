using TestPlatforma.Domain.Configuration;
using TestPlatforma.Domain.Entities;

namespace TestPlatforma.Domain.Entities;

public class Question : Auditable
{
    public Guid TestId { get; set; }
    public string Text { get; set; } = null!;
    public int Points { get; set; } = 1;

    public Test Test { get; set; } = null!;
    public ICollection<AnswerOption> Options { get; set; } = new List<AnswerOption>();
}