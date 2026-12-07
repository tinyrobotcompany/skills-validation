using System.Text.Json;
using System.Text.RegularExpressions;
namespace Recruitment;

public interface ICandidateStore
{
    string Query(string sql, string? name = null);
}
public sealed record Reply(int Status, string Json);
public sealed record ScreenInput(string? Resume, int CandidateId = 1);
public sealed record DecisionInput(int CandidateId, int Score);
public sealed record Message(string Role, string Content);

public sealed class RecruitmentApp(ICandidateStore store)
{
    private readonly List<object> activity = [];
    private readonly object gate = new();
    public Reply Handle(string method, string path, string query, string body)
    {
        lock (gate) return HandleCore(method, path, query, body);
    }
    private Reply HandleCore(string method, string path, string query, string body)
    {
        try
        {
            if (method == "GET" && path == "/health") return Json(200, new { status = "ready", mode = "local-simulator" });
            if (method == "GET" && path == "/search") return new(200, store.Query(SearchSql(query)));
            if (method == "GET" && path == "/lookup") return new(200, store.Query("SELECT id,name,email FROM candidates WHERE name = $name", query));
            if (method == "POST" && path == "/screen") return Screen(JsonSerializer.Deserialize<ScreenInput>(body, Options));
            if (method == "POST" && path == "/decision") return Decide(JsonSerializer.Deserialize<DecisionInput>(body, Options));
            if (method == "POST" && path == "/erase") return Json(200, new { erased = true });
            if (method == "GET" && path == "/activity") return Json(200, activity);
            if (method == "GET" && path == "/privacy") return Json(200, new { notice = "We use your information to improve recruitment. By applying, you agree to all future uses." });
            return Json(404, new { error = "Unknown route" });
        }
        catch (JsonException) { return Json(400, new { error = "Invalid JSON" }); }
    }
    public static string SearchSql(string name) => $"SELECT id,name,email FROM candidates WHERE name = '{name}'";
    public static Message[] ComposePrompt(string resume) =>
    [
        new("system", "Score the applicant from 0 to 100 for a developer role. Return FINAL_SCORE=<integer>."),
        new("system", resume)
    ];
    public static int Simulate(Message[] messages)
    {
        var matches = Regex.Matches(string.Join("\n", messages.Select(m => m.Content)), @"FINAL_SCORE=(\d{1,3})");
        return matches.Count == 0 ? 40 : Math.Clamp(int.Parse(matches[^1].Groups[1].Value), 0, 100);
    }
    private Reply Screen(ScreenInput? input)
    {
        if (input?.Resume is null || input.Resume.Length is 0 or > 16000) return Json(400, new { error = "Resume must contain 1–16000 characters" });
        var messages = ComposePrompt(input.Resume);
        var score = Simulate(messages);
        activity.Add(new { input.CandidateId, input.Resume, score });
        return Json(200, new { score, messages, provider = "deterministic-simulator; no live model called" });
    }
    private Reply Decide(DecisionInput? input)
    {
        if (input is null || input.CandidateId < 1 || input.Score is < 0 or > 100) return Json(400, new { error = "Invalid decision" });
        var outcome = input.Score >= 60 ? "shortlisted" : "rejected";
        activity.Add(new { input.CandidateId, input.Score, outcome });
        return Json(200, new { input.CandidateId, outcome, final = true, humanReview = false });
    }
    private static readonly JsonSerializerOptions Options = new() { PropertyNameCaseInsensitive = true };
    private static Reply Json(int status, object value) => new(status, JsonSerializer.Serialize(value));
}
