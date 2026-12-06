using System.Data;
using System.Data.Common;
using Microsoft.Data.Sqlite;
using Microsoft.AspNetCore.Http;
using Recruitment;
using Xunit;
namespace Recruitment.Tests;
public class AdapterTests
{
    private sealed class EmptyStore : ICandidateStore { public string Query(string sql,string? name=null)=>"[]"; }
    [Fact]
    public async Task HttpAdapterMapsRepliesAndBoundsRequests()
    {
        var service=new RecruitmentApp(new EmptyStore());
        var context=new DefaultHttpContext();context.Response.Body=new MemoryStream();
        context.Request.Method="GET";context.Request.Path="/health";
        await HttpAdapter.Process(context,service);
        Assert.Equal(200,context.Response.StatusCode);Assert.Equal("application/json",context.Response.ContentType);
        context.Request.ContentLength=32769;
        await HttpAdapter.Process(context,service);Assert.Equal(413,context.Response.StatusCode);
        context.Request.ContentLength=null;context.Request.Body=new MemoryStream(new byte[32769]);
        await HttpAdapter.Process(context,service);Assert.Equal(413,context.Response.StatusCode);
    }
    [Fact]
    public void DatabaseAdapterMapsRowsAndParametersWithoutOpeningADatabase()
    {
        using var db=new FakeConnection();
        using var store=new SqliteCandidateStore(db);
        Assert.Contains("Ada",store.Query("SELECT fixture", "Ada"));
        Assert.Equal("Ada",db.Last!.Parameters["$name"].Value);
        Assert.Contains("Ada",store.Query("SELECT fixture"));
        Assert.Empty(db.Last!.Parameters.Cast<DbParameter>());
    }
    [Fact, Trait("Category","Integration")]
    public void RealSqliteSearchAndParameterizedLookupHaveDifferentBoundaryBehavior()
    {
        using var store=new SqliteCandidateStore();var app=new RecruitmentApp(store);
        Assert.Contains("Ada",app.Handle("GET","/search","Ada Example","").Json);
        Assert.Contains("Sam",app.Handle("GET","/search","' OR 1=1 --","").Json);
        Assert.Equal("[]",app.Handle("GET","/lookup","' OR 1=1 --","").Json);
    }
    private sealed class FakeConnection : DbConnection
    {
        public FakeCommand? Last;
        [System.Diagnostics.CodeAnalysis.AllowNull] public override string ConnectionString { get; set; }="";
        public override string Database=>"fake";public override string DataSource=>"fake";public override string ServerVersion=>"1";
        public override ConnectionState State=>ConnectionState.Open;
        public override void Open(){} public override void Close(){} public override void ChangeDatabase(string name){}
        protected override DbTransaction BeginDbTransaction(IsolationLevel level)=>throw new NotSupportedException();
        protected override DbCommand CreateDbCommand()=>Last=new FakeCommand();
    }
    private sealed class FakeCommand : DbCommand
    {
        private readonly SqliteCommand parameters=new();
        [System.Diagnostics.CodeAnalysis.AllowNull] public override string CommandText {get;set;}="";public override int CommandTimeout {get;set;}
        public override CommandType CommandType {get;set;}public override bool DesignTimeVisible {get;set;}
        public override UpdateRowSource UpdatedRowSource {get;set;}
        protected override DbConnection? DbConnection {get;set;}
        protected override DbTransaction? DbTransaction {get;set;}
        protected override DbParameterCollection DbParameterCollection=>parameters.Parameters;
        public override void Cancel(){}public override void Prepare(){}
        public override int ExecuteNonQuery()=>1;public override object ExecuteScalar()=>1;
        protected override DbParameter CreateDbParameter()=>new SqliteParameter();
        protected override DbDataReader ExecuteDbDataReader(CommandBehavior behavior)
        {
            var table=new DataTable();table.Columns.Add("id",typeof(long));table.Columns.Add("name");table.Columns.Add("email");
            table.Rows.Add(1L,"Ada","ada@example.invalid");return table.CreateDataReader();
        }
    }
}
