namespace TestPlatforma.Service.Interfaces;

public interface IEmailService
{
    Task SendTestResultEmailAsync(string toEmail, string studentName, string testTitle, decimal percentage, bool isPassed);
}