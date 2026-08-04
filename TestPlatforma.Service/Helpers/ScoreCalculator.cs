namespace TestPlatforma.Service.Helpers;

public static class ScoreCalculator
{
    public static decimal CalculatePercentage(int score, int maxScore)
    {
        if (maxScore == 0) return 0;
        return Math.Round((decimal)score / maxScore * 100, 2);
    }
}