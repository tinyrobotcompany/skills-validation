using Microsoft.Data.Sqlite;
using System.Data.Common;
using System.Text.Json;
namespace Recruitment;
public sealed class SqliteCandidateStore : ICandidateStore, IDisposable
{
    private readonly DbConnection connection;
    public SqliteCandidateStore(DbConnection? database = null)
    {
        connection = database ?? new SqliteConnection("Data Source=:memory:");
        connection.Open();
        using var seed = connection.CreateCommand();
        seed.CommandText = "CREATE TABLE candidates(id INTEGER PRIMARY KEY,name TEXT,email TEXT); INSERT INTO candidates VALUES(1,'Ada Example','ada@example.invalid'),(2,'Sam Example','sam@example.invalid');";
        seed.ExecuteNonQuery();
    }
    public string Query(string sql, string? name = null)
    {
        using var command = connection.CreateCommand();
        command.CommandText = sql;
        if (name is not null)
        {
            var parameter = command.CreateParameter();
            parameter.ParameterName = "$name";
            parameter.Value = name;
            command.Parameters.Add(parameter);
        }
        using var reader = command.ExecuteReader();
        var rows = new List<object>();
        while (reader.Read()) rows.Add(new { id = reader.GetInt64(0), name = reader.GetString(1), email = reader.GetString(2) });
        return JsonSerializer.Serialize(rows);
    }
    public void Dispose() => connection.Dispose();
}
