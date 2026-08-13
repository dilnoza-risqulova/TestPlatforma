using TestPlatforma.Service.DTOs.Profile;

namespace TestPlatforma.Service.Interfaces;

public interface IProfileService
{
    Task<ProfileDto> GetProfileAsync(Guid userId);
    Task<ProfileDto> UpdateProfileAsync(Guid userId, UpdateProfileDto dto);
    Task<List<MyAttemptDto>> GetMyAttemptsAsync(Guid userId);
    Task<AttemptReviewDto> GetAttemptReviewAsync(Guid userId, Guid attemptId);
}