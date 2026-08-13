using TestPlatforma.Service.Interfaces;

namespace TestPlatforma.Service.Services;

public class EmailService : IEmailService
{
    public Task SendTestResultEmailAsync(string toEmail, string studentName, string testTitle, decimal percentage, bool isPassed)
    {
        // TODO: Haqiqiy SMTP/MailKit integratsiyasi shu yerga qo'shiladi.
        // Hozircha konsolga yozib, xato tashlamaydi (email xatosi submit natijasini buzmasligi kerak).
        try
        {
            Console.WriteLine($"[EMAIL] {toEmail} ga yuborildi: {studentName}, {testTitle}, {percentage}%, {(isPassed ? "O'tdi" : "O'tmadi")}");
        }
        catch
        {
            // email xatosi bo'lsa ham submit jarayoni davom etadi
        }

        return Task.CompletedTask;
    }
}