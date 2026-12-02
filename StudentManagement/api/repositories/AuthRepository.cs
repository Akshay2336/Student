
using Microsoft.Data.SqlClient;
using Microsoft.AspNetCore.Identity;
using System.Data;
using StudentApi.Data;
using StudentApi.Models;

namespace StudentApi.Repositories;

public class AuthRepository
{
    private readonly DbConnection _dbConnection;

    private readonly PasswordHasher<User> _passwordHasher =
        new PasswordHasher<User>();

    public AuthRepository(DbConnection dbConnection)
    {
        _dbConnection = dbConnection;
    }

    // Register User
    public async Task RegisterUser(User user, string password)
    {
        // Hash the password
        user.PasswordHash =
            _passwordHasher.HashPassword(user, password);

        using SqlConnection connection =
            _dbConnection.CreateConnection();

        await connection.OpenAsync();

        using SqlCommand command =
            new SqlCommand("RegisterUser", connection);

        command.CommandType = CommandType.StoredProcedure;

        command.Parameters.Add("@Name", SqlDbType.NVarChar, 100)
            .Value = user.Name;

        command.Parameters.Add("@Email", SqlDbType.NVarChar, 150)
            .Value = user.Email;

        command.Parameters.Add("@PasswordHash", SqlDbType.NVarChar, 255)
            .Value = user.PasswordHash;

        await command.ExecuteNonQueryAsync();
    }

    // Login User
    public async Task<User?> LoginUser(string email, string password)
    {
        using SqlConnection connection =
            _dbConnection.CreateConnection();

        await connection.OpenAsync();

        using SqlCommand command =
            new SqlCommand("LoginUser", connection);

        command.CommandType = CommandType.StoredProcedure;

        command.Parameters.Add("@Email", SqlDbType.NVarChar, 150)
            .Value = email;

        using SqlDataReader reader =
            await command.ExecuteReaderAsync();

        if (await reader.ReadAsync())
        {
            User user = new User
            {
                Id = reader.GetInt32(reader.GetOrdinal("Id")),
                Name = reader.GetString(reader.GetOrdinal("Name")),
                Email = reader.GetString(reader.GetOrdinal("Email")),
                PasswordHash = reader.GetString(
                    reader.GetOrdinal("PasswordHash")),
                Role = reader.GetString(reader.GetOrdinal("Role"))
            };

            // Verify password
            var result = _passwordHasher.VerifyHashedPassword(
                user,
                user.PasswordHash,
                password
            );

            if (result == PasswordVerificationResult.Failed)
            {
                return null;
            }

            return user;
        }

        return null;
    }
}
