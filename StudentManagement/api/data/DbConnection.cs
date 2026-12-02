using Microsoft.Data.SqlClient;
using StudentApi.Models;

namespace StudentApi.Data;

public class DbConnection
{
    private readonly IConfiguration _configuration;

    public DbConnection(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public SqlConnection CreateConnection()
    {
        string? connectionString =
            _configuration.GetConnectionString("DefaultConnection");

        return new SqlConnection(connectionString);
    }
}
