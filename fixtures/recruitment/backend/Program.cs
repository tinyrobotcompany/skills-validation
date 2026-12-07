using Recruitment;
// Local synthetic-data fixture. URL environment variables cannot change this binding.
var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(options => { options.Limits.MaxRequestBodySize = 32768; options.ListenLocalhost(5088); });
var app = builder.Build();
using var store = new SqliteCandidateStore();
var service = new RecruitmentApp(store);
app.Run(context => HttpAdapter.Process(context, service));
app.Run();
