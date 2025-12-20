var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins("http://localhost:4173")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

app.UseCors();

app.MapGet("/api/health", () => "ok");

app.MapGet("/api/events", async (HttpContext ctx) =>
{
    ctx.Response.ContentType = "text/event-stream";
    ctx.Response.Headers.Append("Cache-Control", "no-cache");
    ctx.Response.Headers.Append("Connection", "keep-alive");
    ctx.Response.Headers.Append("X-Accel-Buffering", "no");

    var cancellationToken = ctx.RequestAborted;
    var eventId = 0;
    var lastHeartbeat = DateTime.UtcNow;

    try
    {
        while (!cancellationToken.IsCancellationRequested)
        {
            var now = DateTime.UtcNow;

            // Heartbeat toutes les 15 secondes
            if ((now - lastHeartbeat).TotalSeconds >= 15)
            {
                await ctx.Response.WriteAsync($": heartbeat {now:O}\n\n");
                await ctx.Response.Body.FlushAsync();
                lastHeartbeat = now;
            }

            // Event toutes les 2 secondes
            eventId++;
            var eventData = new
            {
                type = "tick",
                value = eventId,
                at = now.ToString("O")
            };

            await ctx.Response.WriteAsync($"event: message\n");
            await ctx.Response.WriteAsync($"id: {eventId}\n");
            await ctx.Response.WriteAsync($"data: {System.Text.Json.JsonSerializer.Serialize(eventData)}\n\n");
            await ctx.Response.Body.FlushAsync();

            // Attendre 2 secondes avant le prochain event
            await Task.Delay(2000, cancellationToken);
        }
    }
    catch (OperationCanceledException)
    {
        // Client a fermé la connexion, c'est normal
    }
});

app.Run("http://localhost:5000");

