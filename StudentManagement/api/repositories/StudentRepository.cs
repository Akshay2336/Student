using StudentApi.Data;
using StudentApi.Models;
using Microsoft.Data.SqlClient;
using System.Data;

namespace StudentApi.Repositories;

public class StudentRepository
{
    private readonly DbConnection _dbConnection;

    public StudentRepository(DbConnection dbConnection)
    {
        _dbConnection = dbConnection;
    }

    // 1. Get All Students
    public async Task<List<Student>> GetAllStudents()
    {
        List<Student> students = new List<Student>();

        using SqlConnection connection = _dbConnection.CreateConnection();

        await connection.OpenAsync();

        using SqlCommand command = new SqlCommand(
            "GetAllStudents", connection);

        command.CommandType = CommandType.StoredProcedure;

        using SqlDataReader reader = await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            Student student = new Student
            {
                Id = Convert.ToInt32(reader["Id"]),
                Name = reader["Name"].ToString()!,
                Email = reader["Email"].ToString()!,
                Course = reader["Course"].ToString()!
            };

            students.Add(student);
        }

        return students;
    }

    // 2. Get Student By ID
    public async Task<Student?> GetStudentById(int id)
    {
        using SqlConnection connection = _dbConnection.CreateConnection();

        await connection.OpenAsync();

        using SqlCommand command = new SqlCommand(
            "GetStudentById", connection);

        command.CommandType = CommandType.StoredProcedure;

        command.Parameters.AddWithValue("@Id", id);

        using SqlDataReader reader = await command.ExecuteReaderAsync();

        if (await reader.ReadAsync())
        {
            return new Student
            {
                Id = Convert.ToInt32(reader["Id"]),
                Name = reader["Name"].ToString()!,
                Email = reader["Email"].ToString()!,
                Course = reader["Course"].ToString()!
            };
        }

        return null;
    }

    // 3. Create Student
    public async Task<int> CreateStudent(Student student)
    {
        using SqlConnection connection = _dbConnection.CreateConnection();

        await connection.OpenAsync();

        using SqlCommand command = new SqlCommand(
            "CreateStudent", connection);

        command.CommandType = CommandType.StoredProcedure;

        command.Parameters.AddWithValue("@Name", student.Name);
        command.Parameters.AddWithValue("@Email", student.Email);
        command.Parameters.AddWithValue("@Course", student.Course);

        int newStudentId = Convert.ToInt32(
            await command.ExecuteScalarAsync());

        return newStudentId;
    }

    // 4. Update Student
    public async Task<bool> UpdateStudent(Student student)
    {
        using SqlConnection connection = _dbConnection.CreateConnection();

        await connection.OpenAsync();

        using SqlCommand command = new SqlCommand(
            "UpdateStudent", connection);

        command.CommandType = CommandType.StoredProcedure;

        command.Parameters.AddWithValue("@Id", student.Id);
        command.Parameters.AddWithValue("@Name", student.Name);
        command.Parameters.AddWithValue("@Email", student.Email);
        command.Parameters.AddWithValue("@Course", student.Course);

        int rowsAffected = Convert.ToInt32(
            await command.ExecuteScalarAsync());

        return rowsAffected > 0;
    }

    // 5. Delete Student
    public async Task<bool> DeleteStudent(int id)
    {
        using SqlConnection connection = _dbConnection.CreateConnection();

        await connection.OpenAsync();

        using SqlCommand command = new SqlCommand(
            "DeleteStudent", connection);

        command.CommandType = CommandType.StoredProcedure;

        command.Parameters.AddWithValue("@Id", id);

        int rowsAffected = Convert.ToInt32(
            await command.ExecuteScalarAsync());

        return rowsAffected > 0;
    }
}
