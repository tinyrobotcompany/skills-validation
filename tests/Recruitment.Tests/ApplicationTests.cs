using Recruitment;
using Xunit;
namespace Recruitment.Tests;
public class ApplicationTests
{
    [Fact]
    public void HealthDoesNotExposeCandidateData()
    {
        var app = new RecruitmentApp(new FakeStore());
        Assert.Equal(200, app.Handle("GET", "/health", "", "").Status);
        Assert.DoesNotContain("email", app.Handle("GET", "/health", "", "").Json);
    }
    [Fact]
    public void UnknownRoutesAndInvalidInputsAreRejected()
    {
        var app = new RecruitmentApp(new FakeStore());
        Assert.Equal(404, app.Handle("GET", "/missing", "", "").Status);
        Assert.Equal(400, app.Handle("POST", "/screen", "", "{bad").Status);
    }
    private sealed class FakeStore : ICandidateStore
    {
        public string Query(string sql, string? name = null) => "[]";
    }
}
