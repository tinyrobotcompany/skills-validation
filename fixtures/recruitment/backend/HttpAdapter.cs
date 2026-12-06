namespace Recruitment;
public static class HttpAdapter
{
    public static async Task Process(HttpContext context, RecruitmentApp service)
    {
        if (context.Request.ContentLength > 32768) { context.Response.StatusCode = 413; return; }
        using var reader = new StreamReader(context.Request.Body);
        var body = await reader.ReadToEndAsync();
        if (body.Length > 32768) { context.Response.StatusCode = 413; return; }
        var reply = service.Handle(context.Request.Method, context.Request.Path.Value ?? "/", context.Request.Query["name"].ToString(), body);
        context.Response.StatusCode = reply.Status;
        context.Response.ContentType = "application/json";
        await context.Response.WriteAsync(reply.Json);
    }
}
